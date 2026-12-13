"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  Sparkles,
  Camera,
  Share2,
  Radio,
  Store,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  X,
  ShoppingBag,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { getUmkmTheme } from "@/lib/umkm-themes";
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

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastSynced, setLastSynced] = useState("Baru saja");

  const [radarLoading, setRadarLoading] = useState(false);
  const [radar, setRadar] = useState<{
    momentLabel: string;
    promoTitle: string;
    strategyReason: string;
    shareText: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function fetchLive(initial = false) {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((dashData) => {
        if (dashData?.store) setData(dashData);
        const now = new Date();
        setLastSynced(now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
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

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  async function handleShareStore() {
    const slug = data?.store?.slug || "kedai-kopi-sadewo";
    const url = `${window.location.origin}/toko/${slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: data?.store?.name || "Toko Online SADEWO",
          text: `Belanja mudah di ${data?.store?.name || "toko kami"}! Pilih produk & langsung pesan di sini:`,
          url,
        });
        return;
      } catch {
        // fallback copy
      }
    }
    copyText("store-link", url);
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-44 rounded-3xl bg-slate-200/70" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const theme = getUmkmTheme(data?.store?.category);
  const storeSlug = data?.store?.slug || "kedai-kopi-sadewo";
  const lowStocks = (data?.stockAlerts || []).filter(
    (s) => s.stock_status === "KRITIS" || s.stock_status === "SEGERA_RESTOK"
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Adaptive Editorial Hero Banner — Automatically matches UMKM category! */}
      <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 text-white shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={theme.heroImage}
          alt={theme.label}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${theme.accentBg}`} />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${theme.accentBadge}`}>
                {theme.label}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Live {lastSynced}
              </span>
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              {getGreeting()}, {data?.store?.name || "Pemilik Toko"}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-200 max-w-xl">
              Semua urusan toko jadi simpel: foto nota belanja biar stok langsung update, bikin poster AI langsung jadi, atau bagikan link tokomu ke pembeli.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/toko/${storeSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition"
            >
              <Store className="h-4 w-4 text-emerald-300" />
              Lihat Toko Online
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3 TOMBOL AKSI UTAMA — SUPER SIMPEL UNTUK PELAKU UMKM */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setShowReceiptModal(true)}
          className="text-left group rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-md hover:shadow-lg transition"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <Camera className="h-6 w-6" />
            </div>
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold">
              PALING CEPAT
            </span>
          </div>
          <h2 className="mt-4 text-lg font-extrabold">Foto Nota Belanja</h2>
          <p className="mt-1 text-xs text-emerald-50 leading-relaxed">
            Habis belanja minyak, gula, atau stok di warung/agen? Foto notanya, stok langsung bertambah otomatis!
          </p>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-white group-hover:translate-x-1 transition">
            Buka Kamera Nota <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <Link
          href="/studio-iklan"
          className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-400 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-emerald-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">
              NANO BANANA AI
            </span>
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-slate-900">Buat Poster AI Jadi</h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            AI langsung melukis poster iklan utuh siap upload ke IG & Status WA — bisa pakai foto produk aslimu.
          </p>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 group-hover:translate-x-1 transition">
            Buka Studio Poster <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <button
          type="button"
          onClick={handleShareStore}
          className="text-left group rounded-3xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-400 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Share2 className="h-6 w-6" />
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700">
              {copiedKey === "store-link" ? "Link Disalin!" : "SIAP SEBAR"}
            </span>
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-slate-900">Bagikan Toko ke Pembeli</h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Kirim link tokomu ke grup WA & bio IG. Pembeli bisa langsung pesan, dapat struk digital, & stok terpotong otomatis.
          </p>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 group-hover:translate-x-1 transition">
            Bagikan Link Toko <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>
      </div>

      {/* Ringkasan Uang & Stok Simpel (4 Kartu Bersih) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Wallet className="h-4 w-4 text-emerald-600" /> Uang Masuk Hari Ini
          </p>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {formatRupiah(data?.kpi?.revenueToday || 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-emerald-600" /> Omzet 30 Hari
          </p>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {formatRupiah(data?.kpi?.revenue30d || 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <ShoppingBag className="h-4 w-4 text-indigo-600" /> Perkiraan Untung
          </p>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-emerald-700">
            {formatRupiah(data?.kpi?.profit30d || 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <AlertTriangle className={`h-4 w-4 ${lowStocks.length > 0 ? "text-amber-500" : "text-emerald-600"}`} />
            Stok Perlu Belanja
          </p>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {lowStocks.length} Barang
          </p>
        </div>
      </div>

      {/* 2 Kolom Bawah: Peringatan Stok & Radar Promo Anti-Sepi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Stok Menipis */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-base">Daftar Barang Perlu Restok</h3>
            <Link href="/stok-prediksi" className="text-xs font-bold text-emerald-700 hover:underline">
              Lihat Semua Stok
            </Link>
          </div>
          {lowStocks.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Semua stok tokomu masih aman! Kalau habis kulakan, tinggal klik tombol <strong>Foto Nota Belanja</strong> di atas.
            </p>
          ) : (
            <div className="space-y-2.5">
              {lowStocks.slice(0, 4).map((s) => (
                <div
                  key={s.product_id}
                  className="flex items-center justify-between rounded-2xl bg-amber-50/70 border border-amber-200/70 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{s.product_name}</p>
                    <p className="text-xs text-amber-900">
                      Sisa <strong>{s.stock_qty} {s.unit}</strong> • Saran beli +{s.recommended_restock_qty} {s.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReceiptModal(true)}
                    className="rounded-xl bg-white border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 shrink-0"
                  >
                    Foto Nota
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Radar Promo Anti-Sepi */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-extrabold text-amber-800">
              <Radio className="h-3.5 w-3.5" /> RADAR PROMO ANTI-SEPI
            </span>
            <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
              Toko Lagi Sepi? AI Racik Promo Siap Sebar ke WA
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              AI membaca jam sekarang, hari, dan produk tokomu untuk membuat kalimat promo paling pas buat status WhatsApp.
            </p>
          </div>

          {radar && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
              <div className="font-extrabold text-emerald-700">{radar.momentLabel} — {radar.promoTitle}</div>
              <p className="text-slate-700 whitespace-pre-line leading-relaxed">{radar.shareText}</p>
              <button
                type="button"
                onClick={() => copyText("radar", radar.shareText)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
              >
                {copiedKey === "radar" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "radar" ? "Tersalin!" : "Salin Teks Promo WA"}
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRadarPromo}
              disabled={radarLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-60"
            >
              {radarLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-emerald-400" />}
              {radar ? "Buat Ide Promo Lain" : "Cari Ide Promo Sekarang"}
            </button>
            <Link
              href="/whatsapp"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              Buka Promo WA
            </Link>
          </div>
        </div>
      </div>

      {/* Modal Foto Nota Belanja Langsung dari Beranda */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-2xl my-auto">
            <button
              type="button"
              onClick={() => setShowReceiptModal(false)}
              className="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-lg border border-slate-200 hover:bg-slate-100"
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
