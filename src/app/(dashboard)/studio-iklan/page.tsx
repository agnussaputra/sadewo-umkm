"use client";

import { useEffect, useState } from "react";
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
  Clapperboard,
  Share2,
  X,
  Camera,
  RefreshCw,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import { formatRupiah } from "@/lib/format";
import VoiceMicButton from "@/components/VoiceMicButton";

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

interface VideoScript {
  hook_text: string;
  backsound_tip: string;
  scenes: { time: string; shot: string; overlay_text: string; voiceover: string }[];
}

const AI_POSTER_STYLES = [
  { key: "cafe_editorial", label: "Editorial Kafe Hangat", desc: "Estetik & premium" },
  { key: "flash_sale_bold", label: "Flash Sale Nendang", desc: "Diskon mencolok" },
  { key: "luxury_minimal", label: "Mewah Minimalis", desc: "Gelap & elegan" },
  { key: "street_food_vibrant", label: "Kuliner Menggugah", desc: "Segar & hidup" },
  { key: "pastel_aesthetic", label: "Pastel Kekinian", desc: "Gaya Gen-Z IG" },
];

const ASPECT_RATIOS: { key: "4:5" | "9:16" | "1:1"; label: string; sub: string }[] = [
  { key: "4:5", label: "4:5", sub: "IG Feed" },
  { key: "9:16", label: "9:16", sub: "Story / TikTok / WA" },
  { key: "1:1", label: "1:1", sub: "Square" },
];


interface PosterOverlayMeta {
  storeName: string;
  productName: string;
  headline: string;
  priceLabel: string;
  promoBadge: string;
  promoNote: string;
  ctaText: string;
  styleKey: string;
  aspectRatio: "4:5" | "9:16" | "1:1";
}

