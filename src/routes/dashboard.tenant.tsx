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


export const Route = createFileRoute("/dashboard/tenant")({
  head: () => ({ meta: [{ title: "My rental — RENT-READY" }] }),
  component: TenantDashboard,
});

const TENANT_ID = "maya";

const bills = [
  { icon: Home, label: "Rent", amount: "₱1,240", due: "May 1", status: "Due soon", tone: "primary" },
  { icon: Droplets, label: "Water", amount: "₱32", due: "May 5", status: "Pending", tone: "muted" },
  { icon: Zap, label: "Electricity", amount: "₱78", due: "Apr 28", status: "Pending", tone: "muted" },
  { icon: Wifi, label: "Internet", amount: "₱45", due: "Apr 12", status: "Paid", tone: "accent" },
];

const history = [
  { label: "March rent", amount: "₱1,240", date: "Mar 1" },
  { label: "February rent", amount: "₱1,240", date: "Feb 1" },
  { label: "January rent", amount: "₱1,240", date: "Jan 1" },
];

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


  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("rr_role");
    navigate({ to: "/" });
  };

  const totalDue = 1240 + 32 + 78;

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
              <OverviewSection totalDue={totalDue} onJump={setSection} onSignOut={logout} tenantName={tenant.name} />
            )}
            {section === "bills" && <BillsSection />}
            {section === "history" && <HistorySection />}
            {section === "messages" && <MessagesSection />}
          </div>
        </main>
      </div>
    </div>
  );
}

function OverviewSection({
  totalDue,
  onJump,
  onSignOut,
  tenantName,
}: {
  totalDue: number;
  onJump: (s: Section) => void;
  onSignOut: () => void;
  tenantName: string;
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
            <h1 className="text-2xl font-bold mt-1">Sunset Apartments · 3B</h1>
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

      <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
            {tenantName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium">{tenantName}</p>
            <p className="text-xs text-muted-foreground">Tenant account</p>
          </div>
        </div>
        <Button type="button" variant="outline" onClick={onSignOut} className="w-full sm:w-auto">
          <LogOut />
          Sign out
        </Button>
      </div>
    </>
  );
}

function BillsSection() {
  return (
    <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h2 className="font-semibold">Current bills</h2>
        <Receipt className="w-4 h-4 text-muted-foreground" />
      </div>
      <div className="divide-y divide-border">
        {bills.map((b) => (
          <div key={b.label} className="flex items-center gap-4 px-5 py-4">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                b.tone === "accent"
                  ? "bg-accent/15 text-accent"
                  : b.tone === "primary"
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              <b.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{b.label}</div>
              <div className="text-xs text-muted-foreground">Due {b.due}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold">{b.amount}</div>
              <div
                className={`text-xs font-medium ${
                  b.status === "Paid"
                    ? "text-accent"
                    : b.status === "Due soon"
                      ? "text-primary"
                      : "text-muted-foreground"
                }`}
              >
                {b.status === "Paid" ? (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Paid
                  </span>
                ) : (
                  b.status
                )}
              </div>
            </div>
            {b.status !== "Paid" && (
              <button className="text-xs px-3 py-1.5 rounded-lg bg-foreground text-background font-medium hover:opacity-90 transition-smooth">
                Pay
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function HistorySection() {
  return (
    <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft">
      <div className="p-5 border-b border-border">
        <h2 className="font-semibold">Payment history</h2>
      </div>
      <div className="divide-y divide-border">
        {history.map((h) => (
          <div key={h.label} className="flex items-center justify-between px-5 py-3">
            <div>
              <div className="text-sm font-medium">{h.label}</div>
              <div className="text-xs text-muted-foreground">{h.date}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">{h.amount}</span>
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
