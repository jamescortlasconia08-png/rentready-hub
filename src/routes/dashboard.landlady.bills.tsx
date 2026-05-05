import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Receipt, Plus, Check, Trash2 } from "lucide-react";
import { LandladySidebar } from "@/components/landlady-sidebar";
import { toast } from "sonner";

type Bill = {
  id: string;
  title: string;
  property: string;
  amount: number;
  dueDate: string;
  paid: boolean;
};

const STORAGE = "rr_bills";
const seed: Bill[] = [
  { id: "b1", title: "Electricity — Sunset Apt", property: "Sunset Apartments", amount: 320, dueDate: "2026-05-10", paid: false },
  { id: "b2", title: "Water — Maple House", property: "Maple House", amount: 110, dueDate: "2026-05-15", paid: true },
  { id: "b3", title: "Internet — Cedar Loft", property: "Cedar Loft", amount: 80, dueDate: "2026-05-20", paid: false },
];

export const Route = createFileRoute("/dashboard/landlady/bills")({
  head: () => ({ meta: [{ title: "Bills — RENT-READY" }] }),
  component: BillsPage,
});

function BillsPage() {
  const [list, setList] = useState<Bill[]>(seed);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", property: "Sunset Apartments", amount: "", dueDate: "" });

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
        property: form.property,
        amount: Number(form.amount) || 0,
        dueDate: form.dueDate,
        paid: false,
      },
    ]);
    setForm({ title: "", property: "Sunset Apartments", amount: "", dueDate: "" });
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

  const totalUnpaid = list.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);

  return (
    <div className="min-h-screen bg-surface flex">
      <LandladySidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Manage</div>
            <h1 className="text-base font-semibold">Bills</h1>
          </div>
          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            <Plus className="w-4 h-4" /> {open ? "Close" : "Add bill"}
          </button>
        </header>

        <main className="flex-1 p-6 space-y-6 overflow-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-surface-elevated border border-border rounded-2xl p-5">
              <div className="text-xs text-muted-foreground">Total bills</div>
              <div className="text-2xl font-bold mt-1.5">{list.length}</div>
            </div>
            <div className="bg-surface-elevated border border-border rounded-2xl p-5">
              <div className="text-xs text-muted-foreground">Unpaid</div>
              <div className="text-2xl font-bold mt-1.5 text-destructive">
                {list.filter((b) => !b.paid).length}
              </div>
            </div>
            <div className="bg-surface-elevated border border-border rounded-2xl p-5">
              <div className="text-xs text-muted-foreground">Outstanding</div>
              <div className="text-2xl font-bold mt-1.5">₱{totalUnpaid.toLocaleString()}</div>
            </div>
          </div>

          {open && (
            <form
              onSubmit={add}
              className="bg-surface-elevated border border-border rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Bill title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <select
                value={form.property}
                onChange={(e) => setForm({ ...form, property: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              >
                <option>Sunset Apartments</option>
                <option>Maple House</option>
                <option>Cedar Loft</option>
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
            {list.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-muted-foreground">
                No bills yet.
              </div>
            ) : (
              list.map((b) => (
                <div key={b.id} className="flex items-center gap-4 px-5 py-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      b.paid ? "bg-accent/15 text-accent" : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{b.title}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {b.property} · Due {new Date(b.dueDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-sm font-semibold">₱{b.amount.toLocaleString()}</div>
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
                  <button
                    onClick={() => remove(b.id)}
                    className="text-muted-foreground hover:text-destructive"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
