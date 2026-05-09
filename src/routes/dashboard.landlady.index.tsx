import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
  LogOut,
  Bell,
  Search,
  ChevronDown,
  UserPlus,
  Home,
  Wallet,
  Zap,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LandladySidebar } from "@/components/landlady-sidebar";

export const Route = createFileRoute("/dashboard/landlady/")({
  head: () => ({ meta: [{ title: "Landlady dashboard — RENT-READY" }] }),
  component: LandladyDashboard,
});

const stats = [
  { label: "Collected this month", value: "₱8,420", trend: "+12% vs last month", tone: "accent" as const },
  { label: "Pending payments", value: "₱1,240", trend: "2 units awaiting", tone: "primary" as const },
  { label: "Occupancy", value: "94%", trend: "15 / 16 units", tone: "accent" as const },
  { label: "Overdue", value: "₱3,500", trend: "3 unpaid tenants", tone: "destructive" as const },
];

const revenueData = [
  { month: "Nov", collected: 6800 },
  { month: "Dec", collected: 7200 },
  { month: "Jan", collected: 7600 },
  { month: "Feb", collected: 7100 },
  { month: "Mar", collected: 8050 },
  { month: "Apr", collected: 8420 },
];

const breakdownData = [
  { month: "Nov", rent: 6200, bills: 600 },
  { month: "Dec", rent: 6500, bills: 700 },
  { month: "Jan", rent: 6900, bills: 700 },
  { month: "Feb", rent: 6500, bills: 600 },
  { month: "Mar", rent: 7300, bills: 750 },
  { month: "Apr", rent: 7600, bills: 820 },
];

function LandladyDashboard() {
  const navigate = useNavigate();
  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("rr_role");
    navigate({ to: "/" });
  };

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
                <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/landlady/messages" })}>
                  <UserPlus className="w-4 h-4 mr-2" /> Add New Tenant
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/landlady/properties" })}>
                  <Home className="w-4 h-4 mr-2" /> Register Property
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/dashboard/landlady/payments" })}>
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
          {/* Stats — 4 high-level financial metrics */}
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
                <h2 className="font-semibold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" /> Revenue Trends
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Collected rent over the last 6 months
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-accent/15 text-accent font-medium">
                <ArrowUpRight className="w-3 h-3" /> +23.8%
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 220)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "oklch(0.5 0.02 240)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "oklch(0.5 0.02 240)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.92 0.01 220)", fontSize: 12 }}
                    formatter={(v: number) => [`₱${v.toLocaleString()}`, "Collected"]}
                  />
                  <Line type="monotone" dataKey="collected" name="Collected Rent" stroke="oklch(0.7 0.15 200)" strokeWidth={3} dot={{ r: 4, fill: "oklch(0.7 0.15 200)" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Income breakdown */}
          <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold">Income Breakdown</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Rent vs. utility bill collections
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Rent
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent" /> Bills
                </span>
              </div>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={breakdownData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rentFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.7 0.15 200)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="oklch(0.7 0.15 200)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="billsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.78 0.14 170)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="oklch(0.78 0.14 170)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 220)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "oklch(0.5 0.02 240)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "oklch(0.5 0.02 240)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.92 0.01 220)", fontSize: 12 }} formatter={(v: number) => `₱${v.toLocaleString()}`} />
                  <Area type="monotone" dataKey="rent" stroke="oklch(0.7 0.15 200)" strokeWidth={2} fill="url(#rentFill)" />
                  <Area type="monotone" dataKey="bills" stroke="oklch(0.78 0.14 170)" strokeWidth={2} fill="url(#billsFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
