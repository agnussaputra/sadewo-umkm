"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Copy, Check, Download, Upload, Loader2, Clock, CalendarDays } from "lucide-react";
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

const THEMES = {
  forest_minimal: { bg: "#1B2420", text: "#F6F4EF", accent: "#D9A577", label: "Forest Minimal" },
  terracotta_promo: { bg: "#B05532", text: "#FFFFFF", accent: "#F6F4EF", label: "Terracotta Promo" },
  cream_aesthetic: { bg: "#ECE7DD", text: "#1B2420", accent: "#2B3F35", label: "Cream Editorial" },
};

export default function StudioIklanPage() {
  const { store, updateTokenBalance } = useSadewoStore();
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [history, setHistory] = useState<GeneratedItem[]>([]);
  const [productId, setProductId] = useState("");
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("25000");
  const [platform, setPlatform] = useState<"instagram" | "tiktok" | "whatsapp">("instagram");
  const [posterRatio, setPosterRatio] = useState<"4:5" | "9:16">("4:5");
  const [tone, setTone] = useState("Santai, ramah, & mengajak beli");
  const [promoNote, setPromoNote] = useState("Promo spesial hari ini, stok terbatas!");
  const [theme, setTheme] = useState<keyof typeof THEMES>("forest_minimal");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [result, setResult] = useState<GeneratedItem | null>(null);
  const [bestTime, setBestTime] = useState("");
  const [autopilotPlan, setAutopilotPlan] = useState<AutopilotDay[]>([]);
  const [autopilotLoading, setAutopilotLoading] = useState(false);
  const [copiedDay, setCopiedDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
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
          tone,
          poster_theme: theme,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat iklan AI");
      } else {
        setResult(data.content);
        setBestTime(data.best_post_time || "11:30 WIB");
        setHistory((prev) => [data.content, ...prev]);
        if (typeof data.remainingTokens === "number") {
          updateTokenBalance(data.remainingTokens);
        }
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

  function handleDownloadPoster() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = THEMES[(result?.poster_theme as keyof typeof THEMES) || theme] || THEMES.forest_minimal;
    const isStory = posterRatio === "9:16";
    canvas.width = 1080;
    canvas.height = isStory ? 1920 : 1350;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const drawContent = () => {
      ctx.fillStyle = palette.accent;
      ctx.font = "bold 36px sans-serif";
      ctx.fillText((store?.name || "SADEWO UMKM").toUpperCase(), 80, 120);

      // Badge harga
      const priceLabel = formatRupiah(price);
      ctx.fillStyle = palette.accent;
      ctx.fillRect(80, isStory ? 1050 : 810, 360, 72);
      ctx.fillStyle = palette.bg;
      ctx.font = "bold 38px sans-serif";
      ctx.fillText(priceLabel, 110, isStory ? 1100 : 860);

      ctx.fillStyle = palette.text;
      ctx.font = "bold 74px sans-serif";
      const headline = result?.poster_headline || productName || "Promo Spesial Hari Ini";
      const words = headline.split(" ");
      let line = "";
      let y = isStory ? 1220 : 965;
      for (const w of words) {
        const test = line + w + " ";
        if (ctx.measureText(test).width > 920) {
          ctx.fillText(line, 80, y);
          line = w + " ";
          y += 86;
        } else {
          line = test;
        }
      }
      ctx.fillText(line, 80, y);

      ctx.font = "36px sans-serif";
      ctx.fillText((result?.poster_subheadline || promoNote).slice(0, 52), 80, y + 75);

      const ctaY = isStory ? 1680 : 1170;
      ctx.fillStyle = palette.accent;
      ctx.fillRect(80, ctaY, 920, 108);
      ctx.fillStyle = palette.bg;
      ctx.font = "bold 42px sans-serif";
      ctx.fillText(result?.poster_cta || "Pesan Sekarang via WhatsApp", 130, ctaY + 68);

      const link = document.createElement("a");
      link.download = `poster-sadewo-${posterRatio.replace(":", "x")}-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    if (photoPreview) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 80, 180, 920, isStory ? 800 : 580);
        drawContent();
      };
      img.src = photoPreview;
    } else {
      drawContent();
    }
  }

  const activePalette = THEMES[theme];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#B05532]">
          Modul 02 • Pembuat Poster & Jadwal Iklan Otomatis
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">Studio Iklan AI SADEWO</h1>
        <p className="text-xs text-[#1B2420]/70 sm:text-sm">
          Foto barang dari HP → langsung jadi poster 4:5 atau Story 9:16 siap unduh, caption medsos, plus jadwal promo 7 hari.
        </p>
      </div>

      {/* Banner AI Autopilot 7 Hari */}
      <div className="rounded-3xl bg-[#1B2420] p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D9A577]">
              <CalendarDays className="h-4 w-4" /> AI Autopilot Mingguan
            </p>
            <h2 className="mt-1 text-lg font-extrabold">Susun Jadwal Promo 7 Hari Otomatis</h2>
            <p className="mt-0.5 text-xs text-[#E4EDE8]/80">
              AI membaca katalog toko kamu lalu membuatkan ide konten Senin sampai Minggu (Instagram, TikTok, WhatsApp).
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutopilot7Days}
            disabled={autopilotLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#B05532] px-5 py-3 text-xs font-extrabold text-white hover:bg-[#994728] disabled:opacity-60"
          >
            {autopilotLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Buat Jadwal 7 Hari (−1 Token)
          </button>
        </div>

        {autopilotPlan.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {autopilotPlan.map((d) => (
              <div key={d.day} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#D9A577]">
                    <span>{d.day} • {d.post_time}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5">{d.platform}</span>
                  </div>
                  <p className="mt-2 text-xs font-extrabold text-white">{d.headline}</p>
                  <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[#E4EDE8]/80">{d.caption}</p>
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
                  {copiedDay === d.day ? <Check className="h-3 w-3 text-[#D9A577]" /> : <Copy className="h-3 w-3" />}
                  {copiedDay === d.day ? "Tersalin!" : "Salin Caption"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form & Preview Poster */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleGenerate} className="space-y-4 rounded-3xl border border-[#1B2420]/10 bg-white p-5 sm:p-6">
          {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{error}</div>}

          <div>
            <label className="mb-1 block text-xs font-bold">Pilih Produk dari Katalog</label>
            <select
              value={productId}
              onChange={(e) => handleSelectProduct(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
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
              <label className="mb-1 block text-xs font-bold">Nama Produk</label>
              <input
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Nama produk kamu"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Harga Jual (Rp)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as "instagram" | "tiktok" | "whatsapp")}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Ukuran Poster</label>
              <select
                value={posterRatio}
                onChange={(e) => setPosterRatio(e.target.value as "4:5" | "9:16")}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="4:5">4:5 Feed IG</option>
                <option value="9:16">9:16 Story / TikTok</option>
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="mb-1 block text-xs font-bold">Tema Warna</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as keyof typeof THEMES)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                {Object.entries(THEMES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Catatan Promo / Keunggulan</label>
            <textarea
              rows={2}
              value={promoNote}
              onChange={(e) => setPromoNote(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Foto Produk (dari Galeri / Kamera HP)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 bg-[#F6F4EF] py-3.5 text-xs font-bold text-neutral-700 hover:bg-[#ECE7DD]">
              <Upload className="h-4 w-4 text-[#B05532]" />
              {photoPreview ? "Ganti Foto Produk" : "Unggah Foto Barang"}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1B2420] py-3.5 text-sm font-extrabold text-white hover:bg-[#2B3F35] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-[#D9A577]" />}
            Buat Poster & Caption AI (−1 Token)
          </button>
        </form>

        {/* Preview Poster & Output */}
        <div className="space-y-4">
          <div
            className="rounded-3xl p-6 shadow-md transition"
            style={{ backgroundColor: activePalette.bg, color: activePalette.text }}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest">
              <span style={{ color: activePalette.accent }}>{store?.name || "SADEWO UMKM"}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px]">
                {posterRatio} • {platform}
              </span>
            </div>

            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview produk"
                className="mt-4 h-52 w-full rounded-2xl object-cover shadow-sm"
              />
            )}

            <div
              className="mt-4 inline-block rounded-lg px-3 py-1 text-xs font-extrabold"
              style={{ backgroundColor: activePalette.accent, color: activePalette.bg }}
            >
              {formatRupiah(price)}
            </div>

            <h2 className="mt-3 text-2xl font-extrabold leading-tight">
              {result?.poster_headline || productName || "Judul Poster Promosi Kamu"}
            </h2>
            <p className="mt-2 text-xs opacity-90 sm:text-sm">
              {result?.poster_subheadline || promoNote}
            </p>
            <div
              className="mt-5 block rounded-xl py-2.5 text-center text-xs font-extrabold"
              style={{ backgroundColor: activePalette.accent, color: activePalette.bg }}
            >
              {result?.poster_cta || "Pesan Sekarang via WhatsApp"}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDownloadPoster}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1B2420] py-3 text-xs font-extrabold text-white hover:bg-[#2B3F35]"
            >
              <Download className="h-4 w-4" />
              Unduh Poster PNG ({posterRatio})
            </button>
            {result && (
              <button
                type="button"
                onClick={handleCopyCaption}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B2420]/15 bg-white px-4 py-3 text-xs font-bold hover:bg-[#ECE7DD]"
              >
                {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                {copied ? "Tersalin" : "Salin"}
              </button>
            )}
          </div>

          {result && (
            <div className="rounded-2xl border border-[#1B2420]/10 bg-white p-5 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4EDE8] px-3 py-1 text-xs font-bold text-[#2B3F35]">
                <Clock className="h-3.5 w-3.5" />
                Saran Jam Unggah: {bestTime}
              </span>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#1B2420]">
                {result.generated_caption}
              </p>
              <p className="text-xs font-bold text-[#2B3F35]">{result.generated_hashtags}</p>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>

      {history.length > 0 && (
        <div className="rounded-3xl border border-[#1B2420]/10 bg-white p-5 sm:p-6">
          <h3 className="text-base font-extrabold">Riwayat Konten AI Terbaru</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="rounded-2xl bg-[#F6F4EF] p-4">
                <span className="text-[10px] font-bold uppercase text-[#B05532]">{h.platform}</span>
                <p className="mt-1 text-sm font-bold">{h.poster_headline}</p>
                <p className="mt-1 line-clamp-3 text-xs text-neutral-600">{h.generated_caption}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
