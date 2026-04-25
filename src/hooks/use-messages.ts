import { useEffect, useState, useCallback } from "react";

export type ChatMessage = {
  id: string;
  from: "tenant" | "landlady";
  text: string;
  ts: number;
};

const STORAGE_KEY = "rr_messages";
const EVENT_NAME = "rr_messages_updated";

const seed: ChatMessage[] = [
  {
    id: "s1",
    from: "landlady",
    text: "Hi Maya — your April rent has been received, thank you!",
    ts: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: "s2",
    from: "tenant",
    text: "Thanks! Quick question — water heater in the kitchen is making a noise.",
    ts: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: "s3",
    from: "landlady",
    text: "Sending a plumber tomorrow at 10am ✓",
    ts: Date.now() - 1000 * 60 * 60,
  },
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

export function useMessages() {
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

  const send = useCallback((from: ChatMessage["from"], text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const next = [
      ...read(),
      { id: crypto.randomUUID(), from, text: trimmed, ts: Date.now() },
    ];
    write(next);
    setMessages(next);
  }, []);

  return { messages, send };
}
