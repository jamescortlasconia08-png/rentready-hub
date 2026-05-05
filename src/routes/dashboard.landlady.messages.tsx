import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { LandladySidebar } from "@/components/landlady-sidebar";
import { useMessages } from "@/hooks/use-messages";

export const Route = createFileRoute("/dashboard/landlady/messages")({
  head: () => ({ meta: [{ title: "Messages — RENT-READY" }] }),
  component: MessagesPage,
});

function MessagesPage() {
  const { messages, send } = useMessages();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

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
            <h1 className="text-base font-semibold">Messages with Maya</h1>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-hidden">
          <div className="bg-surface-elevated border border-border rounded-2xl shadow-soft flex flex-col h-full max-h-[calc(100vh-9rem)]">
            <div ref={scrollRef} className="flex-1 p-5 space-y-3 overflow-auto">
              {messages.map((m) =>
                m.from === "tenant" ? (
                  <div key={m.id} className="flex gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shrink-0">
                      M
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
                placeholder="Type a message…"
              />
              <button
                type="submit"
                className="w-10 h-10 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
