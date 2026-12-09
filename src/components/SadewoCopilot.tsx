"use client";

import { useState } from "react";
import { Bot, X, Send, Sparkles, Loader2 } from "lucide-react";

const QUICK_PROMPTS = [
  "Stok apa yang harus dibeli minggu ini?",
  "Siapa pelanggan lama yang perlu disapa?",
  "Cara naikkan omzet minggu ini?",
];

export default function SadewoCopilot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string; via?: string }[]>([
    {
      role: "ai",
      text: "Halo! Saya SADEWO AI, asisten bisnis 24 jam kamu. Tanya apa saja soal stok, omzet, atau ide promo toko kamu.",
    },
  ]);

  async function askCopilot(questionText: string) {
    const q = questionText.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.reply || data.error || "Maaf, coba tanya lagi ya.", via: data.poweredBy },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Koneksi terputus, coba lagi." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-emerald-900 px-4 py-3 text-xs font-bold text-white shadow-lg ring-2 ring-white transition hover:scale-105 md:bottom-6 md:right-6"
        >
          <Sparkles className="h-4 w-4 text-emerald-400" />
          Tanya AI
        </button>
      )}

      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl md:bottom-6 md:right-6">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold leading-none">SADEWO AI Co-Pilot</p>
                <p className="mt-0.5 text-[10px] text-emerald-300">Asisten Bisnis Pribadi 24 Jam</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="h-72 space-y-2.5 overflow-y-auto bg-slate-50 p-3.5">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 bg-white text-slate-800 shadow-2xs"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.via && <p className="mt-1 text-[10px] font-semibold text-emerald-600">{m.via}</p>}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-3 py-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => askCopilot(qp)}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askCopilot(input);
            }}
            className="flex gap-2 border-t border-slate-100 bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ketik pertanyaan kamu..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-emerald-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-3 text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
