"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  Sparkles,
  Send,
  Loader2,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Gift,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface AuditResult {
  healthScore: number;
  summary: string;
  opportunities: string[];
  risks: string[];
  action30Days: string;
}

interface BundleItem {
  name: string;
  items: string;
  normalPrice: string;
  bundlePrice: string;
  estimatedProfit: string;
  promoCopy: string;
}

const SUGGESTED_QUESTIONS = [
  "Strategi paling cepat naikkan omzet minggu ini apa?",
  "Stok barang apa yang paling mendesak dibeli?",
  "Buatkan ide promo akhir pekan untuk toko saya",
  "Bagaimana cara menghadapi barang yang kurang laku?",
];

export default function AiCenterPage() {
  const [groqStatus, setGroqStatus] = useState<{ groqActive: boolean; model: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"chat" | "audit" | "bundling">("chat");

  // Chat state
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string; via?: string }[]>([
    {
      role: "ai",
      text: "Halo Bos! Saya SADEWO AI — manajer bisnis cerdas khusus toko kamu. Saya sudah membaca data produk, stok, dan omzet toko kamu. Mau diskusi strategi apa hari ini?",
    },
  ]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Audit state
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [auditEngine, setAuditEngine] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);

  // Bundling state
  const [bundles, setBundles] = useState<BundleItem[]>([]);
  const [bundleEngine, setBundleEngine] = useState("");
  const [bundleLoading, setBundleLoading] = useState(false);

  useEffect(() => {
    fetch("/api/ai-center")
      .then((r) => r.json())
      .then((d) => setGroqStatus(d))
      .catch(() => {});
  }, []);

  async function sendChat(qText: string) {
    const q = qText.trim();
    if (!q || chatLoading) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setChatLoading(true);
    try {
      const res = await fetch("/api/ai-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.reply || data.error || "Coba tanyakan lagi ya.", via: data.poweredBy },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  async function runAudit() {
    setAuditLoading(true);
    try {
      const res = await fetch("/api/ai-center", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "audit" }),
      });
      const data = await res.json();
      if (data.audit) {
        setAudit(data.audit);
        setAuditEngine(data.aiEngine || "");
      }
    } finally {
      setAuditLoading(false);
    }
  }

  async function runBundling() {
    setBundleLoading(true);
    try {
      const res = await fetch("/api/ai-center", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "bundling" }),
      });
      const data = await res.json();
      if (data.bundles) {
        setBundles(data.bundles);
        setBundleEngine(data.aiEngine || "");
      }
    } finally {
      setBundleLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Living Emerald Super-App Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 sm:p-6 text-white shadow-lg shadow-[#00B14F]/15 flex flex-col justify-between gap-3 sm:flex-row sm:items-center animate-fade-up">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#B8F135]/25 blur-2xl animate-float" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-[#B8F135]">
            <span className="h-2 w-2 rounded-full bg-[#B8F135] animate-pulse" />
            Asisten Bisnis AI 24 Jam
          </span>
          <h1 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">Konsultan &amp; Strategi AI</h1>
          <p className="text-xs text-white/85 sm:text-sm mt-1">
            Audit kesehatan toko, ide paket bundling laris, dan tanya jawab bisnis langsung pakai data tokomu.
          </p>
        </div>

        {groqStatus && (
          <div
            className={`inline-flex items-center gap-2 self-start rounded-2xl px-3.5 py-2 text-xs font-extrabold ${
              groqStatus.groqActive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-100 text-amber-900"
            }`}
          >
            {groqStatus.groqActive ? (
              <>
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Groq AI Aktif ({groqStatus.model})
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-amber-700" />
                GROQ_API_KEY belum dipasang di Vercel
              </>
            )}
          </div>
        )}
      </div>

      {/* 3 Tab Fitur AI */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("chat")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            activeTab === "chat" ? "bg-slate-900 text-white shadow-xs" : "text-slate-900/70"
          }`}
        >
          <Bot className="h-4 w-4" /> Chat AI
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("audit")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            activeTab === "audit" ? "bg-slate-900 text-white shadow-xs" : "text-slate-900/70"
          }`}
        >
          <TrendingUp className="h-4 w-4" /> Audit Bisnis
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("bundling")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            activeTab === "bundling" ? "bg-slate-900 text-white shadow-xs" : "text-slate-900/70"
          }`}
        >
          <Gift className="h-4 w-4" /> AI Bundling
        </button>
      </div>

      {/* TAB 1: FULL-SCREEN CHAT MANAJER AI */}
      {activeTab === "chat" && (
        <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
          <div className="h-[380px] space-y-3 overflow-y-auto bg-slate-50 p-4 sm:p-5">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                    m.role === "user"
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200/80 bg-white text-slate-900"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.via && <p className="mt-1.5 text-[10px] font-bold text-emerald-700">{m.via}</p>}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                <Loader2 className="h-4 w-4 animate-spin" /> SADEWO AI sedang menganalisis data toko kamu...
              </div>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto border-t bg-white px-4 py-2.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendChat(q)}
                className="shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-[#d5e4dc]"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChat(input);
            }}
            className="flex gap-2 border-t bg-white p-3.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya apa saja ke SADEWO AI soal toko kamu..."
              className="flex-1 rounded-xl border border-neutral-300 px-4 py-2.5 text-xs sm:text-sm outline-none focus:border-[#1B2420]"
            />
            <button
              type="submit"
              disabled={chatLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" /> Kirim
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: AI AUDIT KESEHATAN BISNIS */}
      {activeTab === "audit" && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-slate-900 p-6 text-white">
            <h2 className="text-lg font-extrabold">Audit Kesehatan Bisnis Otomatis</h2>
            <p className="mt-1 text-xs text-slate-200/80">
              AI membaca seluruh omzet, margin untung, dan pergerakan stok toko kamu untuk memberi skor & rencana naik omzet 30 hari.
            </p>
            <button
              type="button"
              onClick={runAudit}
              disabled={auditLoading}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {auditLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Mulai Audit Bisnis dengan AI
            </button>
          </div>

          {audit && (
            <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                <div>
                  <p className="text-xs font-bold uppercase text-emerald-700">Skor Kesehatan Toko</p>
                  <p className="text-4xl font-black text-slate-900">{audit.healthScore}/100</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {auditEngine}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-slate-900">{audit.summary}</p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Peluang Naik Omzet
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-900">
                    {audit.opportunities.map((o, i) => (
                      <li key={i}>• {o}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-slate-100 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-emerald-700">
                    <AlertTriangle className="h-4 w-4" /> Risiko yang Perlu Dijaga
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-900">
                    {audit.risks.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900 p-4 text-white">
                <p className="text-xs font-bold uppercase text-emerald-400">Fokus 30 Hari ke Depan</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{audit.action30Days}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AI PEMBUAT PAKET BUNDLING UNTUNG */}
      {activeTab === "bundling" && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-slate-900 p-6 text-white">
            <h2 className="text-lg font-extrabold">AI Perancang Paket Bundling Untung</h2>
            <p className="mt-1 text-xs text-slate-200/80">
              AI memasangkan produk laris dan stok menumpuk di toko kamu, menghitung harga paket yang tetap untung, plus kalimat promosinya.
            </p>
            <button
              type="button"
              onClick={runBundling}
              disabled={bundleLoading}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {bundleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
              Rancang Paket Bundling AI
            </button>
          </div>

          {bundles.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {bundles.map((b, i) => (
                <div key={i} className="rounded-3xl border border-slate-200/80 bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                      {bundleEngine}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-700">Untung {b.estimatedProfit}</span>
                  </div>
                  <h3 className="text-base font-extrabold">{b.name}</h3>
                  <p className="text-xs font-semibold text-neutral-600">Isi Paket: {b.items}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-black text-slate-900">{b.bundlePrice}</span>
                    <span className="text-xs line-through text-neutral-400">{b.normalPrice}</span>
                  </div>
                  <p className="rounded-xl bg-slate-50 p-3 text-xs italic text-slate-900">
                    &ldquo;{b.promoCopy}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
