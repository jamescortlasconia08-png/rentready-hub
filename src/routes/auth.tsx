import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, ArrowLeft, Mail, Lock, User, Home } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — RENT-READY" },
      { name: "description", content: "Sign in or create your RENT-READY account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<"landlady" | "tenant">("landlady");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock auth — store role and route to the right dashboard
    if (typeof window !== "undefined") {
      localStorage.setItem("rr_role", role);
    }
    navigate({ to: role === "landlady" ? "/dashboard/landlady" : "/dashboard/tenant" });
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center px-6 py-12 relative">
      <div className="absolute inset-0 opacity-40 pointer-events-none overflow-hidden">
        <div className="absolute top-20 -left-20 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-smooth mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>

        <div className="bg-surface-elevated rounded-3xl shadow-elegant border border-border p-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
              <Building2 className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              RENT<span className="text-primary">-READY</span>
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            {mode === "signin"
              ? "Sign in to manage your rentals."
              : "Start streamlining your rentals in minutes."}
          </p>

          {/* Role selector */}
          <div className="mt-6 grid grid-cols-2 gap-2 p-1 rounded-xl bg-muted">
            <button
              type="button"
              onClick={() => setRole("landlady")}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-smooth ${
                role === "landlady"
                  ? "bg-surface-elevated shadow-soft text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <Home className="w-4 h-4" /> Landlady
            </button>
            <button
              type="button"
              onClick={() => setRole("tenant")}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-smooth ${
                role === "tenant"
                  ? "bg-surface-elevated shadow-soft text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <User className="w-4 h-4" /> Tenant
            </button>
          </div>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  required
                  defaultValue="demo@rent-ready.app"
                  placeholder="you@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-background border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-smooth"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  required
                  defaultValue="demo1234"
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-background border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-smooth"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-gradient-primary text-primary-foreground font-medium shadow-elegant hover:shadow-glow transition-smooth"
            >
              {mode === "signin" ? "Sign in" : "Create account"} →
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>
                Don't have an account?{" "}
                <button
                  onClick={() => setMode("signup")}
                  className="text-primary font-medium hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => setMode("signin")}
                  className="text-primary font-medium hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Demo mode — sign in with any details to preview the dashboards.
        </p>
      </div>
    </div>
  );
}
