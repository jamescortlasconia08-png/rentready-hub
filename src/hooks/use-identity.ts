import { useEffect, useState } from "react";

export type Role = "landlady" | "tenant";

const DEFAULTS: Record<Role, string> = {
  landlady: "Sarah Owens",
  tenant: "Maya Chen",
};

export function identityKey(role: Role) {
  return `rr_identity_${role}`;
}

/** Reads the verified identity name saved at sign-in for the given role. */
export function useIdentityName(role: Role) {
  const [name, setName] = useState(DEFAULTS[role]);

  useEffect(() => {
    const read = () => {
      try {
        const raw =
          localStorage.getItem(identityKey(role)) ??
          (JSON.parse(localStorage.getItem("rr_identity") ?? "null")?.role === role
            ? localStorage.getItem("rr_identity")
            : null);
        const parsed = raw ? JSON.parse(raw) : null;
        const full = typeof parsed?.fullName === "string" ? parsed.fullName.trim() : "";
        setName(full.length >= 2 ? full : DEFAULTS[role]);
      } catch {
        setName(DEFAULTS[role]);
      }
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [role]);

  return { name, initial: name.charAt(0).toUpperCase() };
}
