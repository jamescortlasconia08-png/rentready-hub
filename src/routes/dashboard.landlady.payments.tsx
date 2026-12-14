import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  TrendingUp,
  CreditCard,
  Receipt,
  MessageSquare,
  LogOut,
  AlertTriangle,
  Phone,
  Mail,
  ArrowLeft,
  Filter,
  ArrowUpDown,
  UserPlus,
  X,
  CalendarX,
  Loader2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LandladySidebar } from "@/components/landlady-sidebar";
import { loadBills, subscribeToBills, unpaidBillTotalsByTenant, type Bill } from "@/lib/bills";
import { tenants as rentalTenants } from "@/lib/tenants";

type MonthEndUnpaid = {
  id: string;
  tenant_name: string;
  unit: string;
  property: string;
  amount_due: number;
  contact: string | null;
  email: string | null;
  month_end_date: string;
};

export const Route = createFileRoute("/dashboard/landlady/payments")({
  head: () => ({ meta: [{ title: "Overdue payments — RENT-READY" }] }),
  component: OverduePortal,
});

type PaymentStatus = "Paid" | "Pending";
type Tenant = {
  name: string;
  unit: string;
  property: string;
  amount: string;
  amountValue: number;
  date: string;
  status: PaymentStatus;
  contact: string;
  email: string;
};

const tenants: Tenant[] = [
  { name: "Maya Chen", unit: "Sunset Apt · 3B", property: "Sunset Apartments", amount: "₱1,240", amountValue: 1240, date: "Apr 18", status: "Paid", contact: "+63 917 555 0101", email: "maya.c@mail.com" },
  { name: "Jonas Pérez", unit: "Sunset Apt · 2A", property: "Sunset Apartments", amount: "₱980", amountValue: 980, date: "Apr 17", status: "Paid", contact: "+63 917 555 0122", email: "jonas.p@mail.com" },
  { name: "Aisha Khan", unit: "Maple House · 1C", property: "Maple House", amount: "₱1,100", amountValue: 1100, date: "Apr 20", status: "Pending", contact: "+63 917 555 0142", email: "aisha.k@mail.com" },
  { name: "Liam Müller", unit: "Maple House · 2B", property: "Maple House", amount: "₱1,050", amountValue: 1050, date: "Apr 15", status: "Paid", contact: "+63 917 555 0155", email: "liam.m@mail.com" },
  { name: "Sofia Rossi", unit: "Cedar Loft · 4A", property: "Cedar Loft", amount: "₱1,400", amountValue: 1400, date: "Apr 22", status: "Paid", contact: "+63 917 555 0188", email: "sofia.r@mail.com" },
  { name: "Diego Santos", unit: "Cedar Loft · 1B", property: "Cedar Loft", amount: "₱1,200", amountValue: 1200, date: "Apr 10", status: "Pending", contact: "+63 917 555 0210", email: "diego.s@mail.com" },
  { name: "Noah Reyes", unit: "Sunset Apt · 4D", property: "Sunset Apartments", amount: "₱1,350", amountValue: 1350, date: "Apr 05", status: "Pending", contact: "+63 917 555 0233", email: "noah.r@mail.com" },
  { name: "Priya Nair", unit: "Maple House · 3A", property: "Maple House", amount: "₱1,150", amountValue: 1150, date: "Apr 08", status: "Pending", contact: "+63 917 555 0244", email: "priya.n@mail.com" },
  { name: "Marco Dela Cruz", unit: "Cedar Loft · 2C", property: "Cedar Loft", amount: "₱1,500", amountValue: 1500, date: "Apr 02", status: "Pending", contact: "+63 917 555 0255", email: "marco.d@mail.com" },
  { name: "Hana Tanaka", unit: "Sunset Apt · 1A", property: "Sunset Apartments", amount: "₱1,080", amountValue: 1080, date: "Apr 12", status: "Pending", contact: "+63 917 555 0266", email: "hana.t@mail.com" },
  { name: "Ethan Cruz", unit: "Maple House · 2D", property: "Maple House", amount: "₱995", amountValue: 995, date: "Apr 14", status: "Pending", contact: "+63 917 555 0277", email: "ethan.c@mail.com" },
  { name: "Layla Ahmed", unit: "Cedar Loft · 3B", property: "Cedar Loft", amount: "₱1,420", amountValue: 1420, date: "Apr 06", status: "Pending", contact: "+63 917 555 0288", email: "layla.a@mail.com" },
];

