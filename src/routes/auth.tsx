import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Building2, Home, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Log in or sign up — RENT-READY" },
      {
        name: "description",
        content: "Log in or create a RENT-READY account as a landlady or tenant.",
      },
      { property: "og:title", content: "Log in or sign up — RENT-READY" },
      {
        property: "og:description",
        content: "Access your RENT-READY account or create one as a landlady or tenant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Role = "landlady" | "tenant";
type Mode = "login" | "signup";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [role, setRole] = useState<Role>("landlady");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [identity, setIdentity] = useState({
    fullName: "",
    phone: "",
    idNumber: "",
    address: "",
    password: "",
  });

  const goToDashboard = (selectedRole: Role) => {
    localStorage.setItem("rr_role", selectedRole);
    navigate({ to: selectedRole === "landlady" ? "/dashboard/landlady" : "/dashboard/tenant" });
  };

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goToDashboard(role);
  };

  const handleSignup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const savedIdentity = JSON.stringify({
      fullName: identity.fullName.trim(),
      phone: `+63${identity.phone}`,
      role,
    });
    localStorage.setItem("rr_identity", savedIdentity);
    localStorage.setItem(`rr_identity_${role}`, savedIdentity);
    goToDashboard(role);
  };

  const setIdentityField = (field: keyof typeof identity, value: string) => {
    setIdentity((current) => ({ ...current, [field]: value }));
  };

  return (
    <main className="min-h-screen bg-background px-5 py-6 text-foreground sm:py-10">
      <div className="mx-auto w-full max-w-md">
        <header className="mb-8 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Building2 className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>RENT-READY</span>
          </div>
        </header>

        <section className="rounded-md border border-border bg-card p-6 sm:p-8">
          <div className="mb-7 grid grid-cols-2 border-b border-border" role="tablist" aria-label="Account access">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => setMode("login")}
              className={`border-b-2 px-3 pb-3 text-sm font-medium transition-colors ${mode === "login" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => setMode("signup")}
              className={`border-b-2 px-3 pb-3 text-sm font-medium transition-colors ${mode === "signup" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              Sign Up
            </button>
          </div>

          <h1 className="text-2xl font-semibold tracking-normal">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "login" ? "Log in to your rental dashboard." : "Enter your details to get started."}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2" aria-label="Choose account type">
            <Button
              type="button"
              variant={role === "landlady" ? "secondary" : "outline"}
              aria-pressed={role === "landlady"}
              onClick={() => setRole("landlady")}
              className="h-10"
            >
              <Home aria-hidden="true" />
              Landlady
            </Button>
            <Button
              type="button"
              variant={role === "tenant" ? "secondary" : "outline"}
              aria-pressed={role === "tenant"}
              onClick={() => setRole("tenant")}
              className="h-10"
            >
              <UserRound aria-hidden="true" />
              Tenant
            </Button>
          </div>

          {mode === "login" ? (
            <form className="mt-6 space-y-5" onSubmit={handleLogin}>
              <PhoneField
                id="login-phone"
                label="Mobile number"
                value={loginPhone}
                onChange={setLoginPhone}
              />
              <FormField id="login-password" label="Password">
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  required
                />
              </FormField>
              <Button type="submit" className="h-11 w-full">
                Log In
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                New to RENT-READY?{" "}
                <button type="button" onClick={() => setMode("signup")} className="font-medium text-primary hover:underline">
                  Sign up
                </button>
              </p>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={handleSignup}>
              <FormField id="signup-name" label="Full legal name">
                <Input
                  id="signup-name"
                  autoComplete="name"
                  placeholder="Your full name"
                  value={identity.fullName}
                  onChange={(event) => setIdentityField("fullName", event.target.value)}
                  minLength={3}
                  required
                />
              </FormField>
              <PhoneField
                id="signup-phone"
                label="Contact number"
                value={identity.phone}
                onChange={(value) => setIdentityField("phone", value)}
              />
              <FormField id="signup-id" label="Government ID number">
                <Input
                  id="signup-id"
                  autoComplete="off"
                  placeholder="Enter your ID number"
                  value={identity.idNumber}
                  onChange={(event) => setIdentityField("idNumber", event.target.value)}
                  minLength={4}
                  required
                />
              </FormField>
              <FormField id="signup-address" label="Address">
                <Input
                  id="signup-address"
                  autoComplete="street-address"
                  placeholder="Unit, street, city"
                  value={identity.address}
                  onChange={(event) => setIdentityField("address", event.target.value)}
                  minLength={6}
                  required
                />
              </FormField>
              <FormField id="signup-password" label="Password">
                <Input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={identity.password}
                  onChange={(event) => setIdentityField("password", event.target.value)}
                  minLength={8}
                  required
                />
              </FormField>
              <Button type="submit" className="h-11 w-full">
                Create Account
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Already registered?{" "}
                <button type="button" onClick={() => setMode("login")} className="font-medium text-primary hover:underline">
                  Log in
                </button>
              </p>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

function FormField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function PhoneField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <FormField id={id} label={label}>
      <div className="flex h-10 items-center rounded-md border border-input bg-background shadow-sm transition-colors focus-within:ring-1 focus-within:ring-ring">
        <span className="border-r border-border px-3 text-sm text-muted-foreground">+63</span>
        <Input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="9XX XXX XXXX"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 10))}
          pattern="9[0-9]{9}"
          title="Enter a 10-digit Philippine mobile number starting with 9."
          className="h-full border-0 bg-transparent shadow-none focus-visible:ring-0"
          required
        />
      </div>
    </FormField>
  );
}