import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Receipt, Plus, Check, Trash2, User, Search, X, CalendarClock, Wallet } from "lucide-react";
import { LandladySidebar } from "@/components/landlady-sidebar";
import { tenants } from "@/lib/tenants";
import { toast } from "sonner";

type Bill = {
  id: string;
  title: string;
  tenantId: string;
  amount: number;
  dueDate: string;
  paid: boolean;
};

const STORAGE = "rr_bills_v3";
const seed: Bill[] = [
  { id: "b1", title: "Electricity", tenantId: "maya", amount: 320, dueDate: "2026-05-10", paid: false },
  { id: "b2", title: "Water", tenantId: "maya", amount: 60, dueDate: "2026-05-18", paid: false },
  { id: "b3", title: "Internet", tenantId: "maya", amount: 80, dueDate: "2026-05-22", paid: false },
  { id: "b4", title: "Water", tenantId: "aisha", amount: 110, dueDate: "2026-05-15", paid: true },
  { id: "b5", title: "Electricity", tenantId: "aisha", amount: 240, dueDate: "2026-05-12", paid: false },
  { id: "b6", title: "Internet", tenantId: "sofia", amount: 80, dueDate: "2026-05-20", paid: false },
  { id: "b7", title: "Electricity", tenantId: "jonas", amount: 180, dueDate: "2026-04-28", paid: true },
];

export const Route = createFileRoute("/dashboard/landlady/bills")({
  head: () => ({ meta: [{ title: "Bills — RENT-READY" }] }),
  component: BillsPage,
});

