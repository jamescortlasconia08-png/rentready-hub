import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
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
} from "lucide-react";
import { useMessages } from "@/hooks/use-messages";

export const Route = createFileRoute("/dashboard/tenant")({
  head: () => ({ meta: [{ title: "My rental — RENT-READY" }] }),
  component: TenantDashboard,
});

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

function TenantDashboard() {
  const navigate = useNavigate();
  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("rr_role");
    navigate({ to: "/" });
  };

  const { messages, send } = useMessages();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);
  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    send("tenant", draft);
    setDraft("");
  };

  const totalDue = 1240 + 32 + 78;

  return (
    <div className="min-h-screen bg-surface">
      {/* Top bar */}
      <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
            <Building2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-sm tracking-tight">
            RENT<span className="text-primary">-READY</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-accent flex items-center justify-center text-xs font-semibold">
              M
            </div>
            <div className="text-sm">
              <div className="font-medium leading-tight">Maya Chen</div>
              <div className="text-xs text-muted-foreground">Tenant</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-smooth"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Hero card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-8 text-primary-foreground shadow-elegant">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-accent/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-primary-glow/40 blur-3xl" />
          <div className="relative grid sm:grid-cols-2 gap-6 items-center">
            <div>
              <div className="text-xs uppercase tracking-wider opacity-80">Your unit</div>
              <h1 className="text-2xl font-bold mt-1">Sunset Apartments · 3B</h1>
              <p className="text-sm opacity-85 mt-1">Landlady: Sarah Owens</p>
              <div className="mt-4 inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-primary-foreground/15 backdrop-blur">
                <Calendar className="w-3.5 h-3.5" /> Lease ends Dec 31, 2026
              </div>
            </div>
            <div className="bg-primary-foreground/10 backdrop-blur border border-primary-foreground/20 rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wider opacity-80">Total due this month</div>
              <div className="text-4xl font-bold mt-1">₱{totalDue.toLocaleString()}</div>
              <button className="mt-4 w-full py-3 rounded-xl bg-background text-foreground font-medium hover:opacity-95 transition-smooth shadow-soft">
                Pay all bills
              </button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Bills */}
          <div className="lg:col-span-2 space-y-6">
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
          </div>

          {/* Chat with landlady */}
          <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft flex flex-col overflow-hidden h-[520px]">
            <div className="flex items-center gap-3 p-5 border-b border-border">
              <div className="w-9 h-9 rounded-full bg-gradient-accent flex items-center justify-center text-sm font-semibold">
                S
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold">Sarah Owens</div>
                <div className="text-xs text-accent">● Online</div>
              </div>
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex-1 p-4 space-y-3 overflow-auto">
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-accent text-xs flex items-center justify-center font-semibold shrink-0">
                  S
                </div>
                <div className="bg-muted rounded-2xl rounded-tl-sm p-3 text-xs max-w-[80%]">
                  Hi Maya — your April rent has been received, thank you!
                </div>
              </div>
              <div className="flex gap-2 flex-row-reverse">
                <div className="w-7 h-7 rounded-full bg-gradient-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                  M
                </div>
                <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm p-3 text-xs max-w-[80%]">
                  Thanks! Quick question — water heater in the kitchen is making a noise.
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-accent text-xs flex items-center justify-center font-semibold shrink-0">
                  S
                </div>
                <div className="bg-muted rounded-2xl rounded-tl-sm p-3 text-xs max-w-[80%]">
                  Sending a plumber tomorrow at 10am ✓
                </div>
              </div>
            </div>
            <div className="p-3 border-t border-border flex items-center gap-2">
              <input
                className="flex-1 bg-muted rounded-full px-4 py-2 text-xs outline-none"
                placeholder="Type a message…"
              />
              <button className="w-9 h-9 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center shrink-0">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
