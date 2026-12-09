"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Copy, Check, Download, Upload, Loader2, Clock } from "lucide-react";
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

const THEMES = {
  forest_minimal: { bg: "#1E2723", text: "#F6F4EF", accent: "#D8A47F", label: "Forest Minimal" },
  terracotta_promo: { bg: "#A85534", text: "#FFFFFF", accent: "#F6F4EF", label: "Terracotta Promo" },
  cream_aesthetic: { bg: "#ECE8DF", text: "#1E2723", accent: "#2D4036", label: "Cream Aesthetic" },
};

export default function StudioIklanPage() {
  const { store, updateTokenBalance } = useSadewoStore();
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [history, setHistory] = useState<GeneratedItem[]>([]);
  const [productId, setProductId] = useState("");
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("22000");
  const [platform, setPlatform] = useState<"instagram" | "tiktok" | "whatsapp">("instagram");
  const [tone, setTone] = useState("Santai & ramah");
  const [promoNote, setPromoNote] = useState("Promo beli 2 hemat 15% khusus hari ini");
  const [theme, setTheme] = useState<keyof typeof THEMES>("forest_minimal");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [result, setResult] = useState<GeneratedItem | null>(null);
  const [bestTime, setBestTime] = useState("");
  const [autopilotPlan, setAutopilotPlan] = useState<{ day: string; platform: string; post_time: string; product_name: string; headline: string; caption: string }[]>([]);
  const [autopilotLoading, setAutopilotLoading] = useState(false);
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

  function handleCopyCaption() {
    if (!result) return;
    navigator.clipboard.writeText(`${result.generated_caption}

${result.generated_hashtags || ""}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadPoster() {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = THEMES[(result.poster_theme as keyof typeof THEMES) || theme] || THEMES.forest_minimal;
    canvas.width = 1080;
    canvas.height = 1350;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const drawTextContent = () => {
      ctx.fillStyle = palette.accent;
      ctx.font = "bold 36px sans-serif";
      ctx.fillText((store?.name || "SADEWO UMKM").toUpperCase(), 80, 120);

      ctx.fillStyle = palette.text;
      ctx.font = "bold 76px sans-serif";
      const words = (result.poster_headline || productName).split(" ");
      let line = "";
      let y = photoPreview ? 880 : 380;
      for (const w of words) {
        const test = line + w + " ";
        if (ctx.measureText(test).width > 920) {
          ctx.fillText(line, 80, y);
          line = w + " ";
          y += 90;
        } else {
          line = test;
        }
      }
      ctx.fillText(line, 80, y);

      ctx.font = "40px sans-serif";
      ctx.fillText(result.poster_subheadline || formatRupiah(price), 80, y + 90);

      ctx.fillStyle = palette.accent;
      ctx.fillRect(80, 1150, 920, 110);
      ctx.fillStyle = palette.bg;
      ctx.font = "bold 44px sans-serif";
      ctx.fillText(result.poster_cta || "Pesan Sekarang via WA", 130, 1220);

      const link = document.createElement("a");
      link.download = `poster-sadewo-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    if (photoPreview) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 80, 180, 920, 580);
        drawTextContent();
      };
      img.src = photoPreview;
    } else {
      drawTextContent();
    }
  }

  const activePalette = THEMES[theme];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#A85534]">Modul 02 • Pembuat Poster & Iklan Otomatis</p>
        <h1 className="mt-1 text-2xl font-extrabold">Studio Iklan AI SADEWO</h1>
        <p className="text-sm text-[#1E2723]/70">
          Foto barang + isi singkat -> langsung jadi poster katalog siap unduh, caption medsos, dan jadwal unggah (1 token/generasi).
        </p>
      </div>

      {/* Banner AI Autopilot 7 Hari */}
      <div className="rounded-2xl bg-[#1E2723] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#D8A47F]">AI Autopilot Mingguan</p>
            <h2 className="mt-1 text-lg font-extrabold">Tidak Sempat Bikin Ide Konten Harian?</h2>
            <p className="text-xs text-[#E5EDE9]/80">
              Cukup 1 klik, AI otomatis membaca katalog toko kamu dan menyusun jadwal promosi 7 hari penuh (Senin–Minggu).
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutopilot7Days}
            disabled={autopilotLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#A85534] px-5 py-3 text-xs font-extrabold text-white hover:bg-[#91472A] disabled:opacity-60"
          >
            {autopilotLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Buat Jadwal 7 Hari Otomatis (-1 Token)
          </button>
        </div>

        {autopilotPlan.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {autopilotPlan.map((d) => (
              <div key={d.day} className="rounded-xl bg-white/10 p-3.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#D8A47F]">
                  <span>{d.day} • {d.post_time}</span>
                  <span>{d.platform}</span>
                </div>
                <p className="mt-1.5 text-xs font-bold text-white">{d.headline}</p>
                <p className="mt-1 line-clamp-3 text-[11px] text-[#E5EDE9]/80">{d.caption}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Generator */}
        <form onSubmit={handleGenerate} className="space-y-4 rounded-2xl border border-[#1E2723]/10 bg-white p-6">
          {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</div>}

          <div>
            <label className="mb-1 block text-xs font-semibold">Pilih Produk dari Katalog</label>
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
              <label className="mb-1 block text-xs font-semibold">Nama Produk</label>
              <input
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Es Kopi Susu Gula Aren"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Harga Jual (Rp)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Platform Tujuan</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as "instagram" | "tiktok" | "whatsapp")}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="instagram">Instagram (Feed / Story)</option>
                <option value="tiktok">TikTok</option>
                <option value="whatsapp">Status / Broadcast WhatsApp</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Tema Poster</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as keyof typeof THEMES)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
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
            <label className="mb-1 block text-xs font-semibold">Gaya Bahasa</label>
            <input
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Catatan Promo / Keunggulan</label>
            <textarea
              rows={2}
              value={promoNote}
              onChange={(e) => setPromoNote(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Foto Produk (Opsional — dari HP/Laptop)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-[#F6F4EF] py-3 text-xs font-semibold text-neutral-600 hover:bg-[#ECE8DF]">
              <Upload className="h-4 w-4" />
              {photoPreview ? "Ganti Foto Produk" : "Pilih Foto Barang"}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A85534] py-3 text-sm font-bold text-white hover:bg-[#91472A] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Buat Poster & Caption dengan AI (-1 Token)
          </button>
        </form>

        {/* Preview Poster & Caption */}
        <div className="space-y-4">
          <div
            className="rounded-3xl p-6 shadow-sm"
            style={{ backgroundColor: activePalette.bg, color: activePalette.text }}
          >
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: activePalette.accent }}>
              {store?.name || "SADEWO UMKM"} • {platform.toUpperCase()}
            </p>
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview produk"
                className="mt-4 h-48 w-full rounded-2xl object-cover"
              />
            )}
            <h2 className="mt-5 text-2xl font-extrabold leading-tight">
              {result?.poster_headline || productName || "Judul Poster Promosi Kamu"}
            </h2>
            <p className="mt-2 text-sm opacity-90">
              {result?.poster_subheadline || `${promoNote} — ${formatRupiah(price)}`}
            </p>
            <div
              className="mt-5 inline-block rounded-xl px-4 py-2 text-xs font-extrabold"
              style={{ backgroundColor: activePalette.accent, color: activePalette.bg }}
            >
              {result?.poster_cta || "Pesan Sekarang via WhatsApp"}
            </div>
          </div>

          {result && (
            <div className="rounded-2xl border border-[#1E2723]/10 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5EDE9] px-3 py-1 text-xs font-bold text-[#2D4036]">
                  <Clock className="h-3.5 w-3.5" />
                  Saran Jadwal Unggah: {bestTime}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-bold hover:bg-neutral-50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Tersalin" : "Salin Caption"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPoster}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1E2723] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2D4036]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Poster PNG
                  </button>
                </div>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#1E2723]">
                {result.generated_caption}
              </p>
              <p className="text-xs font-semibold text-[#2D4036]">{result.generated_hashtags}</p>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>

      {/* Riwayat Konten */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-[#1E2723]/10 bg-white p-6">
          <h3 className="text-base font-extrabold">Riwayat Iklan AI Terbaru</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="rounded-xl bg-[#F6F4EF] p-4">
                <span className="text-[10px] font-bold uppercase text-[#A85534]">{h.platform}</span>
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
