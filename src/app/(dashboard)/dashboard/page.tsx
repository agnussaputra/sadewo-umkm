"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ScanLine,
  Image as ImageIcon,
  Store,
  ArrowUpRight,
  TrendingUp,
  Copy,
  Check,
  Loader2,
  X,
  MessageCircle,
  ShoppingBag,
  Bot,
  Settings,
  Sparkles,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { getUmkmTheme, getProductVisual } from "@/lib/umkm-themes";
import QuickReceiptScanner from "@/components/QuickReceiptScanner";

interface DashboardData {
  store: { name: string; slug?: string; category?: string; subscription_plan: string; ai_token_balance: number };
  kpi: {
    revenue30d: number;
    profit30d: number;
    txCount30d: number;
    revenueToday: number;
    customerCount: number;
  };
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

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastSynced, setLastSynced] = useState("Live");

  const [radarLoading, setRadarLoading] = useState(false);
  const [radar, setRadar] = useState<{
    momentLabel: string;
    promoTitle: string;
    shareText: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedStoreLink, setCopiedStoreLink] = useState(false);

  function fetchLive(initial = false) {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((dashData) => {
        if (dashData?.store) setData(dashData);
        const now = new Date();
        setLastSynced(now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }));
      })
      .finally(() => {
        if (initial) setLoading(false);
      });
  }

  useEffect(() => {
    fetchLive(true);
    const timer = setInterval(() => fetchLive(false), 15000);
    return () => clearInterval(timer);
  }, []);

  async function handleRadarPromo() {
    setRadarLoading(true);
    try {
      const res = await fetch("/api/ai-radar-promo", { method: "POST" });
      const d = await res.json();
      if (d.radar) setRadar(d.radar);
    } finally {
      setRadarLoading(false);
    }
  }

  function copyPromo(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-3xl mx-auto">
        <div className="h-44 rounded-2xl bg-[#E5E7EB]" />
        <div className="grid grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-white" />
          ))}
        </div>
        <div className="h-48 rounded-2xl bg-white" />
      </div>
    );
  }

  const theme = getUmkmTheme(data?.store?.category);
  const storeSlug = data?.store?.slug || "kedai-kopi-sadewo";
  const allAlerts = data?.stockAlerts || [];
  const lowStocks = allAlerts.filter(
    (s) => s.stock_status === "KRITIS" || s.stock_status === "SEGERA_RESTOK"
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-8">
      {/* Editorial Store Hero Banner */}
      <div className="relative h-44 sm:h-52 overflow-hidden rounded-2xl bg-[#111827] hairline">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={theme.heroImage}
          alt={theme.label}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>{data?.store?.category || theme.label}</span>
              <span className="text-white/50">·</span>
              <span>Sinkron {lastSynced}</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-white tracking-tight leading-none mt-1 truncate">
              {data?.store?.name || "Toko UMKM"}
            </h1>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/toko/${storeSlug}`;
                navigator.clipboard.writeText(url);
                setCopiedStoreLink(true);
                setTimeout(() => setCopiedStoreLink(false), 1800);
              }}
              title="Salin link Etalase untuk dibagikan ke WhatsApp"
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 px-2.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
            >
              {copiedStoreLink ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{copiedStoreLink ? "Disalin" : "Salin Link"}</span>
            </button>
            <Link
              href={`/toko/${storeSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 hover:bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] transition"
            >
              Etalase
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>


      {/* Panduan Mulai Cepat untuk Pemilik UMKM Baru */}
      {((data?.kpi?.txCount30d ?? 0) === 0 || (data?.kpi?.customerCount ?? 0) === 0) && (
        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#00B14F]">Mulai dalam 3 Menit</p>
              <h2 className="text-sm font-bold text-[#111827]">Langkah Cepat Siapkan Toko Kamu</h2>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#ECFDF3] text-[#00B14F]">
              Siap Jualan
            </span>
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => setShowReceiptModal(true)}
              className="text-left p-3 rounded-xl bg-[#F4F6F8] hover:bg-[#ECFDF3] border border-[#E5E7EB] transition cursor-pointer"
            >
              <p className="font-bold text-[#111827]">1. Foto Nota Belanja</p>
              <p className="text-[11px] text-[#4B5563] mt-0.5">Isi stok barang otomatis tanpa ketik manual.</p>
            </button>
            <Link
              href="/studio-iklan"
              className="block p-3 rounded-xl bg-[#F4F6F8] hover:bg-[#ECFDF3] border border-[#E5E7EB] transition"
            >
              <p className="font-bold text-[#111827]">2. Buat Poster Promo</p>
              <p className="text-[11px] text-[#4B5563] mt-0.5">Buat poster iklan 0% typo untuk Status WA &amp; IG.</p>
            </Link>
            <Link
              href="/whatsapp"
              className="block p-3 rounded-xl bg-[#F4F6F8] hover:bg-[#ECFDF3] border border-[#E5E7EB] transition"
            >
              <p className="font-bold text-[#111827]">3. Sapa Pelanggan WA</p>
              <p className="text-[11px] text-[#4B5563] mt-0.5">Bagikan link Etalase &amp; promo ke kontak pelanggan.</p>
            </Link>
          </div>
        </div>
      )}

      {/* Gojek-Style 8-Icon Super-App Menu Grid (Visual, Zero Wall-of-Text) */}
      <div className="rounded-3xl bg-white hairline p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:gap-4">
          <button
            type="button"
            onClick={() => setShowReceiptModal(true)}
            className="flex flex-col items-center gap-1.5 active:scale-95 transition cursor-pointer group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-[#00B14F] text-[#FEF08A] shadow-xs group-hover:scale-105 transition">
              <ScanLine className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Scan Nota</span>
          </button>

          <Link
            href="/studio-iklan"
            className="flex flex-col items-center gap-1.5 active:scale-95 transition group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 group-hover:scale-105 transition">
              <ImageIcon className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Poster AI</span>
          </Link>

          <Link
            href="/whatsapp"
            className="flex flex-col items-center gap-1.5 active:scale-95 transition group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 group-hover:scale-105 transition">
              <MessageCircle className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Kirim WA</span>
          </Link>

          <Link
            href="/stok-prediksi"
            className="flex flex-col items-center gap-1.5 active:scale-95 transition group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 group-hover:scale-105 transition">
              <ShoppingBag className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Stok &amp; Laku</span>
          </Link>

          <Link
            href={`/toko/${storeSlug}`}
            target="_blank"
            className="flex flex-col items-center gap-1.5 active:scale-95 transition group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 group-hover:scale-105 transition">
              <Store className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Etalase</span>
          </Link>

          <button
            type="button"
            onClick={handleRadarPromo}
            disabled={radarLoading}
            className="flex flex-col items-center gap-1.5 active:scale-95 transition disabled:opacity-60 cursor-pointer group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 group-hover:scale-105 transition">
              {radarLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Sparkles className="h-5 w-5" strokeWidth={2} />
              )}
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Ide Promo</span>
          </button>

          <Link
            href="/ai-center"
            className="flex flex-col items-center gap-1.5 active:scale-95 transition group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 group-hover:scale-105 transition">
              <Bot className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Asisten AI</span>
          </Link>

          <Link
            href="/pengaturan"
            className="flex flex-col items-center gap-1.5 active:scale-95 transition group"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#111827] group-hover:scale-105 transition">
              <Settings className="h-5 w-5" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">Atur Toko</span>
          </Link>
        </div>
      </div>

      {/* Contextual WA Promo Drawer */}
      {radar && (
        <div className="rounded-2xl bg-white hairline p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#111827]">
              {radar.momentLabel} — {radar.promoTitle}
            </p>
            <button
              type="button"
              onClick={() => setRadar(null)}
              className="text-xs text-[#6B7280] hover:text-[#111827]"
            >
              Tutup
            </button>
          </div>
          <p className="rounded-xl bg-[#F4F6F8] p-3 text-xs text-[#374151] whitespace-pre-line leading-relaxed">
            {radar.shareText}
          </p>
          <button
            type="button"
            onClick={() => copyPromo(radar.shareText)}
            className="w-full rounded-xl bg-[#111827] py-2.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5 hover:bg-[#1F2937] transition"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Tersalin untuk WhatsApp" : "Salin ke WhatsApp"}
          </button>
        </div>
      )}

      {/* Premium Mobile-First Financial Command Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#00883D] via-[#00B14F] to-[#10C965] text-white p-5 space-y-4 shadow-lg shadow-[#00B14F]/20">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FEF08A] animate-pulse" />
              <span>Penjualan Hari Ini</span>
            </div>
            <p className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-white tabular-nums">
              {formatRupiah(data?.kpi?.revenueToday || 0)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/12 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#FEF08A] tabular-nums shrink-0">
            <TrendingUp className="h-3 w-3" /> 30h: {formatRupiah(data?.kpi?.revenue30d || 0)}
          </span>
        </div>

        {/* Crisp Minimalist Area Sparkline SVG */}
        <div className="h-24 w-full">
          <svg viewBox="0 0 600 100" className="h-full w-full overflow-visible" preserveAspectRatio="none">
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 78 C 80 62, 140 72, 220 46 C 300 22, 360 52, 450 28 C 520 12, 560 16, 600 8 L 600 100 L 0 100 Z"
              fill="url(#revGrad)"
            />
            <path
              d="M0 78 C 80 62, 140 72, 220 46 C 300 22, 360 52, 450 28 C 520 12, 560 16, 600 8"
              fill="none"
              stroke="#FEF08A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-2.5 border-t border-white/12 pt-3.5">
          <div className="rounded-xl bg-white/8 px-2.5 py-2">
            <p className="text-[10px] text-white/70">Untung 30h</p>
            <p className="mt-0.5 text-xs sm:text-sm font-bold text-white tabular-nums truncate">
              {formatRupiah(data?.kpi?.profit30d || 0)}
            </p>
          </div>
          <div className="rounded-xl bg-white/8 px-2.5 py-2">
            <p className="text-[10px] text-white/70">Transaksi</p>
            <p className="mt-0.5 text-xs sm:text-sm font-bold text-white tabular-nums">
              {data?.kpi?.txCount30d || 0} order
            </p>
          </div>
          <div className="rounded-xl bg-white/8 px-2.5 py-2">
            <p className="text-[10px] text-white/70">Perlu Restok</p>
            <p className={`mt-0.5 text-xs sm:text-sm font-bold tabular-nums ${lowStocks.length > 0 ? "text-[#FEF08A]" : "text-emerald-300"}`}>
              {lowStocks.length} barang
            </p>
          </div>
        </div>
      </div>

      {/* Ledger-Style Inventory Card */}
      <div className="rounded-2xl bg-white hairline overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111827]">Persediaan Barang</h2>
          <button
            type="button"
            onClick={() => setShowReceiptModal(true)}
            className="text-xs font-semibold text-[#00B14F] hover:underline"
          >
            + Update dari Nota
          </button>
        </div>

        {allAlerts.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#6B7280]">
            Belum ada data stok. Ketuk <strong>Scan Nota</strong> untuk menambahkan barang secara otomatis.
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {allAlerts.slice(0, 6).map((s, idx) => {
              const isLow = s.stock_status === "KRITIS" || s.stock_status === "SEGERA_RESTOK";
              return (
                <div key={s.product_id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getProductVisual(s.product_name, data?.store?.category, idx)}
                      alt={s.product_name}
                      className="h-10 w-10 rounded-lg object-cover bg-[#F1F5F9] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#111827] truncate">{s.product_name}</p>
                      <p className="text-[11px] text-[#6B7280] tabular-nums mt-0.5">
                        Kebutuhan 7 hari: ~{s.forecast_next_7d} {s.unit}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-xs font-bold tabular-nums ${isLow ? "text-[#B45309]" : "text-[#111827]"}`}>
                      {s.stock_qty} {s.unit}
                    </p>
                    <p className={`text-[10px] ${isLow ? "text-[#B45309] font-semibold" : "text-[#6B7280]"}`}>
                      {isLow ? `Restok +${s.recommended_restock_qty}` : "Tersedia"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Scan Nota Langsung dari Beranda */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-2xl bg-[#F4F6F8] p-5 shadow-2xl my-auto">
            <button
              type="button"
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg bg-white hairline text-[#6B7280] hover:text-[#111827]"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>
            <QuickReceiptScanner
              receiptExample={theme.receiptExample}
              onSaved={() => fetchLive(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
