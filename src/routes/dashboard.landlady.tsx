import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
  Building2,
  MessageSquare,
  Send,
  LogOut,
  Plus,
  Bell,
  Search,
  MoreHorizontal,
  Receipt,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  UserPlus,
  Home,
  Wallet,
  Zap,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMessages } from "@/hooks/use-messages";
import { LandladySidebar } from "@/components/landlady-sidebar";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/landlady")({
  head: () => ({ meta: [{ title: "Landlady dashboard — RENT-READY" }] }),
  component: LandladyDashboard,
});

type Bill = {
  id: string;
  title: string;
  property: string;
  amount: number;
  dueDate: string;
  paid: boolean;
};

const BILLS_STORAGE = "rr_bills";

type PaymentStatus = "Paid" | "Pending";
type Tenant = {
  name: string;
  unit: string;
  amount: string;
  date: string;
  status: PaymentStatus;
  contact: string;
  email: string;
};

const tenants: Tenant[] = [
  { name: "Maya Chen", unit: "Sunset Apt · 3B", amount: "₱1,240", date: "Apr 18", status: "Paid", contact: "+63 917 555 0101", email: "maya.c@mail.com" },
  { name: "Jonas Pérez", unit: "Sunset Apt · 2A", amount: "₱980", date: "Apr 17", status: "Paid", contact: "+63 917 555 0122", email: "jonas.p@mail.com" },
  { name: "Aisha Khan", unit: "Maple House · 1C", amount: "₱1,100", date: "Apr 20", status: "Pending", contact: "+63 917 555 0142", email: "aisha.k@mail.com" },
  { name: "Liam Müller", unit: "Maple House · 2B", amount: "₱1,050", date: "Apr 15", status: "Paid", contact: "+63 917 555 0155", email: "liam.m@mail.com" },
  { name: "Sofia Rossi", unit: "Cedar Loft · 4A", amount: "₱1,400", date: "Apr 22", status: "Paid", contact: "+63 917 555 0188", email: "sofia.r@mail.com" },
  { name: "Diego Santos", unit: "Cedar Loft · 1B", amount: "₱1,200", date: "Apr 10", status: "Pending", contact: "+63 917 555 0210", email: "diego.s@mail.com" },
];

const overdueAmount = tenants
  .filter((t) => t.status === "Pending")
  .reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9.]/g, "")), 0);

const stats = [
  { label: "Collected this month", value: "₱8,420", trend: "+12%", tone: "accent" as const },
  { label: "Pending payments", value: "₱1,240", trend: "2 units", tone: "primary" as const },
  { label: "Occupancy", value: "94%", trend: "15/16 units", tone: "accent" as const },
  {
    label: "Overdue",
    value: `₱${overdueAmount.toLocaleString()}`,
    trend: `${tenants.filter((t) => t.status === "Pending").length} unpaid`,
    tone: "destructive" as const,
  },
];

const revenueData = [
  { month: "Nov", collected: 6800 },
  { month: "Dec", collected: 7200 },
  { month: "Jan", collected: 7600 },
  { month: "Feb", collected: 7100 },
  { month: "Mar", collected: 8050 },
  { month: "Apr", collected: 8420 },
];

const properties = [
  { name: "Sunset Apartments", units: 6, occupied: 6, address: "12 Sunset Blvd" },
  { name: "Maple House", units: 4, occupied: 4, address: "88 Maple St" },
  { name: "Cedar Loft", units: 6, occupied: 5, address: "203 Cedar Ave" },
];

