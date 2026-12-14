import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Receipt,
  MessageSquare,
  Send,
  LogOut,
  CheckCircle2,
  Home,
  Droplets,
  Zap,
  Wifi,
  Calendar,
  History,
  LayoutDashboard,
} from "lucide-react";
import { useMessages } from "@/hooks/use-messages";
import { useIdentityName } from "@/hooks/use-identity";
import { tenants } from "@/lib/tenants";
import {
  currentBillsForTenant,
  loadBills,
  paidBillsForTenant,
  saveBills,
  setBillPaid,
  subscribeToBills,
  type Bill,
} from "@/lib/bills";
import { toast } from "sonner";


export const Route = createFileRoute("/dashboard/tenant")({
  head: () => ({ meta: [{ title: "My rental — RENT-READY" }] }),
  component: TenantDashboard,
});

const TENANT_ID = "maya";

type Section = "overview" | "bills" | "history" | "messages";

const navItems: { id: Section; label: string; icon: typeof Home }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "bills", label: "Current bills", icon: Receipt },
  { id: "history", label: "Payment history", icon: History },
  { id: "messages", label: "Messages", icon: MessageSquare },
];

function TenantDashboard() {
  const navigate = useNavigate();
  const tenant = useIdentityName("tenant");
  const [section, setSection] = useState<Section>("overview");
  const [billList, setBillList] = useState<Bill[]>([]);
  const [paymentBill, setPaymentBill] = useState<Bill | null>(null);
  const tenantRecord = tenants.find(
    (item) => item.name.trim().toLocaleLowerCase() === tenant.name.trim().toLocaleLowerCase(),
  );

  useEffect(() => {
    const refresh = () => setBillList(loadBills());
    refresh();
    return subscribeToBills(refresh);
  }, []);

  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("rr_role");
    navigate({ to: "/" });
  };

  const currentBills = tenantRecord ? currentBillsForTenant(billList, tenantRecord.id) : [];
  const paymentHistory = tenantRecord
    ? paidBillsForTenant(billList, tenantRecord.id).sort((a, b) =>
        (b.paidAt ?? b.dueDate).localeCompare(a.paidAt ?? a.dueDate),
      )
    : [];
  const totalDue = currentBills.reduce((sum, bill) => sum + bill.amount, 0);

  const confirmPayment = () => {
    if (!paymentBill) return;
    const next = setBillPaid(billList, paymentBill.id, true, new Date().toISOString());
    saveBills(next);
    setBillList(next);
    setPaymentBill(null);
    toast.success("Payment recorded in your history");
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar */}
      <aside className="w-64 bg-surface-elevated border-r border-border p-5 flex-col shrink-0 hidden md:flex">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
            <Building2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-sm tracking-tight">
            RENT<span className="text-primary">-READY</span>
          </span>
        </Link>

        <nav className="space-y-1 text-sm flex-1">
          {navItems.map((i) => {
            const active = section === i.id;
            return (
              <button
                key={i.id}
                onClick={() => setSection(i.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-smooth ${
                  active
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <i.icon className="w-4 h-4" />
                <span className="font-medium">{i.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border pt-4 space-y-2">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-accent flex items-center justify-center text-sm font-semibold">
              {tenant.initial}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{tenant.name}</div>
              <div className="text-xs text-muted-foreground">Tenant</div>

            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted transition-smooth"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between">
          <div className="md:hidden flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Building2 className="w-4 h-4 text-primary-foreground" />
              </div>
            </Link>
            {/* mobile section selector */}
            <select
              value={section}
              onChange={(e) => setSection(e.target.value as Section)}
              className="bg-muted rounded-lg px-3 py-1.5 text-sm outline-none"
            >
              {navItems.map((i) => (
                <option key={i.id} value={i.id}>{i.label}</option>
              ))}
            </select>
          </div>
          <div className="hidden md:block">
            <div className="text-xs text-muted-foreground">My rental</div>
            <h1 className="text-base font-semibold capitalize">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button
              onClick={logout}
              className="md:hidden inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-smooth"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-5xl mx-auto space-y-6">
            {section === "overview" && (
              <OverviewSection
                totalDue={totalDue}
                onJump={setSection}
                unitSummary={tenantRecord ? `${tenantRecord.property} · ${tenantRecord.unit}` : "Rental details not linked"}
              />
            )}
            {section === "bills" && <BillsSection bills={currentBills} onPay={setPaymentBill} hasTenant={Boolean(tenantRecord)} />}
            {section === "history" && <HistorySection bills={paymentHistory} />}
            {section === "messages" && <MessagesSection />}
          </div>
        </main>
      </div>
      {paymentBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-bill-payment-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface-elevated p-6 shadow-elegant"
          >
            <h2 id="confirm-bill-payment-title" className="text-lg font-semibold">Confirm payment</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Only confirm after you have paid the landlady outside RENT-READY. This prototype records your confirmation; it does not transfer money.
            </p>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-muted p-4 text-sm">
              <span>{paymentBill.title}</span>
              <strong>₱{paymentBill.amount.toLocaleString()}</strong>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPaymentBill(null)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPayment}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                I’ve paid
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function OverviewSection({
  totalDue,
  onJump,
  unitSummary,
}: {
  totalDue: number;
  onJump: (s: Section) => void;
  unitSummary: string;
}) {
  const landlady = useIdentityName("landlady");
  return (
    <>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-8 text-primary-foreground shadow-elegant">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-primary-glow/40 blur-3xl" />
        <div className="relative grid sm:grid-cols-2 gap-6 items-center">
          <div>
            <div className="text-xs uppercase tracking-wider opacity-80">Your unit</div>
            <h1 className="text-2xl font-bold mt-1">{unitSummary}</h1>
            <p className="text-sm opacity-85 mt-1">Landlady: {landlady.name}</p>

            <div className="mt-4 inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-primary-foreground/15 backdrop-blur">
              <Calendar className="w-3.5 h-3.5" /> Lease ends Dec 31, 2026
            </div>
          </div>
          <div className="bg-primary-foreground/10 backdrop-blur border border-primary-foreground/20 rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider opacity-80">Total due this month</div>
            <div className="text-4xl font-bold mt-1">₱{totalDue.toLocaleString()}</div>
            <button
              onClick={() => onJump("bills")}
              className="mt-4 w-full py-3 rounded-xl bg-background text-foreground font-medium hover:opacity-95 transition-smooth shadow-soft"
            >
              Pay all bills
            </button>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <button
          onClick={() => onJump("bills")}
          className="text-left bg-surface-elevated border border-border rounded-2xl p-5 hover:shadow-soft transition-smooth"
        >
          <Receipt className="w-5 h-5 text-primary mb-2" />
          <div className="font-semibold text-sm">Current bills</div>
          <div className="text-xs text-muted-foreground">View and pay your bills</div>
        </button>
        <button
          onClick={() => onJump("history")}
          className="text-left bg-surface-elevated border border-border rounded-2xl p-5 hover:shadow-soft transition-smooth"
        >
          <History className="w-5 h-5 text-accent mb-2" />
          <div className="font-semibold text-sm">Payment history</div>
          <div className="text-xs text-muted-foreground">Past payments and receipts</div>
        </button>
        <button
          onClick={() => onJump("messages")}
          className="text-left bg-surface-elevated border border-border rounded-2xl p-5 hover:shadow-soft transition-smooth"
        >
          <MessageSquare className="w-5 h-5 text-primary mb-2" />
          <div className="font-semibold text-sm">Messages</div>
          <div className="text-xs text-muted-foreground">Chat with your landlady</div>
        </button>
      </div>

    </>
  );
}

function BillsSection({
  bills,
  onPay,
  hasTenant,
}: {
  bills: Bill[];
  onPay: (bill: Bill) => void;
  hasTenant: boolean;
}) {
  return (
    <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h2 className="font-semibold">Current bills</h2>
        <Receipt className="w-4 h-4 text-muted-foreground" />
      </div>
      <div className="divide-y divide-border">
        {bills.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-muted-foreground">
            {hasTenant ? "You have no current bills." : "This account name is not linked to a tenant record yet."}
          </div>
        ) : bills.map((b) => (
          <div key={b.id} className="flex items-center gap-4 px-5 py-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-primary/10 text-primary"
            >
              <Receipt className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{b.title}</div>
              <div className="text-xs text-muted-foreground">Due {new Date(`${b.dueDate}T00:00:00`).toLocaleDateString()}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold">₱{b.amount.toLocaleString()}</div>
              <div className="text-xs font-medium text-primary">Unpaid</div>
            </div>
            <button
              type="button"
              onClick={() => onPay(b)}
              className="text-xs px-3 py-1.5 rounded-lg bg-foreground text-background font-medium hover:opacity-90 transition-smooth"
            >
              Confirm payment
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function HistorySection({ bills }: { bills: Bill[] }) {
  return (
    <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft">
      <div className="p-5 border-b border-border">
        <h2 className="font-semibold">Payment history</h2>
      </div>
      <div className="divide-y divide-border">
        {bills.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-muted-foreground">No completed bill payments yet.</div>
        ) : bills.map((h) => (
          <div key={h.id} className="flex items-center justify-between px-5 py-3">
            <div>
              <div className="text-sm font-medium">{h.title}</div>
              <div className="text-xs text-muted-foreground">
                {new Date(h.paidAt ?? `${h.dueDate}T00:00:00`).toLocaleDateString()}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">₱{h.amount.toLocaleString()}</span>
              <span className="text-xs font-medium text-accent inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Paid
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessagesSection() {
  const landlady = useIdentityName("landlady");
  const { messages, send } = useMessages(TENANT_ID);
  const [draft, setDraft] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    send("tenant", draft, TENANT_ID);
    setDraft("");
  };

  return (
    <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft flex flex-col overflow-hidden h-[calc(100vh-12rem)]">
      <div className="flex items-center gap-3 p-5 border-b border-border">
        <div className="w-10 h-10 rounded-full bg-gradient-accent flex items-center justify-center text-sm font-semibold">
          {landlady.initial}
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold">{landlady.name}</div>

          <div className="text-xs text-accent">● Online · Landlady</div>
        </div>
        <MessageSquare className="w-4 h-4 text-muted-foreground" />
      </div>
      <div ref={scrollRef} className="flex-1 p-4 space-y-3 overflow-auto">
        {messages.length === 0 && (
          <div className="text-center text-sm text-muted-foreground py-12">
            No messages yet. Send your landlady a message 👋
          </div>
        )}
        {messages.map((m) =>
          m.from === "landlady" ? (
            <div key={m.id} className="flex gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-accent text-xs flex items-center justify-center font-semibold shrink-0">
                S
              </div>
              <div className="bg-muted rounded-2xl rounded-tl-sm p-3 text-sm max-w-[75%]">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex gap-2 flex-row-reverse">
              <div className="w-7 h-7 rounded-full bg-gradient-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                M
              </div>
              <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm p-3 text-sm max-w-[75%]">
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
          className="flex-1 bg-muted rounded-full px-4 py-2.5 text-sm outline-none"
          placeholder="Message Sarah…"
        />
        <button
          type="submit"
          className="w-10 h-10 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
