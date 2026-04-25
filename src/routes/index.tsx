import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2,
  CreditCard,
  MessageSquare,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Zap,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Bell,
  Send,
} from "lucide-react";
import heroImage from "@/assets/hero-landlady.jpg";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RENT-READY — All Your Rentals. One Smart System." },
      {
        name: "description",
        content:
          "Modern property management platform connecting landladies and tenants. Real-time payments, automated billing, and built-in messaging in one transparent hub.",
      },
      { property: "og:title", content: "RENT-READY — All Your Rentals. One Smart System." },
      {
        property: "og:description",
        content: "Transparent renting made simple. Digitize payments, bills and tenant communication.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <Features />
      <DashboardPreview />
      <HowItWorks />
      <CTA />
      <Footer />
    </div>
  );
}

function Header() {
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
            <Building2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            RENT<span className="text-primary">-READY</span>
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-smooth">{t("nav.features")}</a>
          <a href="#dashboard" className="hover:text-foreground transition-smooth">{t("nav.dashboard")}</a>
          <a href="#how" className="hover:text-foreground transition-smooth">{t("nav.how")}</a>
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            to="/auth"
            className="hidden sm:inline-flex text-sm font-medium text-foreground hover:text-primary transition-smooth"
          >
            {t("nav.signin")}
          </Link>
          <Link
            to="/auth"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:opacity-90 transition-smooth"
          >
            {t("nav.getstarted")} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const { t } = useLanguage();
  return (
    <section className="relative overflow-hidden bg-gradient-hero">
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        <div className="absolute top-20 -left-20 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-elevated border border-border shadow-soft mb-6">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs font-medium">{t("hero.badge")}</span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight">
            {t("hero.title1")}
            <br />
            <span className="bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
              {t("hero.title2")}
            </span>
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-lg leading-relaxed">
            {t("hero.subtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-primary text-primary-foreground font-medium shadow-elegant hover:shadow-glow transition-smooth">
              {t("hero.cta.trial")} <ArrowRight className="w-4 h-4" />
            </button>
            <button className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-surface-elevated border border-border font-medium hover:border-primary/40 transition-smooth">
              {t("hero.cta.demo")}
            </button>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-muted-foreground">
            {[t("hero.bullet.nofees"), t("hero.bullet.cancel"), t("hero.bullet.gdpr")].map((b) => (
              <div key={b} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                {b}
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="relative rounded-3xl overflow-hidden shadow-elegant aspect-[4/5] max-w-md mx-auto">
            <img
              src={heroImage}
              alt="Landlady managing properties with RENT-READY"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent" />
          </div>

          {/* Floating cards */}
          <div className="absolute -left-4 top-12 bg-surface-elevated rounded-2xl shadow-elegant p-4 border border-border w-56 hidden sm:block">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-accent" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Rent received</div>
                <div className="font-semibold">₱1,240.00</div>
              </div>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full w-4/5 bg-gradient-accent rounded-full" />
            </div>
          </div>

          <div className="absolute -right-4 bottom-12 bg-surface-elevated rounded-2xl shadow-elegant p-4 border border-border w-60 hidden sm:block">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                M
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold">Maya · Apt 3B</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Just paid this month's rent ✓
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: CreditCard,
      title: "Real-time payments",
      desc: "Track every transaction the moment it happens. No more checking bank apps or chasing receipts.",
      tone: "primary",
    },
    {
      icon: Receipt,
      title: "Automated billing",
      desc: "Rent, water, electricity — all calculated and dispatched automatically each month.",
      tone: "accent",
    },
    {
      icon: MessageSquare,
      title: "Built-in messaging",
      desc: "Talk to tenants without switching apps. Every conversation tied to the right unit.",
      tone: "primary",
    },
    {
      icon: ShieldCheck,
      title: "Transparent records",
      desc: "Both sides see the same numbers. Trust by design, disputes by exception.",
      tone: "accent",
    },
    {
      icon: Bell,
      title: "Smart reminders",
      desc: "Gentle nudges before bills are due. Less awkward conversations, fewer late payments.",
      tone: "primary",
    },
    {
      icon: TrendingUp,
      title: "Income insights",
      desc: "Visual reports on cash flow, occupancy and yearly trends across all your properties.",
      tone: "accent",
    },
  ];

  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-16">
          <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
            Why RENT-READY
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            From scattered chats to one organized hub.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Everything landladies and tenants need — payments, bills, house rules and conversation —
            in a single place built for clarity.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="group relative bg-card border border-border rounded-2xl p-6 hover:shadow-elegant hover:-translate-y-1 transition-smooth"
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${
                  f.tone === "primary"
                    ? "bg-primary/10 text-primary"
                    : "bg-accent/15 text-accent"
                }`}
              >
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  return (
    <section id="dashboard" className="py-24 px-6 bg-surface">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="text-sm font-semibold text-accent uppercase tracking-wider mb-3">
            One dashboard
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            See your whole property at a glance.
          </h2>
        </div>

        <div className="bg-surface-elevated rounded-3xl shadow-elegant border border-border overflow-hidden">
          {/* Mock app chrome */}
          <div className="flex items-center gap-1.5 px-5 py-3 border-b border-border bg-muted/30">
            <div className="w-3 h-3 rounded-full bg-destructive/60" />
            <div className="w-3 h-3 rounded-full bg-chart-5/70" />
            <div className="w-3 h-3 rounded-full bg-accent/70" />
            <div className="ml-4 text-xs text-muted-foreground">rent-ready.app/dashboard</div>
          </div>

          <div className="grid lg:grid-cols-12 gap-0">
            {/* Sidebar */}
            <aside className="lg:col-span-3 p-6 border-r border-border bg-muted/20">
              <div className="flex items-center gap-2 mb-8">
                <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-display font-bold text-sm">RENT-READY</span>
              </div>
              <nav className="space-y-1 text-sm">
                {[
                  { icon: TrendingUp, label: "Overview", active: true },
                  { icon: Building2, label: "Properties" },
                  { icon: CreditCard, label: "Payments" },
                  { icon: Receipt, label: "Bills" },
                  { icon: MessageSquare, label: "Messages" },
                ].map((i) => (
                  <div
                    key={i.label}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-smooth ${
                      i.active
                        ? "bg-primary text-primary-foreground shadow-soft"
                        : "text-muted-foreground hover:bg-surface-elevated"
                    }`}
                  >
                    <i.icon className="w-4 h-4" />
                    <span className="font-medium">{i.label}</span>
                  </div>
                ))}
              </nav>
            </aside>

            {/* Main */}
            <div className="lg:col-span-6 p-6 space-y-5">
              <div>
                <div className="text-xs text-muted-foreground">Good morning, Sarah</div>
                <h3 className="text-2xl font-bold mt-1">Property overview</h3>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Collected", value: "₱8,420", trend: "+12%", tone: "accent" },
                  { label: "Pending", value: "₱1,240", trend: "2 units", tone: "primary" },
                  { label: "Occupancy", value: "94%", trend: "15/16", tone: "accent" },
                ].map((s) => (
                  <div key={s.label} className="bg-card rounded-xl p-4 border border-border">
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                    <div className="text-xl font-bold mt-1">{s.value}</div>
                    <div
                      className={`text-xs mt-1 font-medium ${
                        s.tone === "accent" ? "text-accent" : "text-primary"
                      }`}
                    >
                      {s.trend}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-card rounded-xl p-5 border border-border">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-sm">Recent payments</h4>
                  <span className="text-xs text-primary font-medium">View all</span>
                </div>
                <div className="space-y-3">
                  {[
                    { name: "Maya Chen", unit: "Apt 3B", amount: "₱1,240", status: "Paid" },
                    { name: "Jonas Pérez", unit: "Apt 2A", amount: "₱980", status: "Paid" },
                    { name: "Aisha Khan", unit: "Apt 1C", amount: "₱1,100", status: "Pending" },
                  ].map((p) => (
                    <div key={p.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-accent flex items-center justify-center text-sm font-semibold text-accent-foreground">
                          {p.name[0]}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{p.name}</div>
                          <div className="text-xs text-muted-foreground">{p.unit}</div>
                        </div>
                      </div>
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
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chat panel */}
            <div className="lg:col-span-3 p-6 border-l border-border bg-muted/20 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-sm">Messages</h4>
                <MessageSquare className="w-4 h-4 text-muted-foreground" />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                    M
                  </div>
                  <div className="bg-surface-elevated rounded-2xl rounded-tl-sm p-3 text-xs border border-border">
                    Hi Sarah! Water heater in 3B is acting up — could you take a look?
                  </div>
                </div>
                <div className="flex gap-2 flex-row-reverse">
                  <div className="w-7 h-7 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                    S
                  </div>
                  <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm p-3 text-xs">
                    Sending a plumber tomorrow at 10am ✓
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                    M
                  </div>
                  <div className="bg-surface-elevated rounded-2xl rounded-tl-sm p-3 text-xs border border-border">
                    You're the best 🙌
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 bg-surface-elevated border border-border rounded-full pl-4 pr-1 py-1">
                <input
                  className="flex-1 bg-transparent text-xs outline-none py-1.5"
                  placeholder="Type a message..."
                  readOnly
                />
                <button className="w-7 h-7 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Add your properties",
      desc: "Set up units, tenants, rent and recurring utility rules in minutes.",
    },
    {
      n: "02",
      title: "Automate billing",
      desc: "RENT-READY generates and sends bills monthly — no spreadsheets needed.",
    },
    {
      n: "03",
      title: "Track and chat",
      desc: "Watch payments arrive in real time and resolve everything in-app.",
    },
  ];

  return (
    <section id="how" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
              How it works
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              From paperwork to peace of mind in three steps.
            </h2>
            <p className="mt-5 text-lg text-muted-foreground">
              Goodbye information silos. Hello a calm, transparent rental relationship that works
              for both sides.
            </p>
            <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary">
              <Zap className="w-4 h-4" /> Setup takes under 10 minutes
            </div>
          </div>

          <div className="space-y-4">
            {steps.map((s) => (
              <div
                key={s.n}
                className="group flex gap-5 p-6 rounded-2xl bg-card border border-border hover:border-primary/40 hover:shadow-soft transition-smooth"
              >
                <div className="text-3xl font-display font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent">
                  {s.n}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{s.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="px-6 py-20">
      <div className="max-w-6xl mx-auto relative overflow-hidden rounded-3xl bg-gradient-primary p-12 md:p-16 shadow-elegant">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-primary-glow/40 blur-3xl" />

        <div className="relative max-w-2xl">
          <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground tracking-tight">
            Transparent renting, made simple.
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/85">
            Join landladies and tenants who've replaced confusion with clarity.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-background text-foreground font-medium hover:opacity-95 transition-smooth shadow-soft">
              Start free <ArrowRight className="w-4 h-4" />
            </button>
            <button className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary-foreground/10 backdrop-blur border border-primary-foreground/20 text-primary-foreground font-medium hover:bg-primary-foreground/15 transition-smooth">
              Talk to sales
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-10 px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-primary flex items-center justify-center">
            <Building2 className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-sm">
            RENT<span className="text-primary">-READY</span>
          </span>
        </div>
        <div className="text-xs text-muted-foreground">
          © 2026 RENT-READY · Transparent renting made simple
        </div>
      </div>
    </footer>
  );
}