function LandladyDashboard() {
  const navigate = useNavigate();
  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("rr_role");
    navigate({ to: "/" });
  };

  const { messages, send } = useMessages("maya");
  const [draft, setDraft] = useState("");
  const [messagesCollapsed, setMessagesCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);
  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    send("landlady", draft, "maya");
    setDraft("");
  };

  // ===== Bills (shared with /dashboard/landlady/bills via localStorage) =====
  const [bills, setBills] = useState<Bill[]>([]);
  const [showBillForm, setShowBillForm] = useState(false);
  const [billForm, setBillForm] = useState({
    title: "",
    property: "Sunset Apartments",
    amount: "",
    dueDate: "",
  });

  const loadBills = () => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem(BILLS_STORAGE);
    if (raw) {
      try {
        setBills(JSON.parse(raw));
      } catch {
        /* ignore */
      }
    }
  };

  useEffect(() => {
    loadBills();
    const onStorage = (e: StorageEvent) => {
      if (e.key === BILLS_STORAGE) loadBills();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleAddBill = (e: FormEvent) => {
    e.preventDefault();
    if (!billForm.title.trim() || !billForm.amount || !billForm.dueDate) return;
    const next: Bill[] = [
      {
        id: crypto.randomUUID(),
        title: billForm.title.trim(),
        property: billForm.property,
        amount: Number(billForm.amount) || 0,
        dueDate: billForm.dueDate,
        paid: false,
      },
      ...bills,
    ];
    setBills(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(BILLS_STORAGE, JSON.stringify(next));
    }
    setBillForm({ title: "", property: "Sunset Apartments", amount: "", dueDate: "" });
    setShowBillForm(false);
    toast.success("Bill added — showing in recent activity");
  };

  const recentFeed = useMemo(() => {
    const tenantRows = tenants.map((t) => ({
      kind: "payment" as const,
      key: `t-${t.name}`,
      title: t.name,
      subtitle: t.unit,
      date: t.date,
      sortDate: 0,
      amount: t.amount,
      status: t.status,
    }));
    const billRows = bills.map((b) => ({
      kind: "bill" as const,
      key: `b-${b.id}`,
      title: b.title,
      subtitle: b.property,
      date: new Date(b.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      sortDate: new Date(b.dueDate).getTime(),
      amount: `₱${b.amount.toLocaleString()}`,
      status: b.paid ? ("Paid" as const) : ("Pending" as const),
    }));
    return [...billRows, ...tenantRows].sort((a, b) => b.sortDate - a.sortDate);
  }, [bills]);

  return (
    <div className="min-h-screen bg-surface flex">
      <LandladySidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-muted-foreground">Good morning</div>
            <h1 className="text-base font-semibold">Welcome back, Sarah 👋</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-muted border border-border w-56">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                placeholder="Search tenants, units…"
                className="bg-transparent outline-none text-sm flex-1"
              />
            </div>
            <button className="w-10 h-10 rounded-lg bg-muted hover:bg-border transition-smooth flex items-center justify-center relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <button
              onClick={() => setShowBillForm((v) => !v)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:opacity-90 transition-smooth"
            >
              {showBillForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showBillForm ? "Close" : "Add bill"}
            </button>

            {/* Quick actions dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-smooth">
                  <Zap className="w-4 h-4" />
                  <span className="hidden sm:inline">Quick Actions</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>Quick actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => navigate({ to: "/dashboard/landlady/messages" })}
                >
                  <UserPlus className="w-4 h-4 mr-2" /> Add New Tenant
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate({ to: "/dashboard/landlady/properties" })}
                >
                  <Home className="w-4 h-4 mr-2" /> Register Property
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate({ to: "/dashboard/landlady/payments" })}
                >
                  <Wallet className="w-4 h-4 mr-2" /> Log Cash Payment
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <LanguageSwitcher />
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted hover:bg-border text-sm font-medium transition-smooth"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6 overflow-auto">
          {showBillForm && (
            <form
              onSubmit={handleAddBill}
              className="bg-surface-elevated border border-border rounded-2xl shadow-soft p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Bill title (e.g. Electricity)"
                value={billForm.title}
                onChange={(e) => setBillForm({ ...billForm, title: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <select
                value={billForm.property}
                onChange={(e) => setBillForm({ ...billForm, property: e.target.value })}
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
                value={billForm.amount}
                onChange={(e) => setBillForm({ ...billForm, amount: e.target.value })}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary"
              />
              <input
                required
                type="date"
                value={billForm.dueDate}
                onChange={(e) => setBillForm({ ...billForm, dueDate: e.target.value })}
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

          {/* Stats — 4 cards including Overdue */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className={`bg-surface-elevated border rounded-2xl p-5 shadow-soft ${
                  s.tone === "destructive" ? "border-destructive/40" : "border-border"
                }`}
              >
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div
                  className={`text-2xl font-bold mt-1.5 ${
                    s.tone === "destructive" ? "text-destructive" : ""
                  }`}
                >
                  {s.value}
                </div>
                <div
                  className={`text-xs mt-1 font-medium ${
                    s.tone === "accent"
                      ? "text-accent"
                      : s.tone === "destructive"
                        ? "text-destructive"
                        : "text-primary"
                  }`}
                >
                  {s.trend}
                </div>
              </div>
            ))}
          </div>

          {/* Revenue trends chart */}
          <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold">Revenue Trends</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Collected rent over the last 6 months
                </p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">
                +23.8%
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 220)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "oklch(0.5 0.02 240)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "oklch(0.5 0.02 240)" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid oklch(0.92 0.01 220)",
                      fontSize: 12,
                    }}
                    formatter={(v: number) => [`₱${v.toLocaleString()}`, "Collected"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="collected"
                    name="Collected Rent"
                    stroke="oklch(0.7 0.15 200)"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "oklch(0.7 0.15 200)" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent payments + Messages */}
          <div
            className={`grid gap-6 ${
              messagesCollapsed ? "grid-cols-1 lg:grid-cols-[1fr_64px]" : "lg:grid-cols-3"
            }`}
          >
            <div
              className={`bg-surface-elevated border border-border rounded-2xl shadow-soft overflow-hidden ${
                messagesCollapsed ? "" : "lg:col-span-2"
              }`}
            >
              <div className="flex items-center justify-between p-5 border-b border-border">
                <div>
                  <h2 className="font-semibold">Recent payments</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Tenant payments and newly added bills
                  </p>
                </div>
                <Link
                  to="/dashboard/landlady/bills"
                  className="text-xs text-primary font-medium hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="divide-y divide-border max-h-[420px] overflow-auto">
                {recentFeed.map((p) => (
                  <div key={p.key} className="flex items-center gap-4 px-5 py-3.5">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                        p.kind === "bill"
                          ? "bg-primary/15 text-primary"
                          : "bg-gradient-accent"
                      }`}
                    >
                      {p.kind === "bill" ? <Receipt className="w-4 h-4" /> : p.title[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate flex items-center gap-2">
                        {p.title}
                        {p.kind === "bill" && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-semibold">
                            BILL
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">{p.subtitle}</div>
                    </div>
                    <div className="text-xs text-muted-foreground hidden sm:block">{p.date}</div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{p.amount}</div>
                      <div
                        className={`text-xs font-medium ${
                          p.status === "Paid" ? "text-accent" : "text-muted-foreground"
                        }`}
                      >
                        {p.status}
                      </div>
                    </div>
                    <button className="text-muted-foreground hover:text-foreground">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Messages widget — collapsible */}
            {messagesCollapsed ? (
              <button
                onClick={() => setMessagesCollapsed(false)}
                className="bg-surface-elevated border border-border rounded-2xl shadow-soft flex flex-col items-center justify-start py-4 gap-3 hover:border-primary/40 transition-smooth"
                title="Expand messages"
              >
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                <div className="w-9 h-9 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <span className="text-[10px] text-muted-foreground [writing-mode:vertical-rl] rotate-180">
                  Messages
                </span>
              </button>
            ) : (
              <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft flex flex-col overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-border">
                  <h2 className="font-semibold">Messages</h2>
                  <button
                    onClick={() => setMessagesCollapsed(true)}
                    className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground transition-smooth"
                    title="Collapse"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div ref={scrollRef} className="flex-1 p-4 space-y-3 min-h-[280px] max-h-[320px] overflow-auto">
                  {messages.map((m) =>
                    m.from === "tenant" ? (
                      <div key={m.id} className="flex gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                          M
                        </div>
                        <div className="bg-muted rounded-2xl rounded-tl-sm p-3 text-xs">
                          {m.text}
                        </div>
                      </div>
                    ) : (
                      <div key={m.id} className="flex gap-2 flex-row-reverse">
                        <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                          S
                        </div>
                        <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm p-3 text-xs">
                          {m.text}
                        </div>
                      </div>
                    ),
                  )}
                </div>
                <form onSubmit={handleSend} className="p-3 border-t border-border flex items-center gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="flex-1 bg-muted rounded-full px-4 py-2 text-xs outline-none"
                    placeholder="Reply to Maya…"
                  />
                  <button type="submit" className="w-9 h-9 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center shrink-0">
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Properties */}
          <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-semibold">Your properties</h2>
              <Link
                to="/dashboard/landlady/properties"
                className="text-xs inline-flex items-center gap-1 text-primary font-medium hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add property
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
              {properties.map((p) => (
                <div
                  key={p.name}
                  className="border border-border rounded-xl p-4 hover:border-primary/40 hover:shadow-soft transition-smooth"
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
                  <p className="text-xs text-muted-foreground mt-1">{p.address}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
