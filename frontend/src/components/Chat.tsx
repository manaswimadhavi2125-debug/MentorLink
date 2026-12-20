"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

type Msg = { id: number; sender_id: number; content: string; created_at: string };

export default function Chat({ sessionId, meId }: { sessionId: number; meId: number }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  async function load() {
    try {
      setMsgs(await api<Msg[]>(`/sessions/${sessionId}/messages`, {}, true));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load chat");
    }
  }

  useEffect(() => {
    if (!open) return;
    void load();
    const t = setInterval(() => void load(), 3000);
    return () => clearInterval(t);
  }, [open, sessionId]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length]);

  async function send() {
    if (!text.trim()) return;
    try {
      await api(`/sessions/${sessionId}/messages`, { method: "POST", body: JSON.stringify({ content: text }) }, true);
      setText("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send");
    }
  }

  return (
    <div className="mt-3">
      <button onClick={() => setOpen(!open)} className="rounded-lg border border-indigo-300 px-4 py-2 text-sm font-semibold text-indigo-700">
        {open ? "Hide chat" : "Open chat"}
      </button>
      {open && (
        <div className="mt-3 rounded-xl border bg-white p-3">
          <div className="h-48 space-y-2 overflow-y-auto">
            {msgs.map(m => (
              <div key={m.id} className={m.sender_id === meId ? "text-right" : "text-left"}>
                <span className={"inline-block rounded-lg px-3 py-1 text-sm " + (m.sender_id === meId ? "bg-indigo-600 text-white" : "bg-slate-100")}>
                  {m.content}
                </span>
                <div className="text-[10px] text-slate-400">{new Date(m.created_at).toLocaleTimeString()}</div>
              </div>
            ))}
            <div ref={bottom} />
          </div>
          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          <div className="mt-2 flex gap-2">
            <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && void send()}
              className="flex-1 rounded-lg border px-3 py-2 text-sm" placeholder="Type a message" />
            <button onClick={() => void send()} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Send</button>
          </div>
        </div>
      )}
    </div>
  );
}