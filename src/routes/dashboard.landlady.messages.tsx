import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Send, Phone, Mail, Building2, Search } from "lucide-react";
import { LandladySidebar } from "@/components/landlady-sidebar";
import { useMessages } from "@/hooks/use-messages";
import { tenants } from "@/lib/tenants";

type Search = { tenant?: string };

export const Route = createFileRoute("/dashboard/landlady/messages")({
  head: () => ({ meta: [{ title: "Messages — RENT-READY" }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    tenant: typeof s.tenant === "string" ? s.tenant : undefined,
  }),
  component: MessagesPage,
});

function MessagesPage() {
  const { tenant: initialTenant } = Route.useSearch();
  const [activeId, setActiveId] = useState<string>(initialTenant ?? tenants[0].id);
  const [query, setQuery] = useState("");
  const { messages, allMessages, send } = useMessages(activeId);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const active = tenants.find((t) => t.id === activeId)!;

  const filtered = useMemo(
    () =>
      tenants.filter(
        (t) =>
          t.name.toLowerCase().includes(query.toLowerCase()) ||
          t.unit.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  const lastFor = (id: string) => {
    const list = allMessages.filter((m) => m.tenantId === id);
    return list[list.length - 1];
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    send("landlady", draft);
    setDraft("");
  };

  return (
    <div className="min-h-screen bg-surface flex">
      <LandladySidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-surface-elevated px-6 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Inbox</div>
            <h1 className="text-base font-semibold">Messages</h1>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-4 h-full max-h-[calc(100vh-9rem)]">
            {/* Tenant list */}
            <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft flex flex-col overflow-hidden">
              <div className="p-3 border-b border-border">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted">
                  <Search className="w-4 h-4 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search tenants…"
                    className="bg-transparent outline-none text-sm flex-1"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-auto divide-y divide-border">
                {filtered.map((t) => {
                  const last = lastFor(t.id);
                  const isActive = t.id === activeId;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveId(t.id)}
                      className={`w-full text-left p-3 flex items-center gap-3 transition-smooth ${
                        isActive ? "bg-primary/10" : "hover:bg-muted"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-primary text-primary-foreground text-sm flex items-center justify-center font-semibold shrink-0">
                        {t.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{t.name}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {last?.text ?? `${t.property} · ${t.unit}`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat + tenant info */}
            <div className="grid grid-rows-[auto_1fr] gap-4 min-h-0">
              {/* Tenant info card */}
              <div className="bg-surface-elevated border border-border rounded-2xl p-4 flex flex-wrap items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-accent flex items-center justify-center font-semibold">
                  {active.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold">{active.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Building2 className="w-3 h-3" /> {active.property} · Unit {active.unit}
                  </div>
                </div>
                <div className="flex flex-col text-xs text-muted-foreground gap-1">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3" /> {active.contact}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3 h-3" /> {active.email}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Rent</div>
                  <div className="font-semibold">{active.amount}</div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      active.status === "Paid"
                        ? "bg-accent/15 text-accent"
                        : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {active.status}
                  </span>
                </div>
              </div>

              {/* Conversation */}
              <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft flex flex-col min-h-0">
                <div ref={scrollRef} className="flex-1 p-5 space-y-3 overflow-auto">
                  {messages.length === 0 && (
                    <div className="text-center text-sm text-muted-foreground py-12">
                      No messages yet with {active.name}. Say hello 👋
                    </div>
                  )}
                  {messages.map((m) =>
                    m.from === "tenant" ? (
                      <div key={m.id} className="flex gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                          {active.name[0]}
                        </div>
                        <div className="bg-muted rounded-2xl rounded-tl-sm p-3 text-sm max-w-[75%]">
                          {m.text}
                        </div>
                      </div>
                    ) : (
                      <div key={m.id} className="flex gap-2 flex-row-reverse">
                        <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                          S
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
                    placeholder={`Message ${active.name}…`}
                  />
                  <button
                    type="submit"
                    className="w-10 h-10 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
