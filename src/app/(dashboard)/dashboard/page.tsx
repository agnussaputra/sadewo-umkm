"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ScanLine,
  Image as ImageIcon,
  Store,
  Copy,
  Check,
  Loader2,
  X,
  MessageCircle,
  ShoppingBag,
  Bot,
  Settings,
  Sparkles,
  Search,
  Star,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronRight,
  PlusCircle,
  Wallet,
  TrendingUp,
  Zap,
  Tag,
  Megaphone,
  ClipboardList,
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

const SEARCH_HINTS = [
  "Cari stok produk kamu...",
  "Scan nota belanja otomatis...",
  "Buat poster promo 3 detik...",
  "Kirim WA promo ke pelanggan...",
];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastSynced, setLastSynced] = useState("Live");

  // Living UI states (Gojek-style interactive polish)
  const [searchQuery, setSearchQuery] = useState("");
  const [hintIdx, setHintIdx] = useState(0);
  const [heroSlide, setHeroSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [hideBalance, setHideBalance] = useState(false);
  const [showProfitDetail, setShowProfitDetail] = useState(false);
  const [displayRevenue, setDisplayRevenue] = useState(0);

  const [radarLoading, setRadarLoading] = useState(false);
  const [radar, setRadar] = useState<{
    momentLabel: string;
    promoTitle: string;
    shareText: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedStoreLink, setCopiedStoreLink] = useState(false);
  const [announcement, setAnnouncement] = useState<{ id: string; title: string; message: string } | null>(null);
  const [dismissedAnn, setDismissedAnn] = useState(false);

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
    fetch("/api/announcements")
      .then((r) => r.json())
      .then((d) => {
        if (d?.announcement) setAnnouncement(d.announcement);
      })
      .catch(() => {});
    const timer = setInterval(() => fetchLive(false), 15000);
    return () => clearInterval(timer);
  }, []);

  // Rotate search placeholder smoothly every 3.2s like Gojek search bar
  useEffect(() => {
    const hintTimer = setInterval(() => {
      setHintIdx((prev) => (prev + 1) % SEARCH_HINTS.length);
    }, 3200);
    return () => clearInterval(hintTimer);
  }, []);

  // Auto-slide informative hero banner every 4.5s
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % 4);
    }, 4500);
    return () => clearInterval(slideTimer);
  }, []);

  // Smooth count-up animation for today's revenue
  useEffect(() => {
    const target = data?.kpi?.revenueToday ?? 0;
    if (target <= 0) {
      setDisplayRevenue(0);
      return;
    }
    let frame = 0;
    const totalFrames = 24;
    const step = () => {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setDisplayRevenue(Math.round(target * progress));
      if (frame < totalFrames) {
        requestAnimationFrame(step);
      }
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [data?.kpi?.revenueToday]);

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
        <div className="h-48 rounded-3xl bg-[#E5E7EB]" />
        <div className="grid grid-cols-3 gap-3 -mt-10 px-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-white shadow-sm" />
          ))}
        </div>
        <div className="h-20 rounded-2xl bg-white" />
        <div className="h-24 rounded-2xl bg-white" />
      </div>
    );
  }

  const theme = getUmkmTheme(data?.store?.category);
  const storeSlug = data?.store?.slug || "kedai-kopi-sadewo";
  const allAlerts = data?.stockAlerts || [];
  const lowStocks = allAlerts.filter(
    (s) => s.stock_status === "KRITIS" || s.stock_status === "SEGERA_RESTOK"
  );
  const filteredAlerts = searchQuery.trim()
    ? allAlerts.filter((s) =>
        s.product_name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : allAlerts;

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-8">
      {/* ================================================================
          1. GOJEK-STYLE LIVING TOP EMERALD HERO (Search + Gold Pill + Promo)
      ================================================================ */}
      <section className="relative -mx-3.5 -mt-4 overflow-hidden rounded-b-[32px] bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] px-4 pt-4 pb-16 text-white shadow-lg shadow-[#00B14F]/15 md:mx-0 md:mt-0 md:rounded-3xl md:px-6 md:pt-5">
        {/* Animated Soft Glow Orbs */}
        <div className="pointer-events-none absolute -top-12 -right-10 h-44 w-44 rounded-full bg-[#B8F135]/25 blur-3xl animate-float" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-28 w-28 rounded-full bg-white/15 blur-2xl" />

        {/* Top Row: Search Pill + Gold Kuota Pill */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="relative flex flex-1 items-center rounded-full bg-white px-3.5 py-2.5 text-[#111827] shadow-md shadow-black/10">
            <Search className="h-4 w-4 shrink-0 text-[#6B7280]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={SEARCH_HINTS[hintIdx]}
              className="ml-2 w-full bg-transparent text-xs sm:text-sm font-medium text-[#111827] placeholder:text-[#6B7280] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="ml-1 rounded-full p-0.5 text-[#6B7280] hover:text-[#111827]"
                aria-label="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Link
            href="/langganan"
            className="shimmer-btn inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-b from-[#FDE047] to-[#F59E0B] px-3 py-2 text-[#111827] shadow-md shadow-black/15 ring-2 ring-white/80 active:scale-95 transition-transform"
          >
            <Star className="h-4 w-4 fill-[#111827] text-[#111827]" />
            <div className="text-left leading-none">
              <p className="text-[10px] font-extrabold">{data?.store?.ai_token_balance ?? 0} Kuota</p>
              <p className="text-[9px] font-bold opacity-80">Top up</p>
            </div>
          </Link>
        </div>

        {/* Gojek-Style Auto-Sliding & Swipeable Informative Banner Carousel */}
        <div
          className="relative z-10 mt-3.5 overflow-hidden rounded-2xl bg-black/16 border border-white/15 backdrop-blur-xs"
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 35) setHeroSlide((prev) => (prev + 1) % 4);
            else if (diff < -35) setHeroSlide((prev) => (prev + 3) % 4);
            setTouchStartX(null);
          }}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${heroSlide * 100}%)` }}
          >
            {/* Slide 1: Foto Kategori Toko + Ide Promo AI */}
            <div className="w-full shrink-0 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-0.5 text-[10.5px] font-bold text-white/95 max-w-full">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8F135] animate-pulse" />
                  <span className="truncate">{data?.store?.name || "Toko UMKM"} • Live {lastSynced}</span>
                </div>
                <p className="text-xs sm:text-sm font-extrabold leading-snug text-white">
                  Naikkan penjualan hari ini dengan ide promo siap kirim!
                </p>
                <button
                  type="button"
                  onClick={handleRadarPromo}
                  disabled={radarLoading}
                  className="shimmer-btn inline-flex items-center gap-1 rounded-full bg-[#B8F135] px-3 py-1 text-[11px] font-extrabold text-[#052E16] shadow-sm active:scale-95 transition cursor-pointer disabled:opacity-70"
                >
                  {radarLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                  <span>{radarLoading ? "Meracik..." : "Cek Ide Promo"}</span>
                  <ChevronRight className="h-3 w-3" strokeWidth={2.5} />
                </button>
              </div>
              <div className="relative h-20 w-24 sm:h-22 sm:w-28 shrink-0 overflow-hidden rounded-xl border-2 border-white/40 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={theme.heroImage} alt={data?.store?.name || "Toko"} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <span className="absolute bottom-1 right-1 rounded-md bg-[#00B14F] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                  AI Live
                </span>
              </div>
            </div>

            {/* Slide 2: Tips Scan Nota Belanja Otomatis */}
            <div className="w-full shrink-0 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-bold text-[#FEF08A]">
                  ⚡ Hemat Waktu 10x
                </span>
                <p className="text-xs sm:text-sm font-extrabold leading-snug text-white">
                  Foto nota belanja kulakan, stok &amp; modal langsung tercatat!
                </p>
                <button
                  type="button"
                  onClick={() => setShowReceiptModal(true)}
                  className="shimmer-btn inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#00883D] shadow-sm active:scale-95 transition cursor-pointer"
                >
                  <ScanLine className="h-3 w-3" />
                  <span>Coba Scan Nota</span>
                  <ChevronRight className="h-3 w-3" strokeWidth={2.5} />
                </button>
              </div>
              <div className="animate-float flex h-20 w-20 sm:h-22 sm:w-22 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#B8F135] to-[#00C853] text-[#052E16] shadow-lg border-2 border-white/40">
                <ScanLine className="h-8 w-8" strokeWidth={2.3} />
                <span className="mt-0.5 text-[9px] font-extrabold">5 DETIK</span>
              </div>
            </div>

            {/* Slide 3: Tips Poster Promosi WA & IG */}
            <div className="w-full shrink-0 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-bold text-[#FEF08A]">
                  🎨 Poster Siap Upload
                </span>
                <p className="text-xs sm:text-sm font-extrabold leading-snug text-white">
                  Bikin poster iklan keren buat Status WA &amp; IG tanpa ribet desain.
                </p>
                <Link
                  href="/studio-iklan"
                  className="shimmer-btn inline-flex items-center gap-1 rounded-full bg-[#FDE047] px-3 py-1 text-[11px] font-extrabold text-[#111827] shadow-sm active:scale-95 transition"
                >
                  <ImageIcon className="h-3 w-3" />
                  <span>Buat Poster AI</span>
                  <ChevronRight className="h-3 w-3" strokeWidth={2.5} />
                </Link>
              </div>
              <div className="animate-float-delayed flex h-20 w-20 sm:h-22 sm:w-22 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#FDE047] to-[#F97316] text-white shadow-lg border-2 border-white/40">
                <ImageIcon className="h-8 w-8" strokeWidth={2.3} />
                <span className="mt-0.5 text-[9px] font-extrabold">0% TYPO</span>
              </div>
            </div>

            {/* Slide 4: Tips Bot WhatsApp Nomor Sendiri */}
            <div className="w-full shrink-0 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-bold text-[#B8F135]">
                  🤖 Bot WA 24 Jam
                </span>
                <p className="text-xs sm:text-sm font-extrabold leading-snug text-white">
                  Sambungkan WA tokomu sendiri, AI bantu balas chat pembeli otomatis.
                </p>
                <Link
                  href="/pengaturan"
                  className="shimmer-btn inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#00883D] shadow-sm active:scale-95 transition"
                >
                  <MessageCircle className="h-3 w-3" />
                  <span>Atur Bot WA</span>
                  <ChevronRight className="h-3 w-3" strokeWidth={2.5} />
                </Link>
              </div>
              <div className="animate-float flex h-20 w-20 sm:h-22 sm:w-22 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#34D399] to-[#059669] text-white shadow-lg border-2 border-white/40">
                <MessageCircle className="h-8 w-8" strokeWidth={2.3} />
                <span className="mt-0.5 text-[9px] font-extrabold">AUTO CRM</span>
              </div>
            </div>
          </div>

          {/* Interactive Slide Indicator Dots */}
          <div className="flex items-center justify-center gap-1.5 pb-2">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setHeroSlide(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  heroSlide === idx ? "w-5 bg-[#B8F135]" : "w-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          2. OVERLAPPING "BIG 3" HERO FEATURE CARDS (GoRide / GoCar / GoFood Style)
      ================================================================ */}
      <section className="relative z-20 -mt-12 grid grid-cols-3 gap-2.5 animate-fade-up">
        <button
          type="button"
          onClick={() => setShowReceiptModal(true)}
          className="group flex flex-col items-center rounded-2xl border border-[#00B14F]/25 bg-white px-2 py-3 shadow-md shadow-[#00B14F]/8 active:scale-95 transition-all cursor-pointer"
        >
          <div className="animate-float flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00C853] to-[#00883D] text-white shadow-md shadow-[#00B14F]/25">
            <ScanLine className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <span className="mt-1.5 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-extrabold text-[#00883D]">
            AI Auto
          </span>
          <span className="mt-1 text-xs font-extrabold text-[#111827]">Scan Nota</span>
        </button>

        <Link
          href="/studio-iklan"
          className="group flex flex-col items-center rounded-2xl border border-[#00B14F]/25 bg-white px-2 py-3 shadow-md shadow-[#00B14F]/8 active:scale-95 transition-all"
        >
          <div className="animate-float-delayed flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FBBF24] to-[#EA580C] text-white shadow-md shadow-orange-500/25">
            <ImageIcon className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <span className="mt-1.5 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-extrabold text-[#00883D]">
            3 Detik
          </span>
          <span className="mt-1 text-xs font-extrabold text-[#111827]">Poster AI</span>
        </Link>

        <Link
          href="/whatsapp"
          className="group flex flex-col items-center rounded-2xl border border-[#00B14F]/25 bg-white px-2 py-3 shadow-md shadow-[#00B14F]/8 active:scale-95 transition-all"
        >
          <div className="animate-float flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FB7185] to-[#E11D48] text-white shadow-md shadow-rose-500/25">
            <MessageCircle className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <span className="mt-1.5 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-extrabold text-[#00883D]">
            Auto CRM
          </span>
          <span className="mt-1 text-xs font-extrabold text-[#111827]">Kirim WA</span>
        </Link>
      </section>

      {/* Pengumuman Global dari Founder SADEWO (jika aktif) */}
      {announcement && !dismissedAnn && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3] px-4 py-3 text-xs animate-fade-up">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#00B14F] text-white">
              <Megaphone className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="font-extrabold text-[#00883D]">{announcement.title}</p>
              <p className="mt-0.5 text-[#374151] leading-snug">{announcement.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDismissedAnn(true)}
            className="shrink-0 p-1 text-[#6B7280] hover:text-[#111827] cursor-pointer"
            aria-label="Tutup pengumuman"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ================================================================
          3. 5-ICON FLOATING WHITE DOCK (GoSend / GoMart / GoTagihan Style)
      ================================================================ */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white px-2 py-3.5 shadow-xs animate-fade-up">
        <div className="grid grid-cols-5 gap-1">
          <Link
            href="/pesanan"
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF3] text-[#00B14F]">
              <ClipboardList className="h-5 w-5" strokeWidth={2.1} />
            </div>
            <span className="text-[10.5px] font-semibold text-[#111827] text-center leading-tight">
              Pesanan
            </span>
          </Link>

          <Link
            href={`/toko/${storeSlug}`}
            target="_blank"
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Store className="h-5 w-5" strokeWidth={2.1} />
            </div>
            <span className="text-[10.5px] font-semibold text-[#111827] text-center leading-tight">
              Etalase
            </span>
          </Link>

          <button
            type="button"
            onClick={handleRadarPromo}
            disabled={radarLoading}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer disabled:opacity-60"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              {radarLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Sparkles className="h-5 w-5" strokeWidth={2.1} />
              )}
            </div>
            <span className="text-[10.5px] font-semibold text-[#111827] text-center leading-tight">
              Ide Promo
            </span>
          </button>

          <Link
            href="/ai-center"
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Bot className="h-5 w-5" strokeWidth={2.1} />
            </div>
            <span className="text-[10.5px] font-semibold text-[#111827] text-center leading-tight">
              Asisten AI
            </span>
          </Link>

          <Link
            href="/pengaturan"
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F4F6] text-[#374151]">
              <Settings className="h-5 w-5" strokeWidth={2.1} />
            </div>
            <span className="text-[10.5px] font-semibold text-[#111827] text-center leading-tight">
              Atur Toko
            </span>
          </Link>
        </div>
      </section>

      {/* ================================================================
          4. GOPAY-STYLE HORIZONTAL WALLET / OMZET CARD
      ================================================================ */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-gradient-to-r from-[#F0F9FF] via-white to-white p-3.5 sm:p-4 shadow-xs animate-fade-up">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Balance + Eye Toggle */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#0284C7] text-white">
                <Wallet className="h-3 w-3" />
              </span>
              <span className="text-xs font-extrabold tracking-tight text-[#111827]">omzet</span>
              <button
                type="button"
                onClick={() => setHideBalance((v) => !v)}
                className="ml-0.5 rounded-full p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
                aria-label={hideBalance ? "Tampilkan omzet" : "Sembunyikan omzet"}
              >
                {hideBalance ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
            <p className="mt-1 text-lg sm:text-xl font-extrabold tracking-tight text-[#111827] tabular-nums leading-none">
              {hideBalance ? "Rp ••••••" : formatRupiah(displayRevenue)}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#6B7280] tabular-nums">
              30h: {hideBalance ? "Rp ••••••" : formatRupiah(data?.kpi?.revenue30d || 0)}
            </p>
          </div>

          {/* Right: 4 Compact GoPay-Style Quick Actions */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 shrink-0">
            <Link
              href="/stok-prediksi"
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0284C7] text-white shadow-xs">
                <PlusCircle className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-[#374151]">Catat</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/toko/${storeSlug}`;
                navigator.clipboard.writeText(url);
                setCopiedStoreLink(true);
                setTimeout(() => setCopiedStoreLink(false), 1800);
              }}
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform cursor-pointer"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-xs transition ${
                  copiedStoreLink ? "bg-[#00B14F]" : "bg-[#0284C7]"
                }`}
              >
                {copiedStoreLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </span>
              <span className="text-[10px] font-semibold text-[#374151]">
                {copiedStoreLink ? "Disalin!" : "Link Toko"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowProfitDetail((v) => !v)}
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0284C7] text-white shadow-xs">
                <TrendingUp className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-[#374151]">Untung</span>
            </button>

            <Link
              href="/langganan"
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0284C7] text-white shadow-xs">
                <Zap className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold text-[#374151]">Paket</span>
            </Link>
          </div>
        </div>

        {/* Expandable 30-Day Profit Strip */}
        {showProfitDetail && (
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#E5E7EB] pt-3 animate-fade-up">
            <div className="rounded-xl bg-[#F4F6F8] px-2.5 py-2">
              <p className="text-[10px] text-[#6B7280]">Untung 30h</p>
              <p className="text-xs font-extrabold text-[#00883D] tabular-nums truncate">
                {hideBalance ? "Rp ••••••" : formatRupiah(data?.kpi?.profit30d || 0)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F6F8] px-2.5 py-2">
              <p className="text-[10px] text-[#6B7280]">Total Order</p>
              <p className="text-xs font-extrabold text-[#111827] tabular-nums">
                {data?.kpi?.txCount30d || 0} transaksi
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F6F8] px-2.5 py-2">
              <p className="text-[10px] text-[#6B7280]">Perlu Restok</p>
              <p className={`text-xs font-extrabold tabular-nums ${lowStocks.length > 0 ? "text-amber-600" : "text-[#111827]"}`}>
                {lowStocks.length} barang
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Contextual WA Promo Drawer (when Ide Promo AI clicked) */}
      {radar && (
        <div className="rounded-2xl bg-white border border-[#00B14F]/30 p-4 space-y-3 shadow-sm animate-fade-up">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold text-[#111827]">
              ✨ {radar.momentLabel} — {radar.promoTitle}
            </p>
            <button
              type="button"
              onClick={() => setRadar(null)}
              className="text-xs font-semibold text-[#6B7280] hover:text-[#111827] cursor-pointer"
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
            className="w-full rounded-xl bg-[#00B14F] py-2.5 text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:bg-[#009944] transition cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Tersalin untuk WhatsApp!" : "Salin Teks Promo ke WhatsApp"}
          </button>
        </div>
      )}

      {/* Panduan Mulai Cepat untuk Pemilik UMKM Baru */}
      {((data?.kpi?.txCount30d ?? 0) === 0 || (data?.kpi?.customerCount ?? 0) === 0) && (
        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3 animate-fade-up">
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

      {/* ================================================================
          5. "✨ Pilihan cepat buatmu" — GOJEK 2-COLUMN LIVE PRODUCT CARDS
      ================================================================ */}
      <section className="space-y-3 pt-1 animate-fade-up">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-amber-500 fill-amber-400" />
            <h2 className="text-[15px] font-extrabold text-[#111827]">
              {searchQuery ? `Hasil "${searchQuery}"` : "Pantauan stok cepat"}
            </h2>
          </div>
          <Link
            href="/stok-prediksi"
            className="text-xs font-bold text-[#00B14F] hover:underline inline-flex items-center gap-0.5"
          >
            Semua <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 text-center text-xs text-[#6B7280]">
            {searchQuery
              ? `Tidak ada produk yang cocok dengan "${searchQuery}".`
              : "Belum ada data stok. Ketuk Scan Nota untuk menambahkan barang otomatis."}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {filteredAlerts.slice(0, 6).map((s, idx) => {
              const isLow = s.stock_status === "KRITIS" || s.stock_status === "SEGERA_RESTOK";
              return (
                <Link
                  key={s.product_id}
                  href="/stok-prediksi"
                  className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-3 shadow-xs hover:border-[#00B14F]/40 hover:shadow-md active:scale-[0.98] transition-all"
                >
                  <div className="flex items-start gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getProductVisual(s.product_name, data?.store?.category, idx)}
                      alt={s.product_name}
                      className="h-12 w-12 rounded-xl object-cover bg-[#F1F5F9] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium text-[#6B7280] capitalize truncate">
                        {data?.store?.category || "Produk"}
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#111827] leading-snug line-clamp-2">
                        {s.product_name}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#E5E7EB] pt-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[10.5px] font-bold truncate ${
                        isLow ? "text-rose-600" : "text-[#00883D]"
                      }`}
                    >
                      <Tag className="h-3 w-3 shrink-0" />
                      {isLow
                        ? `Restok +${s.recommended_restock_qty}`
                        : `Stok ${s.stock_qty} ${s.unit}`}
                    </span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#374151] group-hover:bg-[#00B14F] group-hover:text-white transition">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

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
