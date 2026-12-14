export type Bill = {
  id: string;
  title: string;
  tenantId: string;
  amount: number;
  dueDate: string;
  paid: boolean;
  paidAt?: string;
};

const STORAGE_KEY = "rr_bills_v3";
const BILL_UPDATE_EVENT = "rent-ready:bills-updated";

export const seedBills: Bill[] = [
  { id: "b1", title: "Electricity", tenantId: "maya", amount: 320, dueDate: "2026-05-10", paid: false },
  { id: "b2", title: "Water", tenantId: "maya", amount: 60, dueDate: "2026-05-18", paid: false },
  { id: "b3", title: "Internet", tenantId: "maya", amount: 80, dueDate: "2026-05-22", paid: false },
  { id: "b4", title: "Water", tenantId: "aisha", amount: 110, dueDate: "2026-05-15", paid: true },
  { id: "b5", title: "Electricity", tenantId: "aisha", amount: 240, dueDate: "2026-05-12", paid: false },
  { id: "b6", title: "Internet", tenantId: "sofia", amount: 80, dueDate: "2026-05-20", paid: false },
  { id: "b7", title: "Electricity", tenantId: "jonas", amount: 180, dueDate: "2026-04-28", paid: true },
];

function isBill(value: unknown): value is Bill {
  if (typeof value !== "object" || value === null) return false;
  const bill = value as Record<string, unknown>;
  return (
    typeof bill["id"] === "string" &&
    typeof bill["title"] === "string" &&
    typeof bill["tenantId"] === "string" &&
    typeof bill["amount"] === "number" &&
    typeof bill["dueDate"] === "string" &&
    typeof bill["paid"] === "boolean" &&
    (bill["paidAt"] === undefined || typeof bill["paidAt"] === "string")
  );
}

/** Reads the shared bill list and seeds the browser store for first-time demo use. */
export function loadBills(): Bill[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBills));
    return [...seedBills];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every(isBill) ? parsed : [...seedBills];
  } catch {
    return [...seedBills];
  }
}

/** Saves changes and notifies other views in this tab as well as other tabs. */
export function saveBills(bills: Bill[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
  window.dispatchEvent(new Event(BILL_UPDATE_EVENT));
}

export function subscribeToBills(onChange: (bills: Bill[]) => void): () => void {
  const refresh = () => onChange(loadBills());
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) refresh();
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(BILL_UPDATE_EVENT, refresh);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(BILL_UPDATE_EVENT, refresh);
  };
}

export function currentBillsForTenant(bills: Bill[], tenantId: string): Bill[] {
  return bills.filter((bill) => bill.tenantId === tenantId && !bill.paid);
}

export function paidBillsForTenant(bills: Bill[], tenantId: string): Bill[] {
  return bills.filter((bill) => bill.tenantId === tenantId && bill.paid);
}

export function unpaidBillTotalsByTenant(bills: Bill[]): Record<string, number> {
  return bills.reduce<Record<string, number>>((totals, bill) => {
    if (!bill.paid) totals[bill.tenantId] = (totals[bill.tenantId] ?? 0) + bill.amount;
    return totals;
  }, {});
}

export function setBillPaid(
  bills: Bill[],
  billId: string,
  paid: boolean,
  paidAt = new Date().toISOString(),
): Bill[] {
  return bills.map((bill) => {
    if (bill.id !== billId) return bill;
    if (paid) return { ...bill, paid: true, paidAt };
    const { paidAt: _paidAt, ...unpaidBill } = bill;
    return { ...unpaidBill, paid: false };
  });
}