function BillsPage() {
  const [list, setList] = useState<Bill[]>(seed);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", tenantId: tenants[0].id, amount: "", dueDate: "" });
  const [tenantFilter, setTenantFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [showPaid, setShowPaid] = useState(false);

  const tenantById = useMemo(
    () => Object.fromEntries(tenants.map((t) => [t.id, t])),
    [],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem(STORAGE);
    if (raw) {
      try {
        setList(JSON.parse(raw));
      } catch {
        /* ignore */
      }
    } else {
      localStorage.setItem(STORAGE, JSON.stringify(seed));
    }
  }, []);

  const persist = (next: Bill[]) => {
    setList(next);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE, JSON.stringify(next));
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount || !form.dueDate) return;
    persist([
      ...list,
      {
        id: crypto.randomUUID(),
        title: form.title.trim(),
        tenantId: form.tenantId,
        amount: Number(form.amount) || 0,
        dueDate: form.dueDate,
        paid: false,
      },
    ]);
    setForm({ title: "", tenantId: tenants[0].id, amount: "", dueDate: "" });
    setOpen(false);
    toast.success("Bill added");
  };

  const togglePaid = (id: string) => {
    persist(list.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b)));
  };

  const remove = (id: string) => {
    persist(list.filter((b) => b.id !== id));
    toast.success("Bill removed");
  };

  const q = query.trim().toLowerCase();
  const filtered = list.filter((b) => {
    if (tenantFilter !== "all" && b.tenantId !== tenantFilter) return false;
    if (!showPaid && b.paid) return false;
    if (!q) return true;
    const t = tenantById[b.tenantId];
    return (
      b.title.toLowerCase().includes(q) ||
      t?.name.toLowerCase().includes(q) ||
      t?.unit.toLowerCase().includes(q) ||
      t?.property.toLowerCase().includes(q)
    );
  });

  const focused = tenantFilter !== "all" ? tenantById[tenantFilter] : null;
  const focusedBills = focused ? list.filter((b) => b.tenantId === focused.id) : [];
  const currentBalance = focusedBills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const today = new Date();
  const in14 = new Date();
  in14.setDate(today.getDate() + 14);
  const upcoming = focusedBills
    .filter((b) => !b.paid && new Date(b.dueDate) >= today && new Date(b.dueDate) <= in14)
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate));

  const totalUnpaid = filtered.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);

  return (
    <div className="min-h-screen bg-surface flex">
      <LandladySidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Manage</div>
            <h1 className="text-base font-semibold">
              Bills {focused ? `· ${focused.name}` : "· by tenant"}
            </h1>
          </div>
          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            <Plus className="w-4 h-4" /> {open ? "Close" : "Add bill"}
          </button>
        </header>

        <main className="flex-1 p-6 space-y-6 overflow-auto">
          {/* Filter bar */}
          <div className="bg-surface-elevated border border-border rounded-2xl p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-muted border border-border">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by tenant, unit, or bill type…"
                className="bg-transparent outline-none text-sm flex-1 min-w-0"
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-muted-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <select
              value={tenantFilter}
              onChange={(e) => setTenantFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary lg:w-72"
            >
              <option value="all">All tenants</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.property} · {t.unit}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-muted-foreground px-2">
              <input
                type="checkbox"
                checked={showPaid}
                onChange={(e) => setShowPaid(e.target.checked)}
                className="accent-primary"
              />
              Show paid
            </label>
            {(tenantFilter !== "all" || query || showPaid) && (
              <button
                onClick={() => {
                  setTenantFilter("all");
                  setQuery("");
                  setShowPaid(false);
                }}
                className="text-xs px-3 py-2 rounded-lg bg-muted hover:bg-border"
              >
                Reset
              </button>
            )}
          </div>

          {/* Tenant focus snapshot */}
          {focused && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-surface-elevated border border-border rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-accent flex items-center justify-center text-base font-semibold">
                  {focused.name[0]}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground">Tenant</div>
                  <div className="text-sm font-semibold truncate">{focused.name}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {focused.property} · {focused.unit}
                  </div>
                </div>
              </div>
              <div className="bg-surface-elevated border border-border rounded-2xl p-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Wallet className="w-3.5 h-3.5" /> Current balance
                </div>
                <div className="text-2xl font-bold mt-1.5 text-destructive">
                  ₱{currentBalance.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {focusedBills.filter((b) => !b.paid).length} active bill(s)
                </div>
              </div>
              <div className="bg-surface-elevated border border-border rounded-2xl p-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarClock className="w-3.5 h-3.5" /> Upcoming dues (14 days)
                </div>
                {upcoming.length === 0 ? (
                  <div className="text-sm mt-2 text-muted-foreground">Nothing due soon.</div>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {upcoming.slice(0, 3).map((b) => (
                      <li key={b.id} className="flex items-center justify-between text-sm">
                        <span className="truncate">{b.title}</span>
                        <span className="text-muted-foreground text-xs ml-2">
                          {new Date(b.dueDate).toLocaleDateString()} · ₱{b.amount}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Summary cards (filtered context) */}
          {!focused && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-surface-elevated border border-border rounded-2xl p-5">
                <div className="text-xs text-muted-foreground">Tenant bills</div>
                <div className="text-2xl font-bold mt-1.5">{filtered.length}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  across {new Set(filtered.map((b) => b.tenantId)).size} tenants
                </div>
              </div>
              <div className="bg-surface-elevated border border-border rounded-2xl p-5">
                <div className="text-xs text-muted-foreground">Unpaid</div>
                <div className="text-2xl font-bold mt-1.5 text-destructive">
                  {filtered.filter((b) => !b.paid).length}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {new Set(filtered.filter((b) => !b.paid).map((b) => b.tenantId)).size} tenants pending
                </div>
              </div>
              <div className="bg-surface-elevated border border-border rounded-2xl p-5">
                <div className="text-xs text-muted-foreground">Outstanding</div>
                <div className="text-2xl font-bold mt-1.5">₱{totalUnpaid.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground mt-1">tenant-linked balance</div>
              </div>
            </div>
          )}

          {open && (
            <form
              onSubmit={add}
              className="bg-surface-elevated border border-border rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Bill title (e.g. Electricity)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <select
                value={form.tenantId}
                onChange={(e) => setForm({ ...form, tenantId: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              >
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.property} · {t.unit}
                  </option>
                ))}
              </select>
              <input
                required
                type="number"
                placeholder="Amount (₱)"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <input
                required
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
                >
                  <Plus className="w-4 h-4" /> Save bill
                </button>
              </div>
            </form>
          )}

          <div className="bg-surface-elevated border border-border rounded-2xl divide-y divide-border overflow-hidden">
            <div className="hidden md:grid grid-cols-[1fr_220px_110px_110px_140px_40px] gap-4 px-5 py-3 text-xs uppercase tracking-wide text-muted-foreground bg-muted/40">
              <div>Bill</div>
              <div>Tenant</div>
              <div>Cycle</div>
              <div className="text-right">Amount</div>
              <div className="text-center">Status</div>
              <div></div>
            </div>
            {filtered.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-muted-foreground">
                No bills match this filter.
              </div>
            ) : (
              filtered.map((b) => {
                const t = tenantById[b.tenantId];
                const tenantName = t?.name ?? "Unassigned";
                const unit = t ? `${t.property} · ${t.unit}` : "—";
                const isActive = !b.paid;
                return (
                  <div
                    key={b.id}
                    className="grid grid-cols-1 md:grid-cols-[1fr_220px_110px_110px_140px_40px] gap-4 px-5 py-4 items-center"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          b.paid ? "bg-accent/15 text-accent" : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        <Receipt className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {b.title} — {tenantName}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {unit} · Due {new Date(b.dueDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-gradient-accent flex items-center justify-center text-xs font-semibold shrink-0">
                        {tenantName[0]}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate flex items-center gap-1">
                          <User className="w-3 h-3 text-muted-foreground" /> {tenantName}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">{unit}</div>
                      </div>
                    </div>
                    <div>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded-md ${
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isActive ? "Current" : "Past"}
                      </span>
                    </div>
                    <div className="text-sm font-semibold md:text-right">
                      ₱{b.amount.toLocaleString()}
                    </div>
                    <div className="md:text-center">
                      <button
                        onClick={() => togglePaid(b.id)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium ${
                          b.paid
                            ? "bg-accent/15 text-accent"
                            : "bg-muted hover:bg-border"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Check className="w-3 h-3" /> {b.paid ? "Paid" : "Mark paid"}
                        </span>
                      </button>
                    </div>
                    <button
                      onClick={() => remove(b.id)}
                      className="text-muted-foreground hover:text-destructive justify-self-end"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