const today = new Date();
const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
const isPastMonthEnd = today >= monthEnd;
const dueLabel = monthEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const daysLate = Math.max(
  1,
  Math.floor((today.getTime() - monthEnd.getTime()) / (1000 * 60 * 60 * 24)),
);

const baseOverdue = tenants
  .filter((t) => t.status === "Pending" && (isPastMonthEnd || true))
  .map((t) => ({ ...t, due: dueLabel, daysLate }));

function OverduePortal() {
  const navigate = useNavigate();
  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("rr_role");
    navigate({ to: "/" });
  };

  const [extraOverdue, setExtraOverdue] = useState<typeof baseOverdue>([]);
  const [currentBills, setCurrentBills] = useState<Bill[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", unit: "", property: "Sunset Apartments", amount: "", contact: "", email: "" });

  useEffect(() => {
    const refreshBills = () => setCurrentBills(loadBills());
    refreshBills();
    return subscribeToBills(refreshBills);
  }, []);

  const allOverdue = useMemo(() => {
    const combined = [...baseOverdue, ...extraOverdue];
    for (const [tenantId, amountValue] of Object.entries(unpaidBillTotalsByTenant(currentBills))) {
      const tenant = rentalTenants.find((item) => item.id === tenantId);
      if (!tenant) continue;

      const existingIndex = combined.findIndex(
        (item) => item.name.toLocaleLowerCase() === tenant.name.toLocaleLowerCase(),
      );
      const existing = combined[existingIndex];
      if (existing) {
        const total = existing.amountValue + amountValue;
        combined[existingIndex] = { ...existing, amountValue: total, amount: `₱${total.toLocaleString()}` };
      } else {
        combined.push({
          name: tenant.name,
          unit: `${tenant.property} · ${tenant.unit}`,
          property: tenant.property,
          amount: `₱${amountValue.toLocaleString()}`,
          amountValue,
          date: dueLabel,
          status: "Pending",
          contact: tenant.contact,
          email: tenant.email,
          due: dueLabel,
          daysLate,
        });
      }
    }
    return combined;
  }, [extraOverdue, currentBills]);

  const properties = useMemo(
    () => ["All", ...Array.from(new Set(allOverdue.map((t) => t.property)))],
    [allOverdue],
  );
  const [propertyFilter, setPropertyFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"daysLate" | "amount" | "name">("daysLate");

  const overdue = useMemo(() => {
    const filtered =
      propertyFilter === "All"
        ? allOverdue
        : allOverdue.filter((t) => t.property === propertyFilter);
    return [...filtered].sort((a, b) => {
      if (sortBy === "amount") return b.amountValue - a.amountValue;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return b.daysLate - a.daysLate;
    });
  }, [propertyFilter, sortBy, allOverdue]);

  const totalDue = overdue.reduce((sum, o) => sum + o.amountValue, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.amount.trim()) return;
    const numeric = Number(form.amount.replace(/[^\d.]/g, "")) || 0;
    setExtraOverdue((prev) => [
      ...prev,
      {
        name: form.name.trim(),
        unit: form.unit.trim() || "—",
        property: form.property,
        amount: `₱${numeric.toLocaleString()}`,
        amountValue: numeric,
        date: dueLabel,
        status: "Pending" as PaymentStatus,
        contact: form.contact.trim(),
        email: form.email.trim(),
        due: dueLabel,
        daysLate,
      },
    ]);
    setForm({ name: "", unit: "", property: "Sunset Apartments", amount: "", contact: "", email: "" });
    setShowForm(false);
  };

  // ===== Month-End Unpaid (Lovable Cloud) =====
  const [meList, setMeList] = useState<MonthEndUnpaid[]>([]);
  const [meLoading, setMeLoading] = useState(true);
  const [meShowForm, setMeShowForm] = useState(false);
  const [meSubmitting, setMeSubmitting] = useState(false);
  const [meForm, setMeForm] = useState({
    tenant_name: "",
    unit: "",
    property: "Sunset Apartments",
    amount_due: "",
    contact: "",
    email: "",
  });

  const fetchMonthEnd = async () => {
    setMeLoading(true);
    const { data, error } = await supabase
      .from("month_end_unpaid")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Failed to load month-end unpaid list");
    } else {
      setMeList((data ?? []) as MonthEndUnpaid[]);
    }
    setMeLoading(false);
  };

  useEffect(() => {
    fetchMonthEnd();
  }, []);

  const handleMeAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meForm.tenant_name.trim() || !meForm.amount_due) return;
    setMeSubmitting(true);
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      setMeSubmitting(false);
      toast.error("You must be signed in to add tenants");
      return;
    }
    const { error } = await supabase.from("month_end_unpaid").insert({
      tenant_name: meForm.tenant_name.trim(),
      unit: meForm.unit.trim() || "—",
      property: meForm.property,
      amount_due: Number(meForm.amount_due) || 0,
      contact: meForm.contact.trim() || null,
      email: meForm.email.trim() || null,
      user_id: userData.user.id,
    });
    setMeSubmitting(false);
    if (error) {
      toast.error("Could not add tenant");
      return;
    }
    toast.success("Tenant flagged as month-end unpaid");
    setMeForm({ tenant_name: "", unit: "", property: "Sunset Apartments", amount_due: "", contact: "", email: "" });
    setMeShowForm(false);
    fetchMonthEnd();
  };

  const meTotal = meList.reduce((s, t) => s + Number(t.amount_due), 0);
  return (
    <div className="min-h-screen bg-surface flex">
      <LandladySidebar />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/dashboard/landlady"
              className="w-9 h-9 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-smooth shrink-0"
              title="Back to dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">Payments</div>
              <h1 className="text-base font-semibold truncate">Overdue payments portal</h1>
            </div>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted hover:bg-border text-sm font-medium transition-smooth"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </header>

        <main className="flex-1 p-6 space-y-6 overflow-auto">
          {/* Summary stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-surface-elevated border border-destructive/30 rounded-2xl p-5 shadow-soft">
              <div className="text-xs text-muted-foreground">Unpaid tenants</div>
              <div className="text-2xl font-bold mt-1.5 text-destructive">{overdue.length}</div>
              <div className="text-xs mt-1 font-medium text-muted-foreground">
                Past due {dueLabel}
              </div>
            </div>
            <div className="bg-surface-elevated border border-border rounded-2xl p-5 shadow-soft">
              <div className="text-xs text-muted-foreground">Total outstanding</div>
              <div className="text-2xl font-bold mt-1.5">₱{totalDue.toLocaleString()}</div>
              <div className="text-xs mt-1 font-medium text-primary">Awaiting collection</div>
            </div>
            <div className="bg-surface-elevated border border-border rounded-2xl p-5 shadow-soft">
              <div className="text-xs text-muted-foreground">Avg. days late</div>
              <div className="text-2xl font-bold mt-1.5">
                {overdue.length
                  ? Math.round(overdue.reduce((s, o) => s + o.daysLate, 0) / overdue.length)
                  : 0}
              </div>
              <div className="text-xs mt-1 font-medium text-accent">Across all properties</div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft p-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Filter className="w-4 h-4" /> Property:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {properties.map((p) => (
                <button
                  key={p}
                  onClick={() => setPropertyFilter(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-smooth ${
                    propertyFilter === p
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-border"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-muted border border-border rounded-lg px-3 py-1.5 text-xs font-medium outline-none"
              >
                <option value="daysLate">Sort: Days late</option>
                <option value="amount">Sort: Amount due</option>
                <option value="name">Sort: Tenant name</option>
              </select>
            </div>
          </div>

          {/* Overdue list */}
          <div className="bg-surface-elevated border border-destructive/30 rounded-2xl shadow-soft overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border bg-destructive/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-destructive/15 text-destructive flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-semibold">Tenants with unpaid rent</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Auto-flagged after the last day of the month
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-destructive/15 text-destructive font-semibold">
                  {overdue.length} unpaid
                </span>
                <button
                  onClick={() => setShowForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition-smooth"
                >
                  {showForm ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                  {showForm ? "Cancel" : "Add unpaid"}
                </button>
              </div>
            </div>
            {showForm && (
              <form
                onSubmit={handleAdd}
                className="p-5 border-b border-border bg-muted/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
              >
                <input
                  required
                  placeholder="Tenant name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <input
                  placeholder="Unit (e.g. Sunset Apt · 4C)"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <select
                  value={form.property}
                  onChange={(e) => setForm({ ...form, property: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                >
                  <option>Sunset Apartments</option>
                  <option>Maple House</option>
                  <option>Cedar Loft</option>
                </select>
                <input
                  required
                  type="number"
                  placeholder="Amount due (₱)"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <input
                  placeholder="Phone (optional)"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-smooth"
                  >
                    <UserPlus className="w-4 h-4" /> Flag as unpaid
                  </button>
                </div>
              </form>
            )}
            <div className="divide-y divide-border">
              {overdue.length === 0 ? (
                <div className="px-5 py-12 text-center text-sm text-muted-foreground">
                  🎉 No overdue tenants in this view.
                </div>
              ) : (
                overdue.map((o) => (
                  <div
                    key={o.name}
                    className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-muted/40 transition-smooth"
                  >
                    <div className="w-10 h-10 rounded-full bg-destructive/15 text-destructive flex items-center justify-center text-sm font-semibold shrink-0">
                      {o.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{o.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{o.unit}</div>
                    </div>
                    <div className="hidden md:block text-xs">
                      <div className="text-muted-foreground">Due {o.due}</div>
                      <div className="text-destructive font-medium">{o.daysLate} days late</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{o.amount}</div>
                      <div className="text-xs text-destructive font-medium">Unpaid</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${o.contact}`}
                        className="w-9 h-9 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-smooth"
                        title={`Call ${o.contact}`}
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                      <a
                        href={`mailto:${o.email}`}
                        className="w-9 h-9 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-smooth"
                        title={`Email ${o.email}`}
                      >
                        <Mail className="w-4 h-4" />
                      </a>
                      <button className="px-3 py-2 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition-smooth">
                        Send reminder
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* End-of-Month Unpaid Portal (backed by Lovable Cloud) */}
          <div className="bg-surface-elevated border border-accent/30 rounded-2xl shadow-soft overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border bg-accent/5 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/15 text-accent flex items-center justify-center">
                  <CalendarX className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-semibold">End of month unpaid</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Persistent list of tenants who didn't pay by month-end
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-accent/15 text-accent font-semibold">
                  {meList.length} unpaid · ₱{meTotal.toLocaleString()}
                </span>
                <button
                  onClick={() => setMeShowForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-medium hover:opacity-90 transition-smooth"
                >
                  {meShowForm ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                  {meShowForm ? "Cancel" : "Add to portal"}
                </button>
              </div>
            </div>

            {meShowForm && (
              <form
                onSubmit={handleMeAdd}
                className="p-5 border-b border-border bg-muted/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
              >
                <input
                  required
                  placeholder="Tenant name"
                  value={meForm.tenant_name}
                  onChange={(e) => setMeForm({ ...meForm, tenant_name: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <input
                  placeholder="Unit"
                  value={meForm.unit}
                  onChange={(e) => setMeForm({ ...meForm, unit: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <select
                  value={meForm.property}
                  onChange={(e) => setMeForm({ ...meForm, property: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                >
                  <option>Sunset Apartments</option>
                  <option>Maple House</option>
                  <option>Cedar Loft</option>
                </select>
                <input
                  required
                  type="number"
                  placeholder="Amount due (₱)"
                  value={meForm.amount_due}
                  onChange={(e) => setMeForm({ ...meForm, amount_due: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <input
                  placeholder="Phone (optional)"
                  value={meForm.contact}
                  onChange={(e) => setMeForm({ ...meForm, contact: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={meForm.email}
                  onChange={(e) => setMeForm({ ...meForm, email: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-elevated border border-border text-sm outline-none focus:border-primary"
                />
                <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={meSubmitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-sm font-medium hover:opacity-90 transition-smooth disabled:opacity-60"
                  >
                    {meSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                    Save to portal
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-border">
              {meLoading ? (
                <div className="px-5 py-12 text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading…
                </div>
              ) : meList.length === 0 ? (
                <div className="px-5 py-12 text-center text-sm text-muted-foreground">
                  No tenants in the month-end unpaid portal yet.
                </div>
              ) : (
                meList.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-muted/40 transition-smooth"
                  >
                    <div className="w-10 h-10 rounded-full bg-accent/15 text-accent flex items-center justify-center text-sm font-semibold shrink-0">
                      {t.tenant_name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{t.tenant_name}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {t.unit} · {t.property}
                      </div>
                    </div>
                    <div className="hidden md:block text-xs text-muted-foreground">
                      Month-end: {new Date(t.month_end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">₱{Number(t.amount_due).toLocaleString()}</div>
                      <div className="text-xs text-accent font-medium">Unpaid</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {t.contact && (
                        <a
                          href={`tel:${t.contact}`}
                          className="w-9 h-9 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-smooth"
                          title={`Call ${t.contact}`}
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      )}
                      {t.email && (
                        <a
                          href={`mailto:${t.email}`}
                          className="w-9 h-9 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-smooth"
                          title={`Email ${t.email}`}
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent successful transactions */}
          {(() => {
            const recentPaid = tenants
              .filter((t) => t.status === "Paid")
              .sort((a, b) => b.amountValue - a.amountValue);
            const totalPaid = recentPaid.reduce((s, t) => s + t.amountValue, 0);
            return (
              <div className="bg-surface-elevated border border-accent/30 rounded-2xl shadow-soft overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-border bg-accent/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/20 text-accent-foreground flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold">Recent successful transactions</h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Latest verified rent collections across all properties
                      </p>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-accent/20 text-accent-foreground font-semibold">
                    ₱{totalPaid.toLocaleString()} collected
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Tenant</th>
                        <th className="text-left font-medium px-5 py-3">Property / Unit</th>
                        <th className="text-left font-medium px-5 py-3">Date</th>
                        <th className="text-right font-medium px-5 py-3">Amount</th>
                        <th className="text-right font-medium px-5 py-3 pr-6">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {recentPaid.map((t) => (
                        <tr key={t.name} className="hover:bg-muted/40 transition-smooth">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-accent/20 text-accent-foreground flex items-center justify-center text-xs font-semibold">
                                {t.name[0]}
                              </div>
                              <span className="font-medium">{t.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">{t.unit}</td>
                          <td className="px-5 py-3 text-muted-foreground">{t.date}</td>
                          <td className="px-5 py-3 text-right font-semibold">{t.amount}</td>
                          <td className="px-5 py-3 pr-6 text-right">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent/20 text-accent-foreground text-xs font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                              Paid
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </main>
      </div>
    </div>
  );
}
