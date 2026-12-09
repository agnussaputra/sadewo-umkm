"use client";

import { useState } from "react";
import { Bot, X, Send, Sparkles, Loader2 } from "lucide-react";

const QUICK_PROMPTS = [
  "Stok apa yang harus saya beli minggu ini?",
  "Siapa pelanggan yang lama tidak belanja?",
  "Bagaimana omzet & untung toko saya bulan ini?",
];

export default function SadewoCopilot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string; via?: string }[]>([
    {
      role: "ai",
      text: "Halo Bos! Saya SADEWO AI, manajer bisnis pribadi kamu. Tanya apa saja soal stok, omzet, atau promo toko kamu.",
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
      setMessages((prev) => [...prev, { role: "ai", text: "Koneksi ke server terputus, coba lagi." }]);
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
          className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#1E2723] px-4 py-3 text-xs font-extrabold text-white shadow-lg hover:bg-[#2D4036] md:bottom-6 md:right-6"
        >
          <Sparkles className="h-4 w-4 text-[#D8A47F]" />
          Tanya SADEWO AI
        </button>
      )}

      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-[#1E2723]/15 bg-white shadow-2xl md:bottom-6 md:right-6">
          <div className="flex items-center justify-between bg-[#1E2723] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#D8A47F]" />
              <div>
                <p className="text-sm font-extrabold leading-none">SADEWO AI Co-Pilot</p>
                <p className="mt-0.5 text-[10px] text-[#E5EDE9]/75">Manajer Bisnis Pribadi 24 Jam</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1 hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="h-72 space-y-2.5 overflow-y-auto bg-[#F6F4EF] p-3.5">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#A85534] text-white"
                      : "border border-[#1E2723]/10 bg-white text-[#1E2723]"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.via && <p className="mt-1 text-[10px] font-semibold text-[#2D4036]">{m.via}</p>}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t bg-white px-3 py-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => askCopilot(qp)}
                className="rounded-full bg-[#E5EDE9] px-2.5 py-1 text-[10px] font-bold text-[#2D4036] hover:bg-[#d5e3dc]"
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
            className="flex gap-2 border-t bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya soal omzet, stok, atau promo..."
              className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-xs outline-none focus:border-[#1E2723]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-xl bg-[#1E2723] px-3 text-white hover:bg-[#2D4036] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
