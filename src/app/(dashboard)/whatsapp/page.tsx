"use client";

import { useEffect, useState } from "react";
import {
  MessageCircle,
  Send,
  UserPlus,
  Bot,
  ExternalLink,
  Loader2,
  Sparkles,
  Camera,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import VoiceMicButton from "@/components/VoiceMicButton";

interface CustomerRow {
  id: string;
  name: string;
  whatsapp_number: string;
  segment: string;
  total_orders: number;
  total_spent: string;
}

interface ClosingReply {
  style: string;
  text: string;
}

const SAMPLE_BUYER_CHATS = [
  "Kak, produk terlaris masih ready? Harganya berapa?",
  "Bisa kurang gak kak harganya? Ongkirnya lumayan mahal nih",
  "Stok masih aman buat pesan 3 pcs hari ini?",
];

export default function WhatsAppPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [filterSeg, setFilterSeg] = useState("semua");
  const [promoMsg, setPromoMsg] = useState(
    "Halo Kak {nama}! Spesial hari ini di toko kami ada promo menarik untuk produk favorit kamu. Yuk pesan lewat WA sebelum kehabisan!"
  );
  const [draftLoading, setDraftLoading] = useState(false);
  const [newCust, setNewCust] = useState({ name: "", whatsapp_number: "", segment: "baru" });

  // AI Penyelamat Chat WA (Closing Assistant + Vision Screenshot Reader)
  const [closingInput, setClosingInput] = useState("Kak harganya bisa kurang dikit nggak? Soalnya sekalian bayar ongkir nih");
  const [closingLoading, setClosingLoading] = useState(false);
  const [closingIntent, setClosingIntent] = useState("");
  const [closingEngine, setClosingEngine] = useState("");
  const [closingReplies, setClosingReplies] = useState<ClosingReply[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [closingErr, setClosingErr] = useState("");

  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{ from: "buyer" | "bot"; text: string; via?: string }[]>([]);
  const [simLoading, setSimLoading] = useState(false);

  async function loadData() {
    const res = await fetch("/api/whatsapp");
    const data = await res.json();
    setCustomers(data.customers || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function runClosingAssistant(payload: { buyerMessage?: string; screenshotDataUrl?: string }) {
    setClosingErr("");
    setClosingLoading(true);
    try {
      const res = await fetch("/api/whatsapp/closing-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) setClosingErr(data.error || "Gagal meracik balasan AI");
      else {
        if (data.extractedMessage) setClosingInput(data.extractedMessage);
        setClosingIntent(data.detectedIntent || "");
        setClosingReplies(data.replies || []);
        setClosingEngine(data.aiEngine || "Groq AI");
      }
    } finally {
      setClosingLoading(false);
    }
  }

  function handleScreenshotUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      runClosingAssistant({ screenshotDataUrl: String(reader.result) });
    };
    reader.readAsDataURL(file);
  }

  async function handleAiDraft() {
    setDraftLoading(true);
    try {
      const res = await fetch("/api/whatsapp/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ segment: filterSeg }),
      });
      const data = await res.json();
      if (data.message) setPromoMsg(data.message);
    } finally {
      setDraftLoading(false);
    }
  }

  async function handleAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCust),
    });
    setNewCust({ name: "", whatsapp_number: "", segment: "baru" });
    loadData();
  }

  async function sendBuyerMessage(msgText: string) {
    const msg = msgText.trim();
    if (!msg || simLoading) return;
    setChatHistory((prev) => [...prev, { from: "buyer", text: msg }]);
    setChatInput("");
    setSimLoading(true);
    try {
      const res = await fetch("/api/whatsapp/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      setChatHistory((prev) => [
        ...prev,
        { from: "bot", text: data.reply || data.error || "Gagal membalas", via: data.poweredBy },
      ]);
    } finally {
      setSimLoading(false);
    }
  }

  const filtered = filterSeg === "semua" ? customers : customers.filter((c) => c.segment === filterSeg);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" /> Pilar 03 • AI Closing Assistant & Bot WA 24 Jam
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          CRM Pelanggan, Penyelamat Chat WA & Bot 24 Jam
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Upload screenshot chat pembeli atau ketik keberatannya — AI membaca stok asli toko dan membuatkan 3 balasan jitu agar pembeli langsung closing.
        </p>
      </div>

      {/* PANEL UNGGULAN BARU: AI PENYELAMAT CHAT WA (CLOSING ASSISTANT + VISION SCREENSHOT) */}
      <div className="rounded-3xl border-2 border-emerald-500/30 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" /> AI PENYELAMAT CHAT WA • BACA SCREENSHOT & STOK ASLI
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900">
              Pembeli Nawar atau Mau Kabur? Biar AI Buatkan 3 Balasan Closing
            </h2>
          </div>
          {closingEngine && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{closingEngine}</span>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={closingInput}
            onChange={(e) => setClosingInput(e.target.value)}
            placeholder="Tempel chat pembeli di sini (atau upload screenshot chat WA)..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs outline-none focus:border-emerald-500 focus:bg-white sm:text-sm"
          />
          <VoiceMicButton onTranscript={(t) => setClosingInput(t)} label="Suara" />
          <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-extrabold text-slate-800 hover:border-emerald-500 hover:bg-emerald-50">
            <Camera className="h-3.5 w-3.5 text-emerald-600" /> Scan Screenshot
            <input type="file" accept="image/*" onChange={handleScreenshotUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => runClosingAssistant({ buyerMessage: closingInput })}
            disabled={closingLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60 sm:text-sm"
          >
            {closingLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Buatkan 3 Balasan
          </button>
        </div>

        {closingErr && <p className="mt-2 text-xs font-bold text-rose-600">{closingErr}</p>}

        {closingReplies.length > 0 && (
          <div className="mt-4 space-y-3">
            {closingIntent && (
              <p className="rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700">
                🎯 Analisis AI: <span className="font-extrabold text-slate-900">{closingIntent}</span>
              </p>
            )}
            <div className="grid gap-3 md:grid-cols-3">
              {closingReplies.map((r, idx) => (
                <div key={idx} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div>
                    <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                      {r.style}
                    </span>
                    <p className="mt-2 text-xs leading-relaxed text-slate-800">{r.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(r.text);
                      setCopiedIdx(idx);
                      setTimeout(() => setCopiedIdx(null), 1800);
                    }}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                  >
                    {copiedIdx === idx ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedIdx === idx ? "Balasan Tersalin!" : "Salin Balasan WA"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Kiri: Segmen Pelanggan & AI Generator Pesan */}
        <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <MessageCircle className="h-4 w-4 text-emerald-700" /> Promo WA per Segmen
            </h2>
            <select
              value={filterSeg}
              onChange={(e) => setFilterSeg(e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold"
            >
              <option value="semua">Semua Pembeli ({customers.length})</option>
              <option value="baru">Pembeli Baru</option>
              <option value="langganan">Langganan</option>
              <option value="tidak_aktif">Lama Tidak Belanja</option>
              <option value="vip">VIP</option>
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-600">Teks Pesan Promo (gunakan {"{nama}"})</label>
              <button
                type="button"
                onClick={handleAiDraft}
                disabled={draftLoading}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 hover:bg-emerald-100"
              >
                {draftLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Buatkan Pesan AI
              </button>
            </div>
            <textarea
              rows={3}
              value={promoMsg}
              onChange={(e) => setPromoMsg(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 p-3 text-xs leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            {filtered.map((c) => {
              const personalText = promoMsg.replace("{nama}", c.name);
              const waLink = `https://wa.me/${c.whatsapp_number}?text=${encodeURIComponent(personalText)}`;
              return (
                <div key={c.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {c.name}{" "}
                      <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] uppercase text-emerald-700">
                        {c.segment}
                      </span>
                    </p>
                    <p className="text-xs text-neutral-500">
                      {c.whatsapp_number} • {c.total_orders}x ({formatRupiah(c.total_spent)})
                    </p>
                  </div>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-slate-900"
                  >
                    Kirim <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAddCustomer} className="grid gap-2 border-t pt-4 sm:grid-cols-4">
            <input
              required
              value={newCust.name}
              onChange={(e) => setNewCust({ ...newCust, name: e.target.value })}
              placeholder="Nama"
              className="rounded-xl border border-neutral-300 px-2.5 py-2 text-xs"
            />
            <input
              required
              value={newCust.whatsapp_number}
              onChange={(e) => setNewCust({ ...newCust, whatsapp_number: e.target.value })}
              placeholder="0812xxx"
              className="rounded-xl border border-neutral-300 px-2.5 py-2 text-xs"
            />
            <select
              value={newCust.segment}
              onChange={(e) => setNewCust({ ...newCust, segment: e.target.value })}
              className="rounded-xl border border-neutral-300 bg-white px-2 py-2 text-xs"
            >
              <option value="baru">Baru</option>
              <option value="langganan">Langganan</option>
              <option value="tidak_aktif">Tidak Aktif</option>
              <option value="vip">VIP</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white"
            >
              <UserPlus className="h-3.5 w-3.5" /> Tambah
            </button>
          </form>
        </div>

        {/* Kanan: Simulator Layar WhatsApp Asli */}
        <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
          <div className="flex items-center justify-between bg-[#075E54] px-5 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold leading-none">Bot WhatsApp SADEWO</p>
                <p className="mt-1 text-[11px] text-emerald-200">Online 24 Jam • Baca Stok Asli</p>
              </div>
            </div>
          </div>

          <div className="h-72 flex-1 space-y-3 overflow-y-auto bg-[#ECE5DD] p-4">
            {chatHistory.length === 0 && (
              <div className="mx-auto mt-10 max-w-xs rounded-2xl bg-white/90 p-4 text-center text-xs text-neutral-600 shadow-xs">
                Klik salah satu contoh pertanyaan di bawah atau ketik sendiri seperti pembeli di WhatsApp.
              </div>
            )}
            {chatHistory.map((m, i) => (
              <div key={i} className={`flex ${m.from === "buyer" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    m.from === "buyer" ? "bg-[#DCF8C6] text-slate-900" : "bg-white text-slate-900"
                  }`}
                >
                  <p>{m.text}</p>
                  {m.via && <p className="mt-1 text-[10px] font-bold text-[#075E54]">{m.via}</p>}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t bg-white px-4 py-2.5">
            {SAMPLE_BUYER_CHATS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => sendBuyerMessage(sample)}
                className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {sample}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendBuyerMessage(chatInput);
            }}
            className="flex gap-2 border-t bg-white p-3"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ketik pesan seperti calon pembeli..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={simLoading}
              className="inline-flex items-center gap-1 rounded-xl bg-[#075E54] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-60"
            >
              {simLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Kirim
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
