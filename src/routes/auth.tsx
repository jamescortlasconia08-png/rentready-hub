import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Building2,
  ArrowLeft,
  Mail,
  Lock,
  User,
  Home,
  Phone,
  IdCard,
  MapPin,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Verify identity & sign in — RENT-READY" },
      {
        name: "description",
        content:
          "Confirm your identity details, then sign in or create your RENT-READY landlady or tenant account.",
      },
      { property: "og:title", content: "Verify identity & sign in — RENT-READY" },
      {
        property: "og:description",
        content:
          "Identity verification is required before accessing RENT-READY dashboards.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Identity = {
  fullName: string;
  phone: string;
  idNumber: string;
  address: string;
};

const emptyIdentity: Identity = { fullName: "", phone: "", idNumber: "", address: "" };

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<"landlady" | "tenant">("landlady");
  const [step, setStep] = useState<1 | 2>(1);
  const [identity, setIdentity] = useState<Identity>(emptyIdentity);
  const [errors, setErrors] = useState<Partial<Record<keyof Identity, string>>>({});

  const set = (k: keyof Identity) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setIdentity((p) => ({ ...p, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof Identity, string>> = {};
    if (identity.fullName.trim().length < 3) next.fullName = "Enter your full legal name.";
    if (!/^[0-9+\-\s()]{7,20}$/.test(identity.phone.trim()))
      next.phone = "Enter a valid contact number.";
    if (identity.idNumber.trim().length < 4)
      next.idNumber = "Enter a valid government ID number.";
    if (identity.address.trim().length < 6) next.address = "Enter your complete address.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const continueToCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Hard gate: identity must be complete & valid before any sign-in.
    if (!validate()) {
      setStep(1);
      return;
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("rr_role", role);
      const payload = JSON.stringify({ ...identity, role });
      localStorage.setItem("rr_identity", payload);
      localStorage.setItem(`rr_identity_${role}`, payload);
    }

    navigate({ to: role === "landlady" ? "/dashboard/landlady" : "/dashboard/tenant" });
  };

  const fieldClass = (k: keyof Identity) =>
    `w-full pl-10 pr-4 py-2.5 rounded-lg bg-background border text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-smooth ${
      errors[k] ? "border-destructive" : "border-border focus:border-primary"
    }`;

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

          {/* Steps */}
          <div className="flex items-center gap-2 mb-5 text-xs font-medium">
            <span
              className={`px-2.5 py-1 rounded-full ${
                step === 1
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              1. Identity
            </span>
            <div className="h-px flex-1 bg-border" />
            <span
              className={`px-2.5 py-1 rounded-full ${
                step === 2
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              2. {mode === "signin" ? "Sign in" : "Sign up"}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            {step === 1
              ? "Verify your identity"
              : mode === "signin"
                ? "Welcome back"
                : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            {step === 1
              ? "Identity details are required for every landlady and tenant before you can log in or sign up."
              : "Enter your credentials to continue."}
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

          {step === 1 ? (
            <form className="mt-5 space-y-4" onSubmit={continueToCredentials} noValidate>
              <Field
                label="Full legal name"
                icon={<User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />}
                error={errors.fullName}
              >
                <input
                  value={identity.fullName}
                  onChange={set("fullName")}
                  placeholder="Juan Dela Cruz"
                  className={fieldClass("fullName")}
                />
              </Field>

              <Field
                label="Contact number"
                icon={<Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />}
                error={errors.phone}
              >
                <input
                  value={identity.phone}
                  onChange={set("phone")}
                  placeholder="+63 917 000 0000"
                  className={fieldClass("phone")}
                />
              </Field>

              <Field
                label="Government ID number"
                icon={<IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />}
                error={errors.idNumber}
              >
                <input
                  value={identity.idNumber}
                  onChange={set("idNumber")}
                  placeholder="e.g. PhilSys / Passport no."
                  className={fieldClass("idNumber")}
                />
              </Field>

              <Field
                label={role === "landlady" ? "Business / home address" : "Current address"}
                icon={<MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />}
                error={errors.address}
              >
                <input
                  value={identity.address}
                  onChange={set("address")}
                  placeholder="Unit, street, city"
                  className={fieldClass("address")}
                />
              </Field>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-gradient-primary text-primary-foreground font-medium shadow-elegant hover:shadow-glow transition-smooth"
              >
                Continue →
              </button>
              <p className="text-center text-xs text-muted-foreground">
                You cannot sign in or sign up until all identity fields are complete.
              </p>
            </form>
          ) : (
            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              <div className="flex items-start gap-2 rounded-lg bg-muted px-3 py-2.5 text-xs">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{identity.fullName}</div>
                  <div className="text-muted-foreground truncate">
                    {identity.phone} · ID {identity.idNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-primary font-medium hover:underline"
                >
                  Edit
                </button>
              </div>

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
          )}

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
          Demo mode — identity verification is enforced before access.
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-foreground">{label}</label>
      <div className="relative">
        {icon}
        {children}
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
