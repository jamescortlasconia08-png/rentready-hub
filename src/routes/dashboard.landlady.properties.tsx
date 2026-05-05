import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Building2, Plus, Trash2, MapPin } from "lucide-react";
import { LandladySidebar } from "@/components/landlady-sidebar";
import { toast } from "sonner";

type Property = {
  id: string;
  name: string;
  address: string;
  units: number;
  occupied: number;
};

const STORAGE = "rr_properties";
const seed: Property[] = [
  { id: "p1", name: "Sunset Apartments", address: "12 Sunset Blvd", units: 6, occupied: 6 },
  { id: "p2", name: "Maple House", address: "88 Maple St", units: 4, occupied: 4 },
  { id: "p3", name: "Cedar Loft", address: "203 Cedar Ave", units: 6, occupied: 5 },
];

export const Route = createFileRoute("/dashboard/landlady/properties")({
  head: () => ({ meta: [{ title: "Properties — RENT-READY" }] }),
  component: PropertiesPage,
});

function PropertiesPage() {
  const [list, setList] = useState<Property[]>(seed);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", units: "1", occupied: "0" });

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

  const persist = (next: Property[]) => {
    setList(next);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE, JSON.stringify(next));
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim()) return;
    const next = [
      ...list,
      {
        id: crypto.randomUUID(),
        name: form.name.trim(),
        address: form.address.trim(),
        units: Number(form.units) || 1,
        occupied: Math.min(Number(form.occupied) || 0, Number(form.units) || 1),
      },
    ];
    persist(next);
    setForm({ name: "", address: "", units: "1", occupied: "0" });
    setOpen(false);
    toast.success("Property added");
  };

  const remove = (id: string) => {
    persist(list.filter((p) => p.id !== id));
    toast.success("Property removed");
  };

  return (
    <div className="min-h-screen bg-surface flex">
      <LandladySidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Manage</div>
            <h1 className="text-base font-semibold">Properties</h1>
          </div>
          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            <Plus className="w-4 h-4" /> {open ? "Close" : "Add property"}
          </button>
        </header>

        <main className="flex-1 p-6 space-y-6 overflow-auto">
          {open && (
            <form
              onSubmit={add}
              className="bg-surface-elevated border border-border rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Property name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <input
                required
                placeholder="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <input
                type="number"
                min={1}
                placeholder="Total units"
                value={form.units}
                onChange={(e) => setForm({ ...form, units: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <input
                type="number"
                min={0}
                placeholder="Occupied"
                value={form.occupied}
                onChange={(e) => setForm({ ...form, occupied: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
                >
                  <Plus className="w-4 h-4" /> Save property
                </button>
              </div>
            </form>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {list.map((p) => (
              <div
                key={p.id}
                className="bg-surface-elevated border border-border rounded-2xl p-5 shadow-soft hover:border-primary/40 transition-smooth"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent/15 text-accent font-medium">
                    {p.occupied}/{p.units}
                  </span>
                </div>
                <h3 className="font-semibold mt-3">{p.name}</h3>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {p.address}
                </p>
                <button
                  onClick={() => remove(p.id)}
                  className="mt-4 text-xs text-destructive inline-flex items-center gap-1 hover:underline"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              </div>
            ))}
            {list.length === 0 && (
              <div className="col-span-full text-center text-sm text-muted-foreground py-12">
                No properties yet. Add your first one above.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
