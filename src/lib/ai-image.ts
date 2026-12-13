export interface GeneratedImageResult {
  imageDataUrl: string;
  engine: string;
  isPhotorealistic: boolean;
  isCompletePoster: boolean;
  setupHint?: string;
}

export interface FullPosterOptions {
  prompt: string;
  aspectRatio?: "4:5" | "9:16" | "1:1";
  styleKey?: string;
  referenceImageBase64?: string;
  referenceMimeType?: string;
  fallbackMeta?: {
    storeName: string;
    productName: string;
    headline: string;
    priceLabel: string;
    promoBadge: string;
    ctaText: string;
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function makeFallbackPosterSvg(opts: FullPosterOptions): string {
  const palettes: Record<string, [string, string, string, string]> = {
    cafe_editorial: ["#1C1917", "#451A03", "#F59E0B", "#FFFBEB"],
    flash_sale_bold: ["#7F1D1D", "#EA580C", "#FDE047", "#FFFFFF"],
    luxury_minimal: ["#09090B", "#1E293B", "#D97706", "#F8FAFC"],
    street_food_vibrant: ["#14532D", "#065F46", "#34D399", "#ECFDF5"],
    pastel_aesthetic: ["#312E81", "#4C1D95", "#F472B6", "#FDF4FF"],
  };
  const [c1, c2, accent, text] = palettes[opts.styleKey || "cafe_editorial"] || palettes.cafe_editorial;
  const isStory = opts.aspectRatio === "9:16";
  const isSquare = opts.aspectRatio === "1:1";
  const w = 1080;
  const h = isStory ? 1920 : isSquare ? 1080 : 1350;

  const meta = opts.fallbackMeta || {
    storeName: "SADEWO UMKM",
    productName: "Produk Unggulan",
    headline: "Promo Spesial Hari Ini",
    priceLabel: "Rp 25.000",
    promoBadge: "PROMO TERBATAS",
    ctaText: "Pesan Sekarang via WhatsApp",
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="35%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <rect width="${w}" height="${h}" fill="url(#glow)"/>
    <rect x="64" y="64" width="${w - 128}" height="${h - 128}" rx="42" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="3"/>
    <text x="108" y="150" fill="${accent}" font-family="sans-serif" font-size="32" font-weight="800" letter-spacing="4">${escapeXml(meta.storeName.toUpperCase().slice(0, 32))}</text>
    <rect x="108" y="184" width="520" height="58" rx="29" fill="${accent}"/>
    <text x="140" y="222" fill="#09090B" font-family="sans-serif" font-size="25" font-weight="800">${escapeXml(meta.promoBadge.slice(0, 30))}</text>
    <text x="108" y="${Math.round(h * 0.52)}" fill="${text}" font-family="sans-serif" font-size="76" font-weight="900">${escapeXml(meta.headline.slice(0, 24))}</text>
    <text x="108" y="${Math.round(h * 0.52) + 84}" fill="#CBD5E1" font-family="sans-serif" font-size="40" font-weight="600">${escapeXml(meta.productName.slice(0, 34))}</text>
    <rect x="108" y="${Math.round(h * 0.68)}" width="380" height="96" rx="24" fill="${accent}"/>
    <text x="148" y="${Math.round(h * 0.68) + 64}" fill="#09090B" font-family="sans-serif" font-size="48" font-weight="900">${escapeXml(meta.priceLabel)}</text>
    <text x="108" y="${h - 135}" fill="#E2E8F0" font-family="sans-serif" font-size="30" font-weight="600">${escapeXml(meta.ctaText.slice(0, 44))}</text>
    <text x="108" y="${h - 90}" fill="${accent}" font-family="sans-serif" font-size="22" font-weight="600">Preview Cadangan • Cek diagnostik AI di atas</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

function summarizeError(rawText: string): string {
  try {
    const parsed = JSON.parse(rawText);
    const msg = parsed?.error?.message || parsed?.errors?.[0]?.message || parsed?.message;
    if (msg) return String(msg).slice(0, 140);
  } catch {
    // ignore
  }
  return rawText.replace(/\s+/g, " ").trim().slice(0, 140);
}

export async function generateFullPosterAI(
  opts: FullPosterOptions
): Promise<GeneratedImageResult> {
  const aspectRatio = opts.aspectRatio || "4:5";
  const diagnostics: string[] = [];

  // 1. PRIMARY ENGINE: Google Gemini Nano Banana Native Image Generation
  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (geminiKey) {
    const nanoBananaModels = [
      { id: "gemini-2.5-flash-image", label: "Google Gemini Nano Banana (2.5 Flash Image)", useImageConfig: true },
      { id: "gemini-3.1-flash-image-preview", label: "Google Gemini Nano Banana 2 (3.1 Flash Image)", useImageConfig: true },
      { id: "gemini-2.0-flash-exp-image-generation", label: "Google Gemini 2.0 Flash Image", useImageConfig: false },
      { id: "gemini-3-pro-image-preview", label: "Google Gemini Nano Banana Pro (3 Pro Image)", useImageConfig: true },
    ];

    const parts: Array<Record<string, unknown>> = [];
    if (opts.referenceImageBase64 && opts.referenceMimeType) {
      parts.push({
        inlineData: {
          mimeType: opts.referenceMimeType,
          data: opts.referenceImageBase64,
        },
      });
    }
    parts.push({ text: opts.prompt });

    for (const model of nanoBananaModels) {
      try {
        const generationConfig: Record<string, unknown> = {
          responseModalities: ["TEXT", "IMAGE"],
        };
        if (model.useImageConfig) {
          generationConfig.imageConfig = { aspectRatio };
        }

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts }],
              generationConfig,
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const resParts = data?.candidates?.[0]?.content?.parts || [];
          for (const p of resParts) {
            const inline = p?.inlineData || p?.inline_data;
            if (inline?.data) {
              const mime = inline.mimeType || inline.mime_type || "image/png";
              return {
                imageDataUrl: `data:${mime};base64,${inline.data}`,
                engine: model.label,
                isPhotorealistic: true,
                isCompletePoster: true,
              };
            }
          }
          diagnostics.push(`Gemini ${model.id}: HTTP 200 tanpa data gambar`);
        } else {
          const errTxt = await res.text().catch(() => "");
          const shortErr = summarizeError(errTxt);
          diagnostics.push(`Gemini ${model.id} (HTTP ${res.status}): ${shortErr}`);
          console.warn(`Nano Banana (${model.id}) HTTP ${res.status}:`, shortErr);
        }
      } catch (err) {
        diagnostics.push(`Gemini ${model.id}: gagal koneksi`);
        console.error(`Nano Banana (${model.id}) error:`, err);
      }
    }

    // Secondary Google fallback: Imagen 3
    try {
      const imagenRatio = aspectRatio === "4:5" ? "3:4" : aspectRatio;
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instances: [{ prompt: opts.prompt }],
            parameters: { sampleCount: 1, aspectRatio: imagenRatio },
          }),
        }
      );
      if (gRes.ok) {
        const gData = await gRes.json();
        const b64 = gData?.predictions?.[0]?.bytesBase64Encoded;
        if (b64) {
          return {
            imageDataUrl: `data:image/png;base64,${b64}`,
            engine: "Google Imagen 3 AI Poster",
            isPhotorealistic: true,
            isCompletePoster: true,
          };
        }
      } else {
        const errTxt = await gRes.text().catch(() => "");
        diagnostics.push(`Imagen 3 (HTTP ${gRes.status}): ${summarizeError(errTxt)}`);
      }
    } catch (err) {
      console.error("Google Imagen 3 fallback error:", err);
    }
  } else {
    diagnostics.push("GEMINI_API_KEY belum terdeteksi di Vercel Environment Variables");
  }

  // 2. Cloudflare Workers AI — FLUX.1-schnell (Free 10,000 Neurons/day, tanpa kartu kredit)
  const cfAccount = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
  const cfToken = (process.env.CLOUDFLARE_API_TOKEN || "").trim();
  if (cfAccount && cfToken) {
    try {
      const cfRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${cfAccount}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cfToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt: opts.prompt,
            num_steps: 6,
          }),
        }
      );
      if (cfRes.ok) {
        const cfData = await cfRes.json();
        const b64 = cfData?.result?.image;
        if (b64) {
          return {
            imageDataUrl: `data:image/jpeg;base64,${b64}`,
            engine: "Cloudflare Workers AI (FLUX.1 Poster)",
            isPhotorealistic: true,
            isCompletePoster: true,
          };
        }
      } else {
        const errTxt = await cfRes.text().catch(() => "");
        diagnostics.push(`Cloudflare FLUX (HTTP ${cfRes.status}): ${summarizeError(errTxt)}`);
      }
    } catch (err) {
      diagnostics.push("Cloudflare FLUX: gagal koneksi");
      console.error("Cloudflare FLUX error:", err);
    }
  }

  // 3. Hugging Face Inference Router — FLUX.1-schnell
  const hfKey = (process.env.HF_API_KEY || "").trim();
  if (hfKey) {
    try {
      const hfRes = await fetch(
        "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${hfKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ inputs: opts.prompt }),
        }
      );
      if (hfRes.ok) {
        const arrBuf = await hfRes.arrayBuffer();
        const b64 = Buffer.from(arrBuf).toString("base64");
        return {
          imageDataUrl: `data:image/jpeg;base64,${b64}`,
          engine: "Hugging Face AI (FLUX.1 Poster)",
          isPhotorealistic: true,
          isCompletePoster: true,
        };
      } else {
        const errTxt = await hfRes.text().catch(() => "");
        diagnostics.push(`HuggingFace FLUX (HTTP ${hfRes.status}): ${summarizeError(errTxt)}`);
      }
    } catch (err) {
      diagnostics.push("HuggingFace FLUX: gagal koneksi");
      console.error("HuggingFace FLUX error:", err);
    }
  }

  // 4. Pollinations API (if API key provided)
  const polKey = (process.env.POLLINATIONS_API_KEY || "").trim();
  if (polKey) {
    try {
      const width = 1024;
      const height = aspectRatio === "9:16" ? 1792 : aspectRatio === "1:1" ? 1024 : 1280;
      const url = `https://gen.pollinations.ai/image/${encodeURIComponent(
        opts.prompt
      )}?model=flux&width=${width}&height=${height}&nologo=true&key=${encodeURIComponent(polKey)}`;
      const pRes = await fetch(url);
      if (pRes.ok) {
        const arrBuf = await pRes.arrayBuffer();
        const b64 = Buffer.from(arrBuf).toString("base64");
        return {
          imageDataUrl: `data:image/jpeg;base64,${b64}`,
          engine: "Pollinations AI Poster",
          isPhotorealistic: true,
          isCompletePoster: true,
        };
      }
    } catch (err) {
      console.error("Pollinations error:", err);
    }
  }

  // 5. Fallback preview dengan pesan diagnostik asli dari server AI!
  const firstReason = diagnostics[0] || "Belum ada API key pembuat gambar yang aktif.";
  const isQuotaError = diagnostics.some((d) => d.includes("HTTP 429") || d.toLowerCase().includes("quota"));
  const actionAdvice = isQuotaError
    ? "Akun Google AI Studio Free Tier membatasi kuota pembuatan gambar (HTTP 429). Solusi gratis tanpa kartu kredit: pasang CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN (Workers AI FLUX.1) di Vercel, atau aktifkan billing di Google AI Studio."
    : geminiKey
    ? "Periksa detail error di bawah. Kamu juga bisa pasang CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN (gratis 10.000 neuron/hari) sebagai mesin poster AI utama."
    : "Pasang GEMINI_API_KEY (atau CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN gratis) di Vercel Environment Variables lalu Redeploy.";

  return {
    imageDataUrl: makeFallbackPosterSvg(opts),
    engine: isQuotaError
      ? "Mode Preview Cadangan (Kuota Gambar Gemini Free Tier Penuh)"
      : "Mode Preview Cadangan",
    isPhotorealistic: false,
    isCompletePoster: false,
    setupHint: `${actionAdvice} | Diagnostik: ${firstReason}`,
  };
}

export async function generatePosterVisual(
  englishPrompt: string,
  styleKey = "cafe_editorial"
): Promise<GeneratedImageResult> {
  return generateFullPosterAI({ prompt: englishPrompt, styleKey, aspectRatio: "4:5" });
}
