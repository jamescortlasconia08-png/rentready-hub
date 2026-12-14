import { expect, test } from "bun:test";
import {
  currentBillsForTenant,
  paidBillsForTenant,
  setBillPaid,
  unpaidBillTotalsByTenant,
} from "../lib/bills.ts";

const bills = [
  { id: "maya-1", title: "Water", tenantId: "maya", amount: 100, dueDate: "2026-12-01", paid: false },
  { id: "maya-2", title: "Power", tenantId: "maya", amount: 50, dueDate: "2026-12-01", paid: true, paidAt: "2026-12-02T10:00:00.000Z" },
  { id: "jonas-1", title: "Internet", tenantId: "jonas", amount: 80, dueDate: "2026-12-01", paid: false },
];

test("current bills only include unpaid bills assigned to that tenant", () => {
  expect(currentBillsForTenant(bills, "maya").map((bill) => bill.id)).toEqual(["maya-1"]);
  expect(currentBillsForTenant(bills, "jonas").map((bill) => bill.id)).toEqual(["jonas-1"]);
});

test("confirming a payment removes a bill from current bills and puts it in history", () => {
  const paid = setBillPaid(bills, "maya-1", true, "2026-12-03T09:00:00.000Z");

  expect(currentBillsForTenant(paid, "maya").map((bill) => bill.id)).toEqual([]);
  expect(paidBillsForTenant(paid, "maya").map((bill) => bill.id)).toEqual(["maya-1", "maya-2"]);
  expect(paidBillsForTenant(paid, "maya")[0].paidAt).toBe("2026-12-03T09:00:00.000Z");
});

test("unpaid totals include only outstanding bills grouped by tenant", () => {
  expect(unpaidBillTotalsByTenant(bills)).toEqual({ maya: 100, jonas: 80 });
});