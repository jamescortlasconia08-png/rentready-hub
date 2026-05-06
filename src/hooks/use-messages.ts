import { useEffect, useState, useCallback } from "react";

export type ChatMessage = {
  id: string;
  tenantId: string;
  from: "tenant" | "landlady";
  text: string;
  ts: number;
};

const STORAGE_KEY = "rr_messages_v2";
const EVENT_NAME = "rr_messages_updated";

const seed: ChatMessage[] = [
  { id: "s1", tenantId: "maya", from: "landlady", text: "Hi Maya — your April rent has been received, thank you!", ts: Date.now() - 1000 * 60 * 60 * 3 },
  { id: "s2", tenantId: "maya", from: "tenant", text: "Thanks! Quick question — water heater in the kitchen is making a noise.", ts: Date.now() - 1000 * 60 * 60 * 2 },
  { id: "s3", tenantId: "maya", from: "landlady", text: "Sending a plumber tomorrow at 10am ✓", ts: Date.now() - 1000 * 60 * 60 },
  { id: "s4", tenantId: "jonas", from: "tenant", text: "Hi Sarah, can I drop the rent off Friday?", ts: Date.now() - 1000 * 60 * 50 },
  { id: "s5", tenantId: "aisha", from: "tenant", text: "Reminder: my lease renewal is next month.", ts: Date.now() - 1000 * 60 * 30 },
];

function read(): ChatMessage[] {
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as ChatMessage[];
  } catch {
    return seed;
  }
}

function write(messages: ChatMessage[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
}

export function useMessages(tenantId?: string) {
  const [messages, setMessages] = useState<ChatMessage[]>(seed);

  useEffect(() => {
    setMessages(read());
    const sync = () => setMessages(read());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const send = useCallback(
    (from: ChatMessage["from"], text: string, forTenant?: string) => {
      const trimmed = text.trim();
      const tid = forTenant ?? tenantId;
      if (!trimmed || !tid) return;
      const next = [
        ...read(),
        { id: crypto.randomUUID(), tenantId: tid, from, text: trimmed, ts: Date.now() },
      ];
      write(next);
      setMessages(next);
    },
    [tenantId],
  );

  const filtered = tenantId ? messages.filter((m) => m.tenantId === tenantId) : messages;
  return { messages: filtered, allMessages: messages, send };
}
