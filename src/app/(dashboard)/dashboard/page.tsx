"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Wallet,
  ShoppingBag,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Bot,
  PlusCircle,
  MessageCircle,
  Package,
  Zap,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface DashboardData {
  store: { name: string; category?: string; subscription_plan: string; ai_token_balance: number };
  kpi: {
    revenue30d: number;
    profit30d: number;
    txCount30d: number;
    revenueToday: number;
    customerCount: number;
  };
  channels: { channel: string; totalRevenue: number; txCount: number }[];
  topProducts: { name: string; qty: number; sales: number }[];
  stockAlerts: {
    product_id: string;
    product_name: string;
    stock_qty: number;
    unit: string;
    forecast_next_7d: number;
    recommended_restock_qty: number;
    stock_status: string;
  }[];
}

interface AiTip {
  title: string;
  detail: string;
  actionLabel: string;
  actionHref: string;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [tips, setTips] = useState<AiTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoResult, setAutoResult] = useState<{
    result: {
      executiveBrief: string;
      todayAdHeadline: string;
      todayAdCaption: string;
      restockOrderText: string;
      waPromoMessage: string;
    };
    targetCustomer: { name: string; whatsapp_number: string } | null;
    aiEngine: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleDailyAutopilot() {
    setAutoRunning(true);
    try {
      const res = await fetch("/api/ai-autopilot-daily", { method: "POST" });
      const d = await res.json();
      if (d.result) setAutoResult(d);
    } finally {
      setAutoRunning(false);
    }
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard").then((r) => r.json()),
      fetch("/api/ai-copilot").then((r) => r.json()),
    ])
      .then(([dashData, tipData]) => {
        setData(dashData);
        setTips(tipData.tips || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 rounded-3xl bg-slate-100" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const criticalCount =
    data?.stockAlerts?.filter((s) => s.stock_status === "KRITIS" || s.stock_status === "SEGERA_RESTOK").length || 0;
  const maxChannelRev = Math.max(...(data?.channels?.map((c) => c.totalRevenue) || [1]), 1);
  const maxProductSales = Math.max(...(data?.topProducts?.map((p) => p.sales) || [1]), 1);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header & Tombol Aksi Cepat Mobile-Friendly */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {getGreeting()} • Dasbor Pemilik Toko
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {data?.store?.name || "Toko UMKM"}
          </h1>
          <p className="mt-0.5 text-xs text-slate-900/70 sm:text-sm">
            Pantau uang masuk, barang paling laris, dan 3 langkah pintar dari AI hari ini.
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Link
            href="/stok-prediksi"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 border border-slate-200/80 hover:bg-slate-100"
          >
            <PlusCircle className="h-4 w-4 text-emerald-700" />
            Catat Jualan
          </Link>
          <Link
            href="/whatsapp"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 border border-slate-200/80 hover:bg-slate-100"
          >
            <MessageCircle className="h-4 w-4 text-emerald-700" />
            Promo WA
          </Link>
          <Link
            href="/studio-iklan"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-slate-800"
          >
            <Sparkles className="h-4 w-4 text-emerald-400" />
            Iklan AI 7 Hari
          </Link>
        </div>
      </div>

      {/* PANEL UTAMA: 1-KLIK AI AUTOPILOT URUS TOKO HARI INI */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-5 text-white shadow-lg sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
              <Zap className="h-3.5 w-3.5" /> SADEWO AI AUTOPILOT • ZERO REPOT
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold sm:text-2xl">
              Biarkan AI Mengurus Semua Tugas Toko Hari Ini
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-slate-300 sm:text-sm">
              Cukup 1 klik — AI langsung menganalisis omzet, menyiapkan iklan siap posting, menyusun pesan belanja restok ke supplier, dan menulis promo WA pelanggan.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDailyAutopilot}
            disabled={autoRunning}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:bg-emerald-400 disabled:opacity-60 sm:text-sm"
          >
            {autoRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {autoRunning ? "AI Sedang Bekerja..." : "Jalankan AI Autopilot Sekarang"}
          </button>
        </div>

        {autoResult && (
          <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs leading-relaxed text-emerald-100 sm:text-sm">
                <strong>Ringkasan AI:</strong> {autoResult.result.executiveBrief}
              </p>
              <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold text-emerald-300">
                {autoResult.aiEngine}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-emerald-400">1. Iklan Hari Ini Siap Post</p>
                  <p className="mt-1.5 text-xs font-bold text-white">{autoResult.result.todayAdHeadline}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{autoResult.result.todayAdCaption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText("ad", autoResult.result.todayAdCaption)}
                  className="mt-3 inline-flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2 text-xs font-bold text-white hover:bg-white/20"
                >
                  {copiedKey === "ad" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "ad" ? "Tersalin!" : "Salin Caption"}
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-amber-300">2. Pesan Belanja Restok</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{autoResult.result.restockOrderText}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText("restock", autoResult.result.restockOrderText)}
                  className="mt-3 inline-flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2 text-xs font-bold text-white hover:bg-white/20"
                >
                  {copiedKey === "restock" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "restock" ? "Tersalin!" : "Salin Order Supplier"}
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-sky-300">3. Promo WA Pelanggan</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{autoResult.result.waPromoMessage}</p>
                </div>
                {autoResult.targetCustomer ? (
                  <a
                    href={`https://wa.me/${autoResult.targetCustomer.whatsapp_number}?text=${encodeURIComponent(autoResult.result.waPromoMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    Kirim WA ke {autoResult.targetCustomer.name}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => copyText("wa", autoResult.result.waPromoMessage)}
                    className="mt-3 inline-flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2 text-xs font-bold text-white hover:bg-white/20"
                  >
                    {copiedKey === "wa" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === "wa" ? "Tersalin!" : "Salin Pesan WA"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PANEL UTAMA AI-FIRST: 3 Rekomendasi Harian Otomatis */}
      {tips.length > 0 && (
        <div className="rounded-3xl bg-slate-900 p-5 text-[#F6F4EF] shadow-md sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 sm:text-sm">
                3 Aksi Pintar SADEWO AI Hari Ini
              </h2>
            </div>
            <span className="hidden rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-slate-200 sm:inline-block">
              Analisis Otomatis
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {tips.map((tip, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
              >
                <div>
                  <p className="text-sm font-extrabold text-white">{tip.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200/80">{tip.detail}</p>
                </div>
                <Link
                  href={tip.actionHref || "/dashboard"}
                  className="mt-3.5 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-400 hover:underline"
                >
                  {tip.actionLabel || "Kerjakan Sekarang"} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4 KPI Cards (2 kolom rapi di HP, 4 kolom di Desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-500">
            <span>Uang Masuk (30 Hr)</span>
            <Wallet className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-lg font-extrabold sm:text-2xl">{formatRupiah(data?.kpi?.revenue30d || 0)}</p>
          <p className="mt-1 text-[11px] text-neutral-500">Hari ini: {formatRupiah(data?.kpi?.revenueToday || 0)}</p>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700">
            <span>Untung Bersih</span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900 sm:text-2xl">
            {formatRupiah(data?.kpi?.profit30d || 0)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700">Otomatis dari jual − modal</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-500">
            <span>Nota & Pembeli</span>
            <ShoppingBag className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-lg font-extrabold sm:text-2xl">{data?.kpi?.txCount30d || 0} Nota</p>
          <p className="mt-1 text-[11px] text-neutral-500">{data?.kpi?.customerCount || 0} kontak WA tersimpan</p>
        </div>

        <div className="rounded-2xl bg-slate-100 p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700">
            <span>Perlu Restok</span>
            <AlertTriangle className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-lg font-extrabold sm:text-2xl">{criticalCount} Barang</p>
          <p className="mt-1 text-[11px] text-slate-900/70">Segera cek minggu ini</p>
        </div>
      </div>

      {/* Grid Analitik Visual */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Stok Harus Diperhatikan */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <Package className="h-4 w-4 text-emerald-700" /> Status Stok & Prediksi 7 Hari
            </h2>
            <Link href="/stok-prediksi" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
              Kelola <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data?.stockAlerts?.length ? (
              data.stockAlerts.map((item) => (
                <div key={item.product_id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{item.product_name}</p>
                    <p className="text-xs text-neutral-600">
                      Sisa <strong>{item.stock_qty} {item.unit}</strong> • Butuh 7 hr: {item.forecast_next_7d}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                      item.stock_status === "KRITIS"
                        ? "bg-red-100 text-red-700"
                        : item.stock_status === "SEGERA_RESTOK"
                        ? "bg-amber-100 text-amber-800"
                        : item.stock_status === "KURANG_LAKU"
                        ? "bg-neutral-200 text-neutral-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {item.stock_status === "KRITIS"
                      ? `Beli +${Math.max(item.recommended_restock_qty, 5)}`
                      : item.stock_status.replace("_", " ")}
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-2xl bg-slate-50 p-5 text-center text-xs text-neutral-500">
                Belum ada produk. Tambahkan produk pertama kamu di menu <strong>Stok & Prediksi</strong>.
              </div>
            )}
          </div>
        </div>

        {/* Grafik Batang Visual: Barang Terlaris & Saluran */}
        <div className="space-y-5">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <h2 className="text-base font-extrabold">Barang Paling Laris (30 Hari)</h2>
            <div className="mt-4 space-y-3.5">
              {data?.topProducts?.length ? (
                data.topProducts.map((p, idx) => {
                  const pct = Math.max(12, Math.round((p.sales / maxProductSales) * 100));
                  return (
                    <div key={p.name}>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-bold">
                          {idx + 1}. {p.name}
                        </span>
                        <span className="font-semibold text-neutral-600">
                          {p.qty}x • {formatRupiah(p.sales)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-neutral-500">Belum ada penjualan tercatat.</p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <h2 className="text-base font-extrabold">Perbandingan Saluran (Kasir & Online)</h2>
            <div className="mt-4 space-y-3">
              {data?.channels?.length ? (
                data.channels.map((ch) => {
                  const pct = Math.max(12, Math.round((ch.totalRevenue / maxChannelRev) * 100));
                  return (
                    <div key={ch.channel}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold uppercase text-emerald-700">{ch.channel}</span>
                        <span className="font-bold">
                          {formatRupiah(ch.totalRevenue)} ({ch.txCount} nota)
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-50">
                        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-neutral-500">Belum ada data saluran.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
