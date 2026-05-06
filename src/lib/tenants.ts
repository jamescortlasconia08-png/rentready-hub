export type Tenant = {
  id: string;
  name: string;
  unit: string;
  property: string;
  amount: string;
  status: "Paid" | "Pending";
  contact: string;
  email: string;
  moveIn: string;
};

export const tenants: Tenant[] = [
  { id: "maya", name: "Maya Chen", unit: "3B", property: "Sunset Apartments", amount: "₱1,240", status: "Paid", contact: "+63 917 555 0101", email: "maya.c@mail.com", moveIn: "Jan 2024" },
  { id: "jonas", name: "Jonas Pérez", unit: "2A", property: "Sunset Apartments", amount: "₱980", status: "Paid", contact: "+63 917 555 0122", email: "jonas.p@mail.com", moveIn: "Mar 2024" },
  { id: "aisha", name: "Aisha Khan", unit: "1C", property: "Maple House", amount: "₱1,100", status: "Pending", contact: "+63 917 555 0142", email: "aisha.k@mail.com", moveIn: "Jul 2023" },
  { id: "liam", name: "Liam Müller", unit: "2B", property: "Maple House", amount: "₱1,050", status: "Paid", contact: "+63 917 555 0155", email: "liam.m@mail.com", moveIn: "Sep 2023" },
  { id: "sofia", name: "Sofia Rossi", unit: "4A", property: "Cedar Loft", amount: "₱1,400", status: "Paid", contact: "+63 917 555 0188", email: "sofia.r@mail.com", moveIn: "Feb 2024" },
  { id: "diego", name: "Diego Santos", unit: "1B", property: "Cedar Loft", amount: "₱1,200", status: "Pending", contact: "+63 917 555 0210", email: "diego.s@mail.com", moveIn: "Nov 2023" },
];
