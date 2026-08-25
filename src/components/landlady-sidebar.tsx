import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import {
  Building2,
  TrendingUp,
  CreditCard,
  Receipt,
  MessageSquare,
  LogOut,
} from "lucide-react";
import { useIdentityName } from "@/hooks/use-identity";


const items = [
  { icon: TrendingUp, label: "Overview", to: "/dashboard/landlady" },
  { icon: Building2, label: "Properties", to: "/dashboard/landlady/properties" },
  { icon: CreditCard, label: "Payments", to: "/dashboard/landlady/payments" },
  { icon: Receipt, label: "Bills", to: "/dashboard/landlady/bills" },
  { icon: MessageSquare, label: "Messages", to: "/dashboard/landlady/messages" },
] as const;

export function LandladySidebar() {
  const navigate = useNavigate();
  const { name, initial } = useIdentityName("landlady");
  const { pathname } = useLocation();

  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("rr_role");
    navigate({ to: "/" });
  };

  return (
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
        {items.map((i) => {
          const active =
            i.to === "/dashboard/landlady"
              ? pathname === i.to
              : pathname.startsWith(i.to);
          return (
            <Link
              key={i.label}
              to={i.to}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-smooth ${
                active
                  ? "bg-primary text-primary-foreground shadow-soft"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <i.icon className="w-4 h-4" />
              <span className="font-medium">{i.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border pt-4 space-y-2">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-gradient-accent flex items-center justify-center text-sm font-semibold">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{name}</div>
            <div className="text-xs text-muted-foreground">Landlady</div>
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
  );
}