async function composeZeroTypoPosterPng(bgUrl: string, meta: PosterOverlayMeta): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = 1080;
      const h = meta.aspectRatio === "9:16" ? 1920 : meta.aspectRatio === "1:1" ? 1080 : 1350;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(bgUrl);

      // Cover crop photorealistic AI background
      const imgRatio = img.width / img.height;
      const canvasRatio = w / h;
      let dw = w, dh = h, dx = 0, dy = 0;
      if (imgRatio > canvasRatio) {
        dh = h;
        dw = h * imgRatio;
        dx = -(dw - w) / 2;
      } else {
        dw = w;
        dh = w / imgRatio;
        dy = -(dh - h) / 2;
      }
      ctx.save();
      ctx.filter = "contrast(1.06) saturate(1.1)";
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();

      // Editorial top & bottom dark scrim for crystal-clear legibility
      const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.32);
      topGrad.addColorStop(0, "rgba(15, 15, 14, 0.78)");
      topGrad.addColorStop(1, "rgba(15, 15, 14, 0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, w, h * 0.34);

      const botGrad = ctx.createLinearGradient(0, h * 0.48, 0, h);
      botGrad.addColorStop(0, "rgba(15, 15, 14, 0)");
      botGrad.addColorStop(0.45, "rgba(15, 15, 14, 0.72)");
      botGrad.addColorStop(1, "rgba(15, 15, 14, 0.94)");
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, h * 0.46, w, h * 0.54);

      // Accent palette per style
      const accentMap: Record<string, string> = {
        cafe_editorial: "#FEF08A",
        flash_sale_bold: "#FACC15",
        luxury_minimal: "#D4A373",
        street_food_vibrant: "#34D399",
        pastel_aesthetic: "#F9A8D4",
      };
      const accent = accentMap[meta.styleKey] || "#FEF08A";

      // Subtle editorial inner border
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, w - 84, h - 84);

      // Store Name (top left)
      ctx.fillStyle = accent;
      ctx.font = "800 30px sans-serif";
      ctx.fillText(meta.storeName.toUpperCase().slice(0, 34), 84, 118);

      // Promo Badge pill
      if (meta.promoBadge) {
        const badgeText = meta.promoBadge.toUpperCase().slice(0, 32);
        ctx.font = "800 24px sans-serif";
        const bw = Math.min(w - 168, ctx.measureText(badgeText).width + 54);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(84, 144, bw, 52, 26);
        ctx.fill();
        ctx.fillStyle = "#111827";
        ctx.fillText(badgeText, 111, 178);
      }

      // Word-wrap helper for Headline
      const wrapLines = (text: string, maxW: number, maxLines: number): string[] => {
        const words = text.split(/\s+/);
        const lines: string[] = [];
        let cur = "";
        for (const word of words) {
          const test = cur ? `${cur} ${word}` : word;
          if (ctx.measureText(test).width > maxW && cur) {
            lines.push(cur);
            cur = word;
            if (lines.length === maxLines - 1) break;
          } else {
            cur = test;
          }
        }
        if (cur) lines.push(cur);
        return lines.slice(0, maxLines);
      };

      // Bottom-Up Layout (Dijamin 0% tumpang tindih antara Judul, Catatan, Harga, dan CTA WA!)
      let bottomY = h - 74;

      // 1. Bottom CTA Strip (paling bawah)
      if (meta.ctaText) {
        ctx.font = "700 28px sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.fillText(meta.ctaText.slice(0, 46), 84, bottomY);
        bottomY -= 50;
      }

      // 2. Price Tag Pill (selalu tepat di atas CTA dengan jarak rapi)
      if (meta.priceLabel) {
        const pillH = 80;
        const pillY = bottomY - pillH;
        ctx.font = "900 44px sans-serif";
        const pw = Math.min(480, ctx.measureText(meta.priceLabel).width + 64);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(84, pillY, pw, pillH, 20);
        ctx.fill();
        ctx.fillStyle = "#111827";
        ctx.fillText(meta.priceLabel, 116, pillY + 54);
        bottomY = pillY - 30;
      }

      // 3. Subtext / Promo Note (di atas harga)
      if (meta.promoNote) {
        ctx.font = "500 30px sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.fillText(meta.promoNote.slice(0, 52), 84, bottomY);
        bottomY -= 54;
      }

      // 4. Main Headline (1-2 baris, selalu rapi di atas subtext)
      ctx.font = "900 68px sans-serif";
      const headLines = wrapLines(meta.headline || meta.productName, w - 168, 2);
      const lineStep = 78;
      const firstLineY = bottomY - (headLines.length - 1) * lineStep;
      ctx.fillStyle = "#FFFFFF";
      headLines.forEach((line, idx) => {
        ctx.fillText(line, 84, firstLineY + idx * lineStep);
      });

      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(bgUrl);
    img.src = bgUrl;
  });
}

