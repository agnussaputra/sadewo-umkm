"use client";

import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  Download,
  Upload,
  Loader2,
  Clock,
  CalendarDays,
  Wand2,
  Image as ImageIcon,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import { formatRupiah } from "@/lib/format";

interface ProductOption {
  id: string;
  name: string;
  sell_price: string;
}

interface GeneratedItem {
  id: string;
  platform: string;
  poster_headline: string;
  poster_subheadline: string;
  poster_cta: string;
  poster_theme: string;
  generated_caption: string;
  generated_hashtags: string;
  created_at: string;
}

interface AutopilotDay {
  day: string;
  platform: string;
  post_time: string;
  product_name: string;
  headline: string;
  caption: string;
  hashtags?: string;
}

const POSTER_TEMPLATES = {
  emerald_saas: {
    label: "Emerald Modern",
    bgStart: "#0F172A",
    bgEnd: "#064E3B",
    cardBg: "rgba(255,255,255,0.08)",
    text: "#FFFFFF",
    subtext: "#CBD5E1",
    accent: "#10B981",
    accentText: "#022C22",
    badgeBg: "#F59E0B",
    badgeText: "#1E293B",
  },
  clean_studio: {
    label: "Clean Studio White",
    bgStart: "#FFFFFF",
    bgEnd: "#F1F5F9",
    cardBg: "#FFFFFF",
    text: "#0F172A",
    subtext: "#475569",
    accent: "#059669",
    accentText: "#FFFFFF",
    badgeBg: "#0F172A",
    badgeText: "#FFFFFF",
  },
  midnight_gold: {
    label: "Midnight Luxury",
    bgStart: "#09090B",
    bgEnd: "#1E293B",
    cardBg: "rgba(255,255,255,0.06)",
    text: "#F8FAFC",
    subtext: "#94A3B8",
    accent: "#F59E0B",
    accentText: "#09090B",
    badgeBg: "#F59E0B",
    badgeText: "#09090B",
  },
  sunset_promo: {
    label: "Flash Sale Sunset",
    bgStart: "#7C2D12",
    bgEnd: "#EA580C",
    cardBg: "rgba(255,255,255,0.12)",
    text: "#FFFFFF",
    subtext: "#FFEDD5",
    accent: "#FDE047",
    accentText: "#431407",
    badgeBg: "#FFFFFF",
    badgeText: "#9A3412",
  },
  indigo_tech: {
    label: "Royal Indigo",
    bgStart: "#1E1B4B",
    bgEnd: "#312E81",
    cardBg: "rgba(255,255,255,0.08)",
    text: "#FFFFFF",
    subtext: "#C7D2FE",
    accent: "#38BDF8",
    accentText: "#082F49",
    badgeBg: "#F43F5E",
    badgeText: "#FFFFFF",
  },
};

