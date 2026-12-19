"use client";
import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Msg { role: "user" | "assistant"; content: string }

const SUGGESTIONS = [
  "Which urgent tickets are still open?",
  "Summarise the billing problems this week",
  "Draft a reply for the oldest open ticket",
];

export function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "end" }); }, [messages]);
  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const history: Msg[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setError(null);
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history }), signal: ctrl.signal });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "The assistant couldn't answer. Try again.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, content: x.content + chunk } : x)));
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setMessages((m) => m.slice(0, -1)); // drop the empty assistant bubble
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex h-[70vh] flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-4" role="log" aria-live="polite" aria-label="Conversation">
        {messages.length === 0 && (
          <div>
            <p className="text-sm text-ink-soft">Try one of these:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <Button key={s} variant="secondary" size="sm" onClick={() => send(s)}>{s}</Button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("max-w-[85%] whitespace-pre-wrap rounded-panel px-3 py-2 text-sm", m.role === "user" ? "ml-auto bg-brand text-white" : "bg-paper")}>
            <span className="sr-only">{m.role === "user" ? "You: " : "Assistant: "}</span>
            {m.content || (busy ? "Thinking…" : "")}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      {error && <p role="alert" className="border-t border-line px-4 py-2 text-sm text-danger">{error}</p>}
      <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <Input id="chat-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your tickets" maxLength={2000} autoComplete="off" />
        <Button type="submit" disabled={busy || !input.trim()}><Send size={16} aria-hidden /> Send</Button>
      </form>
    </Card>
  );
}