export default function StudioIklanPage() {
  const { store, updateTokenBalance } = useSadewoStore();
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [history, setHistory] = useState<GeneratedItem[]>([]);

  // Core poster inputs
  const [productId, setProductId] = useState("");
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("25000");
  const [headline, setHeadline] = useState("Nikmati Kesegaran Hari Ini!");
  const [promoBadge, setPromoBadge] = useState("PROMO SPESIAL • DISKON 20%");
  const [promoNote, setPromoNote] = useState("Beli 2 lebih hemat, fresh dibuat setiap hari");
  const [platform, setPlatform] = useState<"instagram" | "tiktok" | "whatsapp">("instagram");
  const [aspectRatio, setAspectRatio] = useState<"4:5" | "9:16" | "1:1">("4:5");
  const [aiPosterStyle, setAiPosterStyle] = useState("cafe_editorial");
  const [customInstruction, setCustomInstruction] = useState(
    "Buat poster iklan kelas agensi dengan tipografi tegas, pencahayaan studio dramatis, dan harga yang langsung terlihat jelas"
  );

  // Optional real product photo for Nano Banana Image-to-Poster compositing
  const [referencePhoto, setReferencePhoto] = useState<string | null>(null);

  // Final AI-generated poster output (100% rendered by Nano Banana AI — zero hardcoded template!)
  const [posterImageUrl, setPosterImageUrl] = useState<string | null>(null);
  const [posterEngine, setPosterEngine] = useState("");
  const [posterHint, setPosterHint] = useState("");
  const [posterPromptUsed, setPosterPromptUsed] = useState("");
  const [posterLoading, setPosterLoading] = useState(false);

  // Caption, Video Script & Autopilot
  const [result, setResult] = useState<GeneratedItem | null>(null);
  const [bestTime, setBestTime] = useState("");
  const [captionLoading, setCaptionLoading] = useState(false);
  const [videoScript, setVideoScript] = useState<VideoScript | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [autopilotPlan, setAutopilotPlan] = useState<AutopilotDay[]>([]);
  const [autopilotLoading, setAutopilotLoading] = useState(false);
  const [copiedDay, setCopiedDay] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareMsg, setShareMsg] = useState("");
  const [error, setError] = useState("");

  // Pre-fill otomatis jika dipanggil dari Perintah Suara SADEWO Voice Agent
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const qProduct = sp.get("product");
    const qPrice = sp.get("price");
    const qHeadline = sp.get("headline");
    const qPromo = sp.get("promo");
    if (qProduct) setProductName(qProduct);
    if (qPrice && /^\d+$/.test(qPrice)) setPrice(qPrice);
    if (qHeadline) setHeadline(qHeadline);
    if (qPromo) setPromoNote(qPromo);
  }, []);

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
          setHeadline(`Promo ${d.products[0].name}`);
        }
      });
  }, []);

  function handleSelectProduct(id: string) {
    setProductId(id);
    const found = products.find((p) => p.id === id);
    if (found) {
      setProductName(found.name);
      setPrice(String(Math.round(Number(found.sell_price))));
      setHeadline(`Promo ${found.name}`);
    }
  }

  function handleReferencePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 512;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          setReferencePhoto(c.toDataURL("image/jpeg", 0.82));
        } else {
          setReferencePhoto(String(reader.result));
        }
        setError("");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleGenerateFullPoster(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!productName.trim() && !customInstruction.trim()) {
      setError("Isi nama produk atau instruksi poster AI terlebih dahulu.");
      return;
    }
    setError("");
    setPosterHint("");
    setPosterLoading(true);
    try {
      // 1. Generate complete finished poster image directly via Nano Banana AI
      const visualPromise = fetch("/api/ai-promo/generate-visual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: productName.trim(),
          headline: headline.trim(),
          price: Number(price || 0),
          promoBadge: promoBadge.trim(),
          promoNote: promoNote.trim(),
          style: aiPosterStyle,
          aspectRatio,
          customInstruction: customInstruction.trim(),
          referenceImageDataUrl: referencePhoto || "",
        }),
      });

      // 2. Simultaneously generate matching caption + hashtags
      const captionPromise = fetch("/api/ai-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId || null,
          product_name: productName.trim() || "Produk Unggulan",
          price: Number(price || 0),
          platform,
          promo_note: promoNote.trim() || customInstruction.trim(),
          tone: "Menarik, modern, dan persuasif",
          poster_theme: aiPosterStyle,
        }),
      });

      const [visRes, capRes] = await Promise.all([visualPromise, captionPromise]);
      const visData = await visRes.json();
      const capData = await capRes.json();

      if (!visRes.ok) {
        setError(visData.error || "Gagal membuat poster AI");
      } else if (visData.imageDataUrl) {
        let finalPosterUrl = visData.imageDataUrl;
        if (visData.isPhotorealistic && !visData.isCompletePoster && visData.posterMeta) {
          finalPosterUrl = await composeZeroTypoPosterPng(visData.imageDataUrl, visData.posterMeta);
        }
        setPosterImageUrl(finalPosterUrl);
        setPosterEngine(visData.imageEngine || "SADEWO Poster AI");
        setPosterPromptUsed(visData.artDirectionPrompt || "");
        if (visData.setupHint) setPosterHint(visData.setupHint);
      }

      if (capRes.ok && capData.content) {
        setResult(capData.content);
        setBestTime(capData.best_post_time || "11:30 WIB");
        setHistory((prev) => [capData.content, ...prev]);
        if (typeof capData.remainingTokens === "number") {
          updateTokenBalance(capData.remainingTokens);
        }
      }
    } catch {
      setError("Gagal terhubung ke server AI. Coba lagi beberapa saat.");
    } finally {
      setPosterLoading(false);
    }
  }

  async function handleGenerateCaptionOnly() {
    setError("");
    setCaptionLoading(true);
    try {
      const res = await fetch("/api/ai-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId || null,
          product_name: productName || "Produk Unggulan",
          price: Number(price || 0),
          platform,
          promo_note: promoNote,
          tone: "Menarik, modern, dan persuasif",
          poster_theme: aiPosterStyle,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal membuat caption AI");
      else {
        setResult(data.content);
        setBestTime(data.best_post_time || "11:30 WIB");
        setHistory((prev) => [data.content, ...prev]);
        if (typeof data.remainingTokens === "number") updateTokenBalance(data.remainingTokens);
      }
    } finally {
      setCaptionLoading(false);
    }
  }

  function handleDownloadPoster() {
    if (!posterImageUrl) return;
    const isSvg = posterImageUrl.startsWith("data:image/svg");
    const isJpeg = posterImageUrl.startsWith("data:image/jpeg");
    const ext = isSvg ? "svg" : isJpeg ? "jpg" : "png";
    const link = document.createElement("a");
    link.href = posterImageUrl;
    link.download = `sadewo-nanobanana-${(productName || "poster")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.${ext}`;
    link.click();
  }

  async function handleSharePoster() {
    if (!posterImageUrl) return;
    const shareText = result
      ? `${result.generated_caption}\n\n${result.generated_hashtags || ""}`
      : `${headline} — ${productName} hanya ${formatRupiah(Number(price || 0))} di ${store?.name || "Toko Kami"}!`;

    try {
      if (navigator.share) {
        const res = await fetch(posterImageUrl);
        const blob = await res.blob();
        const file = new File([blob], "poster-sadewo-ai.png", {
          type: blob.type || "image/png",
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: headline || productName,
            text: shareText,
            files: [file],
          });
          return;
        }
        await navigator.share({ title: headline || productName, text: shareText });
        return;
      }
    } catch {
      // User cancelled share or browser fallback
    }
    navigator.clipboard.writeText(shareText);
    setShareMsg("Caption disalin! Klik Unduh Poster untuk upload ke IG/WA.");
    setTimeout(() => setShareMsg(""), 3000);
  }

  function handleCopyCaption() {
    if (!result) return;
    navigator.clipboard.writeText(`${result.generated_caption}\n\n${result.generated_hashtags || ""}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleGenerateVideoScript() {
    setError("");
    setVideoLoading(true);
    try {
      const res = await fetch("/api/ai-promo/video-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: productName || "Produk Unggulan",
          price: Number(price || 20000),
          promoNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal membuat naskah video");
      else setVideoScript(data.script || null);
    } finally {
      setVideoLoading(false);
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

  return (
    <div className="space-y-6 pb-8">
      {/* Living Emerald Super-App Header Banner */}
      <div className="relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] text-white rounded-3xl p-5 sm:p-6 shadow-lg shadow-[#00B14F]/15 animate-fade-up">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#B8F135]/25 blur-2xl animate-float" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/20 text-white text-[11px] font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#FEF08A]" />
            Studio Poster AI • 0% Typo
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Buat Poster Iklan Siap Upload
          </h1>
          <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-xl">
            Pilih produk atau unggah foto aslimu—AI langsung merancang poster promosi menarik untuk Status WA, Instagram, dan TikTok.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAutopilot7Days}
          disabled={autopilotLoading}
          className="shimmer-btn relative z-10 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#B8F135] hover:bg-[#a6e026] text-[#052E16] font-extrabold text-xs sm:text-sm shadow-md active:scale-95 transition shrink-0 disabled:opacity-60 cursor-pointer"
        >
          {autopilotLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarDays className="w-4 h-4" />}
          Autopilot Jadwal 7 Hari
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Main 2-Column Nano Banana Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Controls */}
        <form
          onSubmit={handleGenerateFullPoster}
          className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-emerald-600" />
              Instruksi Poster AI
            </h2>
            <VoiceMicButton
              onTranscript={(txt) => setCustomInstruction(txt)}
              label="Bicara Ide Poster"
            />
          </div>

          {/* Product picker + Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Pilih Produk Toko
              </label>
              <select
                value={productId}
                onChange={(e) => handleSelectProduct(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-slate-50 focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value="">-- Ketik Manual --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatRupiah(Number(p.sell_price))})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Harga di Poster (Rp)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25000"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Produk
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Contoh: Es Kopi Susu Gula Aren"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Label / Badge Promo
              </label>
              <input
                type="text"
                value={promoBadge}
                onChange={(e) => setPromoBadge(e.target.value)}
                placeholder="PROMO JUMAT BERKAH"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Judul Utama (Headline Poster)
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Ngopi Enak Gak Bikin Kantong Bolong!"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Info Singkat / Promo Tambahan
            </label>
            <input
              type="text"
              value={promoNote}
              onChange={(e) => setPromoNote(e.target.value)}
              placeholder="Beli 2 gratis 1, berlaku khusus hari ini!"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          {/* Custom Creative Direction */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Arahan Gaya Visual Bebas (Ala Nano Banana)
            </label>
            <textarea
              rows={2}
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="Contoh: Gaya iklan kafe kekinian, ada cipratan es batu segar, nuansa hangat sore hari..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          {/* Optional Reference Product Photo (Image-to-Poster) */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Foto Produk Asli (Opsional — Mode Nano Banana)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Upload foto HP produkmu, AI akan menyulapnya jadi poster iklan jadi!
                  </p>
                </div>
              </div>
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 text-xs font-semibold text-slate-700 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {referencePhoto ? "Ganti" : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReferencePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
            {referencePhoto && (
              <div className="mt-3 flex items-center gap-3 bg-white p-2 rounded-lg border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={referencePhoto}
                  alt="Referensi produk"
                  className="w-12 h-12 rounded-md object-cover border border-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-emerald-700">
                    Foto produk asli siap digabung AI
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Nano Banana akan mempertahankan bentuk asli produkmu
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReferencePhoto(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                  title="Hapus foto referensi"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Style Pills */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Gaya Desain Poster AI
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AI_POSTER_STYLES.map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setAiPosterStyle(st.key)}
                  className={`text-left px-3 py-2 rounded-xl border text-xs transition ${
                    aiPosterStyle === st.key
                      ? "border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <div className="truncate">{st.label}</div>
                  <div className="text-[10px] text-slate-500 font-normal">{st.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio + Platform */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Ukuran Poster
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {ASPECT_RATIOS.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setAspectRatio(r.key)}
                    className={`py-2 px-2 rounded-xl border text-center transition ${
                      aspectRatio === r.key
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-xs font-bold">{r.label}</div>
                    <div className="text-[10px] opacity-80">{r.sub}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Target Caption
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["instagram", "tiktok", "whatsapp"] as const).map((pl) => (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => setPlatform(pl)}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-semibold capitalize transition ${
                      platform === pl
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {pl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary CTA */}
          <button
            type="submit"
            disabled={posterLoading}
            className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {posterLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Nano Banana AI sedang melukis poster jadimu...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Buat Poster Jadi dengan AI (Nano Banana)
              </>
            )}
          </button>
        </form>

        {/* Right: Pure Finished AI Poster Preview & Share */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  Hasil Poster Jadi AI
                </h2>
                {posterEngine && (
                  <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                    Engine: {posterEngine}
                  </p>
                )}
              </div>
              {posterImageUrl && (
                <button
                  type="button"
                  onClick={() => handleGenerateFullPoster()}
                  disabled={posterLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${posterLoading ? "animate-spin" : ""}`} />
                  Variasi Lain
                </button>
              )}
            </div>

            {posterHint && (
              <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                <strong>Info Aktivasi Nano Banana:</strong> {posterHint}
              </div>
            )}

            {/* Pure AI Poster Stage */}
            <div className="rounded-2xl bg-[#E5E7EB] hairline p-4 overflow-hidden flex items-center justify-center min-h-[420px] relative">
              {posterLoading ? (
                <div className="text-center p-8 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    AI sedang merancang poster iklan utuh...
                  </p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Menyusun pencahayaan produk, komposisi warna, tipografi headline, dan badge harga secara otomatis.
                  </p>
                </div>
              ) : posterImageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={posterImageUrl}
                  alt="Poster Iklan AI SADEWO"
                  className="w-full h-auto max-h-[620px] object-contain"
                />
              ) : (
                <div className="text-center p-8 space-y-3 max-w-sm">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Poster 100% Dikerjakan AI
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Pilih produk di sebelah kiri (atau upload foto asli dari HP), lalu klik{" "}
                    <strong>Buat Poster Jadi dengan AI</strong>. Hasilnya langsung berupa gambar poster jadi siap upload tanpa perlu edit manual.
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {posterImageUrl && (
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPoster}
                  className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  Unduh Poster Jadi
                </button>
                <button
                  type="button"
                  onClick={handleSharePoster}
                  className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Share2 className="w-4 h-4" />
                  Share ke WA / IG
                </button>
              </div>
            )}
            {shareMsg && (
              <p className="mt-2 text-xs text-emerald-700 font-medium text-center">{shareMsg}</p>
            )}
            {posterPromptUsed && (
              <details className="mt-3 text-xs text-slate-500">
                <summary className="cursor-pointer font-semibold text-slate-600 hover:text-slate-900">
                  Lihat Arahan Art Director AI
                </summary>
                <p className="mt-1.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200 leading-relaxed">
                  {posterPromptUsed}
                </p>
              </details>
            )}
          </div>

          {/* Matching Caption & Hashtags Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Caption & Hashtag Siap Posting</h3>
                {bestTime && (
                  <p className="text-xs text-emerald-700 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5" /> Jam posting terbaik: {bestTime}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateCaptionOnly}
                  disabled={captionLoading}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  {captionLoading ? "Menulis..." : "Tulis Ulang"}
                </button>
                {result && (
                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Disalin!" : "Salin"}
                  </button>
                )}
              </div>
            </div>
            {result ? (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {result.generated_caption}
                {result.generated_hashtags && (
                  <div className="mt-2 text-emerald-700 font-medium text-xs">
                    {result.generated_hashtags}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Caption promosi dan hashtag otomatis ikut dibuat saat kamu menekan tombol Buat Poster Jadi.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* AI Video Script Director (Reels / TikTok) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Clapperboard className="w-4 h-4 text-emerald-600" />
              Sutradara Naskah Video Reels / TikTok (15 Detik)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Buat storyboard video singkat lengkap dengan hook, teks layar, dan voiceover untuk produk yang sama.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateVideoScript}
            disabled={videoLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-60"
          >
            {videoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Clapperboard className="w-3.5 h-3.5" />}
            Buat Naskah Video AI
          </button>
        </div>

        {videoScript && (
          <div className="space-y-3 pt-2">
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
              <strong>Hook 3 Detik Pertama:</strong> {videoScript.hook_text}
              <div className="mt-1 text-emerald-800">
                <strong>Saran Musik/Backsound:</strong> {videoScript.backsound_tip}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {videoScript.scenes?.map((sc, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="font-bold text-slate-900">{sc.time}</div>
                  <div>
                    <span className="text-slate-500">Visual:</span> {sc.shot}
                  </div>
                  <div>
                    <span className="text-slate-500">Teks Layar:</span>{" "}
                    <span className="font-semibold text-emerald-700">{sc.overlay_text}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Voiceover:</span> &ldquo;{sc.voiceover}&rdquo;
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Autopilot 7-Day Content Calendar */}
      {autopilotPlan.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-emerald-600" />
            Jadwal Konten Autopilot 7 Hari
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {autopilotPlan.map((d, i) => (
              <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{d.day}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                    {d.platform} • {d.post_time}
                  </span>
                </div>
                <div className="font-semibold text-slate-800">{d.headline}</div>
                <p className="text-slate-600 leading-relaxed">{d.caption}</p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`${d.caption}\n\n${d.hashtags || ""}`);
                    setCopiedDay(d.day);
                    setTimeout(() => setCopiedDay(null), 2000);
                  }}
                  className="text-emerald-700 font-semibold hover:underline"
                >
                  {copiedDay === d.day ? "Tersalin!" : "Salin Caption"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent History */}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 text-sm">Riwayat Promosi Terakhir</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {history.slice(0, 4).map((item) => (
              <div key={item.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 truncate">{item.poster_headline}</span>
                  <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                    {item.platform}
                  </span>
                </div>
                <p className="text-slate-600 line-clamp-2">{item.generated_caption}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
