"use client";

import { useState } from "react";
import { Sparkles, Loader2, Bot, ArrowRight } from "lucide-react";

export default function PublicAiDemo() {
  const [businessType, setBusinessType] = useState("Warung Makan / Kuliner");
  const [product, setProduct] = useState("Ayam Geprek Sambal Matah");
  const [loading, setLoading] = useState(false);
  const [engine, setEngine] = useState("");
  const [resData, setResData] = useState<{
    promoIdea: string;
    whatsappCaption: string;
    stockTip: string;
    bestTime: string;
  } | null>(null);

  async function handleTryAi(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/public-ai-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessType, product }),
      });
      const data = await res.json();
      if (data.result) {
        setResData(data.result);
        setEngine(data.aiEngine || "");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="coba-ai" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <Bot className="h-3.5 w-3.5" /> Live AI Sandbox • Gratis Tanpa Login
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Coba Otak AI SADEWO untuk Usaha Kamu Sekarang
            </h2>
          </div>
          {engine && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {engine}
            </span>
          )}
        </div>

        <form onSubmit={handleTryAi} className="mt-6 grid gap-3 sm:grid-cols-12">
          <input
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            placeholder="Jenis UMKM (mis: Toko Baju, Kedai Kopi, Laundry)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white sm:col-span-4"
          />
          <input
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder="Produk andalan kamu"
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white sm:col-span-4"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60 sm:col-span-4"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate Strategi AI
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {resData && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Ide Promo Instan</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">{resData.promoIdea}</p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Pesan Siap Kirim WA</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">{resData.whatsappCaption}</p>
            </div>
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Saran Stok & Jam Tayang</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">{resData.stockTip}</p>
              <p className="mt-2.5 text-xs font-bold text-emerald-700">Jam Terbaik: {resData.bestTime}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