export default function StudioIklanPage() {
  const { store, updateTokenBalance } = useSadewoStore();
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [history, setHistory] = useState<GeneratedItem[]>([]);

  const [productId, setProductId] = useState("");
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("25000");
  const [promoBadge, setPromoBadge] = useState("BEST SELLER • PROMO HARI INI");
  const [platform, setPlatform] = useState<"instagram" | "tiktok" | "whatsapp">("instagram");
  const [posterRatio, setPosterRatio] = useState<"4:5" | "9:16">("4:5");
  const [template, setTemplate] = useState<keyof typeof POSTER_TEMPLATES>("emerald_saas");
  const [promoNote, setPromoNote] = useState("Beli 2 lebih hemat 15%, fresh dibuat setiap hari!");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [result, setResult] = useState<GeneratedItem | null>(null);
  const [bestTime, setBestTime] = useState("");
  const [autopilotPlan, setAutopilotPlan] = useState<AutopilotDay[]>([]);
  const [autopilotLoading, setAutopilotLoading] = useState(false);
  const [copiedDay, setCopiedDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [magicPrompt, setMagicPrompt] = useState("Buatkan poster promo Jumat Berkah diskon 20% gaya mewah dan modern");
  const [magicLoading, setMagicLoading] = useState(false);
  const [magicEngine, setMagicEngine] = useState("");

  async function handleMagicPoster(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMagicLoading(true);
    try {
      const res = await fetch("/api/ai-promo/magic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: magicPrompt }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal menjalankan AI Magic Poster");
      else if (data.design) {
        setProductName(data.design.productName);
        setPrice(String(data.design.price));
        setPromoBadge(data.design.promoBadge);
        setPromoNote(data.design.subheadline);
        setTemplate(data.design.template);
        setResult(data.content);
        setBestTime(data.design.bestPostTime);
        setMagicEngine(data.aiEngine || "");
        setHistory((prev) => [data.content, ...prev]);
        if (typeof data.remainingTokens === "number") updateTokenBalance(data.remainingTokens);
      }
    } finally {
      setMagicLoading(false);
    }
  }
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    fetch("/api/ai-promo")
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products || []);
        setHistory(d.history || []);
        if (d.products?.[0]) {
          setProductId(d.products[0].id);
          setProductName(d.products[0].name);
          setPrice(String(Math.round(Number(d.products[0].sell_price))));
        }
      });
  }, []);

  function handleSelectProduct(id: string) {
    setProductId(id);
    const found = products.find((p) => p.id === id);
    if (found) {
      setProductName(found.name);
      setPrice(String(Math.round(Number(found.sell_price))));
    }
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  }

  async function handleAutopilot7Days() {
    setError("");
    setAutopilotLoading(true);
    try {
      const res = await fetch("/api/ai-autopilot", { method: "POST" });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal membuat jadwal 7 hari");
      else {
        setAutopilotPlan(data.plan || []);
        if (typeof data.remainingTokens === "number") updateTokenBalance(data.remainingTokens);
      }
    } finally {
      setAutopilotLoading(false);
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId || null,
          product_name: productName,
          price: Number(price),
          platform,
          promo_note: promoNote,
          tone: "Menarik, modern, dan persuasif",
          poster_theme: "forest_minimal",
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal membuat iklan AI");
      else {
        setResult(data.content);
        setBestTime(data.best_post_time || "11:30 WIB");
        setHistory((prev) => [data.content, ...prev]);
        if (typeof data.remainingTokens === "number") updateTokenBalance(data.remainingTokens);
      }
    } catch {
      setError("Gagal terhubung ke server AI");
    } finally {
      setLoading(false);
    }
  }

  function handleCopyCaption() {
    if (!result) return;
    navigator.clipboard.writeText(`${result.generated_caption}

${result.generated_hashtags || ""}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function handleDownloadPoster() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pal = POSTER_TEMPLATES[template];
    const isStory = posterRatio === "9:16";
    canvas.width = 1080;
    canvas.height = isStory ? 1920 : 1350;

    // 1. Background Gradient
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, pal.bgStart);
    grad.addColorStop(1, pal.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Dekorasi lingkaran glow halus
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(980, 120, 320, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(100, canvas.height - 140, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const drawForeground = () => {
      // Header Nama Toko
      ctx.fillStyle = pal.accent;
      ctx.font = "800 34px sans-serif";
      ctx.fillText((store?.name || "SADEWO UMKM").toUpperCase(), 76, 106);

      // Promo Badge Pill
      drawRoundedRect(ctx, 76, 134, 520, 56, 28);
      ctx.fillStyle = pal.badgeBg;
      ctx.fill();
      ctx.fillStyle = pal.badgeText;
      ctx.font = "800 26px sans-serif";
      ctx.fillText(promoBadge.slice(0, 30), 104, 171);

      const contentTop = photoPreview ? (isStory ? 1090 : 815) : (isStory ? 440 : 340);

      // Harga Coret & Harga Promo
      const numPrice = Number(price || 25000);
      const strikePrice = Math.round((numPrice * 1.2) / 1000) * 1000;
      ctx.fillStyle = pal.subtext;
      ctx.font = "600 32px sans-serif";
      const strikeTxt = formatRupiah(strikePrice);
      ctx.fillText(strikeTxt, 76, contentTop);
      const strikeWidth = ctx.measureText(strikeTxt).width;
      ctx.strokeStyle = pal.subtext;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(76, contentTop - 10);
      ctx.lineTo(76 + strikeWidth, contentTop - 10);
      ctx.stroke();

      drawRoundedRect(ctx, 76 + strikeWidth + 24, contentTop - 46, 330, 64, 16);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      ctx.fillStyle = pal.accentText;
      ctx.font = "900 38px sans-serif";
      ctx.fillText(formatRupiah(numPrice), 76 + strikeWidth + 48, contentTop - 1);

      // Headline Multi-baris
      ctx.fillStyle = pal.text;
      ctx.font = "800 72px sans-serif";
      const headline = result?.poster_headline || productName || "Promo Spesial Hari Ini";
      const words = headline.split(" ");
      let line = "";
      let y = contentTop + 105;
      for (const w of words) {
        const test = line + w + " ";
        if (ctx.measureText(test).width > 920) {
          ctx.fillText(line.trim(), 76, y);
          line = w + " ";
          y += 84;
        } else {
          line = test;
        }
      }
      ctx.fillText(line.trim(), 76, y);

      // Subheadline
      ctx.fillStyle = pal.subtext;
      ctx.font = "500 34px sans-serif";
      ctx.fillText((result?.poster_subheadline || promoNote).slice(0, 56), 76, y + 66);

      // CTA Button Pill
      const ctaY = canvas.height - 210;
      drawRoundedRect(ctx, 76, ctaY, 928, 108, 28);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      ctx.fillStyle = pal.accentText;
      ctx.font = "800 40px sans-serif";
      ctx.fillText(result?.poster_cta || "Pesan Sekarang via WhatsApp →", 120, ctaY + 67);

      // Footer elegan
      ctx.fillStyle = pal.subtext;
      ctx.font = "600 24px sans-serif";
      ctx.fillText(`Dibuat dengan SADEWO AI • ${store?.name || "UMKM Indonesia"}`, 76, canvas.height - 46);

      const link = document.createElement("a");
      link.download = `SADEWO-Poster-${posterRatio.replace(":", "x")}-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    if (photoPreview) {
      const img = new Image();
      img.onload = () => {
        const imgX = 76;
        const imgY = 225;
        const imgW = 928;
        const imgH = isStory ? 780 : 520;
        ctx.save();
        drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 36);
        ctx.clip();
        ctx.drawImage(img, imgX, imgY, imgW, imgH);
        ctx.restore();
        drawForeground();
      };
      img.src = photoPreview;
    } else {
      drawForeground();
    }
  }

  const pal = POSTER_TEMPLATES[template];
  const strikeDisplay = Math.round((Number(price || 25000) * 1.2) / 1000) * 1000;

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <Wand2 className="h-3.5 w-3.5" /> Pilar 01 • AI Studio Poster & Konten
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">Studio Poster & Iklan AI</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Buat poster katalog HD (Feed 4:5 atau Story 9:16), caption siap unggah, dan jadwal promosi 7 hari secara otomatis.
        </p>
      </div>

      {/* AI MAGIC POSTER 1-KALIMAT (TIDAK PERLU ISI FORM MANUAL!) */}
      <form onSubmit={handleMagicPoster} className="rounded-3xl border-2 border-emerald-500/30 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" /> AI MAGIC POSTER • CUKUP 1 KALIMAT
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900">
              Malas Isi Form? Cukup Ceritakan Poster yang Kamu Mau
            </h2>
          </div>
          {magicEngine && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{magicEngine}</span>
          )}
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={magicPrompt}
            onChange={(e) => setMagicPrompt(e.target.value)}
            placeholder="Contoh: Bikin poster promo flash sale weekend buat kopi susu, tema gelap mewah..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm outline-none focus:border-emerald-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={magicLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {magicLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            Buatkan Otomatis (−1 Token)
          </button>
        </div>
      </form>

      {/* AI Autopilot 7 Hari */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <CalendarDays className="h-4 w-4" /> AI Autopilot Mingguan
            </p>
            <h2 className="mt-1 text-lg font-extrabold">Jadwal Konten 7 Hari Otomatis (Senin–Minggu)</h2>
            <p className="mt-0.5 text-xs text-slate-300">
              Cukup 1 klik — AI membaca katalog kamu dan menyusun 7 konten siap unggah untuk IG, TikTok, dan WA.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutopilot7Days}
            disabled={autopilotLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {autopilotLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate 7 Hari (−1 Token)
          </button>
        </div>

        {autopilotPlan.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {autopilotPlan.map((d) => (
              <div key={d.day} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase text-emerald-300">
                    <span>{d.day} • {d.post_time}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5">{d.platform}</span>
                  </div>
                  <p className="mt-2 text-xs font-bold text-white">{d.headline}</p>
                  <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-slate-300">{d.caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`${d.caption}

${d.hashtags || ""}`);
                    setCopiedDay(d.day);
                    setTimeout(() => setCopiedDay(null), 1800);
                  }}
                  className="mt-3 inline-flex items-center justify-center gap-1 rounded-lg bg-white/10 py-1.5 text-[11px] font-bold text-white hover:bg-white/20"
                >
                  {copiedDay === d.day ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedDay === d.day ? "Tersalin!" : "Salin Caption"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Studio Poster Editor + Live HD Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleGenerate} className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-6">
          {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{error}</div>}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Pilih Produk dari Katalog</label>
            <select
              value={productId}
              onChange={(e) => handleSelectProduct(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            >
              <option value="">-- Ketik Produk Manual --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatRupiah(p.sell_price)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Nama Produk</label>
              <input
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Nama produk"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Harga Promo (Rp)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Label Badge Poster</label>
            <input
              value={promoBadge}
              onChange={(e) => setPromoBadge(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as "instagram" | "tiktok" | "whatsapp")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Ukuran Poster</label>
              <select
                value={posterRatio}
                onChange={(e) => setPosterRatio(e.target.value as "4:5" | "9:16")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
              >
                <option value="4:5">4:5 Feed IG (1080×1350)</option>
                <option value="9:16">9:16 Story / TikTok (1080×1920)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Pilih 5 Template Poster Profesional</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.entries(POSTER_TEMPLATES) as [keyof typeof POSTER_TEMPLATES, (typeof POSTER_TEMPLATES)[keyof typeof POSTER_TEMPLATES]][]).map(
                ([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTemplate(k)}
                    className={`rounded-xl border px-3 py-2 text-left text-[11px] font-bold transition ${
                      template === k
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className="mb-1 inline-block h-2.5 w-8 rounded-full"
                      style={{ background: `linear-gradient(90deg, ${v.bgStart}, ${v.accent})` }}
                    />
                    <span className="block truncate">{v.label}</span>
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Catatan Promo / Keunggulan</label>
            <textarea
              rows={2}
              value={promoNote}
              onChange={(e) => setPromoNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Foto Produk (Galeri / Kamera HP)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 py-3.5 text-xs font-bold text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50/40">
              <Upload className="h-4 w-4 text-emerald-600" />
              {photoPreview ? "Ganti Foto Produk" : "Unggah Foto Barang"}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Buat Poster & Caption dengan AI (−1 Token)
          </button>
        </form>

        {/* Live Poster Preview + Download */}
        <div className="space-y-4 lg:col-span-6">
          <div
            className="relative overflow-hidden rounded-3xl p-6 shadow-lg transition"
            style={{
              background: `linear-gradient(135deg, ${pal.bgStart}, ${pal.bgEnd})`,
              color: pal.text,
            }}
          >
            <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider">
              <span style={{ color: pal.accent }}>{store?.name || "SADEWO UMKM"}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px]">
                {posterRatio} • {platform}
              </span>
            </div>

            <span
              className="mt-3 inline-block rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider"
              style={{ backgroundColor: pal.badgeBg, color: pal.badgeText }}
            >
              {promoBadge}
            </span>

            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Preview produk"
                className="mt-4 h-56 w-full rounded-2xl object-cover shadow-md"
              />
            ) : (
              <div className="mt-4 flex h-40 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/25 bg-white/5 text-xs opacity-75">
                <ImageIcon className="mb-1.5 h-6 w-6" />
                Unggah foto produk untuk hasil poster maksimal
              </div>
            )}

            <div className="mt-4 flex items-center gap-2.5">
              <span className="text-xs font-semibold line-through opacity-70">{formatRupiah(strikeDisplay)}</span>
              <span
                className="rounded-lg px-3 py-1 text-sm font-black"
                style={{ backgroundColor: pal.accent, color: pal.accentText }}
              >
                {formatRupiah(price)}
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-extrabold leading-tight">
              {result?.poster_headline || productName || "Judul Poster Promosi Kamu"}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm" style={{ color: pal.subtext }}>
              {result?.poster_subheadline || promoNote}
            </p>

            <div
              className="mt-5 block rounded-2xl py-3 text-center text-xs font-extrabold shadow-sm"
              style={{ backgroundColor: pal.accent, color: pal.accentText }}
            >
              {result?.poster_cta || "Pesan Sekarang via WhatsApp →"}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDownloadPoster}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-xs font-extrabold text-white transition hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Unduh Poster HD PNG ({posterRatio})
            </button>
            {result && (
              <button
                type="button"
                onClick={handleCopyCaption}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copied ? "Tersalin" : "Salin"}
              </button>
            )}
          </div>

          {result && (
            <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <Clock className="h-3.5 w-3.5" />
                Jam Terbaik: {bestTime}
              </span>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{result.generated_caption}</p>
              <p className="text-xs font-bold text-emerald-700">{result.generated_hashtags}</p>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>

      {history.length > 0 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
          <h3 className="text-base font-extrabold text-slate-900">Riwayat Konten AI Terbaru</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <span className="text-[10px] font-bold uppercase text-emerald-700">{h.platform}</span>
                <p className="mt-1 text-sm font-bold text-slate-900">{h.poster_headline}</p>
                <p className="mt-1 line-clamp-3 text-xs text-slate-600">{h.generated_caption}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
