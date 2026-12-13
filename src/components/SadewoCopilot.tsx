"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Bot,
  Mic,
  Volume2,
  VolumeX,
  CheckCircle2,
  ArrowUpRight,
  MessageCircle,
} from "lucide-react";
import VoiceMicButton from "@/components/VoiceMicButton";

interface ActionResult {
  type: "record_sale" | "restock_product" | "create_poster" | "send_wa_promo" | "add_customer" | "navigate";
  title: string;
  summary: string;
  href?: string;
  ctaLabel?: string;
  waLinks?: { name: string; phone: string; waUrl: string }[];
}

interface ChatMessage {
  role: "user" | "ai";
  text: string;
  poweredBy?: string;
  actionResult?: ActionResult | null;
}

const QUICK_COMMANDS = [
  "Buatin poster promo produk terlaris",
  "Kirim promo WA ke pelanggan lama",
  "Stok apa yang harus dibeli minggu ini?",
  "Catat penjualan minyak goreng 2",
];

export default function SadewoCopilot() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: "Halo! Saya Asisten Aksi SADEWO. Tekan tombol Bicara atau ketik perintah — saya bisa langsung catat penjualan, tambah stok, siapkan poster promo, atau kirim pesan WhatsApp ke pelanggan kamu.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function speakIndonesian(text: string) {
    if (!voiceReplyEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "id-ID";
      utter.rate = 1.05;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  }

  async function sendQuestion(q?: string) {
    const text = (q ?? input).trim();
    if (!text || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      const data = await res.json();
      const replyText = data.reply || data.error || "Maaf, coba ucapkan perintah sekali lagi.";
      const actionResult: ActionResult | null = data.actionResult || null;

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: replyText,
          poweredBy: data.poweredBy,
          actionResult,
        },
      ]);

      speakIndonesian(replyText);

      // Jika perintahnya membuka halaman (navigate), langsung navigasi halus
      if (actionResult?.type === "navigate" && actionResult.href) {
        setTimeout(() => {
          router.push(actionResult.href!);
        }, 700);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Koneksi terganggu. Coba lagi sebentar ya." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating Editorial Voice & Action Trigger */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Buka Perintah Suara dan AI SADEWO"
          className="fixed bottom-[82px] md:bottom-6 right-3.5 md:right-6 z-40 flex h-12 w-12 sm:h-auto sm:w-auto items-center justify-center gap-2.5 bg-[#00B14F] hover:bg-[#009944] text-white sm:pl-3 sm:pr-4 sm:py-2.5 rounded-full shadow-lg border border-[#00883D]/50 transition-all active:scale-95 cursor-pointer"
        >
          <span className="relative w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
            <Mic className="w-4 h-4 text-[#FEF08A]" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#00B14F]" />
          </span>
          <span className="hidden sm:inline text-xs font-bold tracking-tight">Perintah AI</span>
        </button>
      )}

      {/* Actionable Voice & Chat Drawer */}
      {open && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:w-[410px] bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] flex flex-col overflow-hidden max-h-[82vh]">
          {/* Header */}
          <div className="bg-[#00B14F] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#ECFDF3]" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight tracking-tight">SADEWO Voice Agent</p>
                <p className="text-[11px] text-[#ECFDF3]/90">Bicara langsung • Eksekusi otomatis</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setVoiceReplyEnabled((v) => !v)}
                title={voiceReplyEnabled ? "Matikan suara balasan" : "Aktifkan suara balasan AI"}
                className="p-2 rounded-lg hover:bg-white/10 text-white/85 cursor-pointer"
              >
                {voiceReplyEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-white/85 cursor-pointer"
                aria-label="Tutup panel AI"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F4F6F8] min-h-[260px]">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#00B14F] text-white rounded-br-sm"
                      : "bg-white text-[#111827] border border-[#E5E7EB] rounded-bl-sm shadow-xs"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>

                  {/* Kartu Aksi Nyata yang Sudah Dieksekusi */}
                  {m.actionResult && (
                    <div className="mt-2.5 pt-2.5 border-t border-[#E5E7EB] space-y-2">
                      <div className="flex items-start gap-2 bg-[#ECFDF3] text-[#00B14F] rounded-xl p-2.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-bold text-[11px]">{m.actionResult.title}</p>
                          <p className="text-[11px] text-[#00883D] leading-snug mt-0.5">
                            {m.actionResult.summary}
                          </p>
                        </div>
                      </div>

                      {/* Tombol Direct WhatsApp ke Pelanggan Real */}
                      {m.actionResult.waLinks && m.actionResult.waLinks.length > 0 && (
                        <div className="space-y-1.5">
                          {m.actionResult.waLinks.map((w, wIdx) => (
                            <a
                              key={wIdx}
                              href={w.waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 w-full px-3 py-2 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#14532D] border border-[#25D366]/30 text-[11px] font-semibold transition-colors"
                            >
                              <span className="flex items-center gap-1.5 truncate">
                                <MessageCircle className="w-3.5 h-3.5 shrink-0 text-[#16A34A]" />
                                Kirim WA ke {w.name}
                              </span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      )}

                      {/* Tombol Aksi Navigasi / Generate Poster */}
                      {m.actionResult.href && (
                        <button
                          onClick={() => {
                            setOpen(false);
                            router.push(m.actionResult!.href!);
                          }}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#111827] hover:bg-[#2B2B29] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {m.actionResult.ctaLabel || "Buka Halaman"}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {m.poweredBy && (
                    <p className="text-[9px] text-[#6B7280] mt-1.5">{m.poweredBy}</p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#E5E7EB] rounded-2xl px-3.5 py-2.5 text-xs text-[#4B5563] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00B14F]" />
                  SADEWO sedang mengeksekusi perintah...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Contoh Perintah Cepat */}
          <div className="px-3 py-2 bg-white border-t border-[#E5E7EB] flex gap-1.5 overflow-x-auto">
            {QUICK_COMMANDS.map((q) => (
              <button
                key={q}
                onClick={() => sendQuestion(q)}
                disabled={loading}
                className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F4F6F8] hover:bg-[#ECFDF3] text-[#111827] hover:text-[#00B14F] border border-[#E5E7EB] transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input + Big Voice Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
            className="p-3 bg-white border-t border-[#E5E7EB] flex items-center gap-2"
          >
            <VoiceMicButton
              compact
              label="Bicara"
              onTranscript={(text) => setInput(text)}
              onAutoSubmit={(text) => sendQuestion(text)}
            />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Atau ketik perintah..."
              className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] text-xs text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#00B14F] focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-[#111827] hover:bg-[#2B2B29] text-white disabled:opacity-40 cursor-pointer shrink-0"
              aria-label="Kirim perintah"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
