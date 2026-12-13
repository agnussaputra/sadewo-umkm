export interface GeneratedImageResult {
  imageDataUrl: string;
  engine: string;
  isPhotorealistic: boolean;
  isCompletePoster: boolean;
  setupHint?: string;
}

export interface FullPosterOptions {
  prompt: string;
  cleanBackdropPrompt?: string;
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
    if (msg) return String(msg).slice(0, 120);
  } catch {
    // ignore
  }
  return rawText.replace(/\s+/g, " ").trim().slice(0, 120);
}

function cleanEnv(val?: string): string {
  return (val || "").trim().replace(/^["']|["']$/g, "");
}

// Cloudflare Workers AI FLUX.2 (Multi-Reference Image-to-Image Editing: mempertahankan produk asli & mengubah pencahayaan + latar jadi studio iklan!)
async function tryCloudflareFlux2Edit(
  cfAccount: string,
  cfToken: string,
  editPrompt: string,
  aspectRatio: "4:5" | "9:16" | "1:1",
  referenceImageBase64: string,
  referenceMimeType: string,
  diagnostics: string[]
): Promise<GeneratedImageResult | null> {
  const width = aspectRatio === "1:1" ? 1024 : 768;
  const height = aspectRatio === "9:16" ? 1344 : aspectRatio === "1:1" ? 1024 : 960;

  const imgBytes = Buffer.from(referenceImageBase64, "base64");
  const ext = referenceMimeType.includes("png") ? "png" : "jpg";

  const models = [
    { id: "@cf/black-forest-labs/flux-2-klein-4b", label: "Cloudflare FLUX.2 AI Photo Editor + Tipografi Anti-Typo" },
    { id: "@cf/black-forest-labs/flux-2-klein-9b", label: "Cloudflare FLUX.2 9B Photo Editor + Tipografi Anti-Typo" },
    { id: "@cf/black-forest-labs/flux-2-dev", label: "Cloudflare FLUX.2 Dev Studio Editor + Tipografi Anti-Typo" },
  ];

  for (const m of models) {
    try {
      const fd = new FormData();
      fd.append("prompt", editPrompt.slice(0, 1200));
      fd.append("width", String(width));
      fd.append("height", String(height));
      fd.append("input_image_0", new Blob([imgBytes], { type: referenceMimeType || "image/jpeg" }), `product.${ext}`);

      const cfRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${cfAccount}/ai/run/${m.id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cfToken}`,
          },
          body: fd,
        }
      );

      if (cfRes.ok) {
        const contentType = (cfRes.headers.get("content-type") || "").toLowerCase();
        if (contentType.includes("application/json")) {
          const cfData = await cfRes.json();
          const b64 = cfData?.result?.image;
          if (b64) {
            return {
              imageDataUrl: `data:image/jpeg;base64,${b64}`,
              engine: m.label,
              isPhotorealistic: true,
              isCompletePoster: false,
            };
          }
          diagnostics.push(`CF ${m.id}: JSON tanpa image`);
        } else {
          const arrBuf = await cfRes.arrayBuffer();
          if (arrBuf.byteLength > 1000) {
            const mime = contentType.startsWith("image/") ? contentType.split(";")[0] : "image/png";
            return {
              imageDataUrl: `data:${mime};base64,${Buffer.from(arrBuf).toString("base64")}`,
              engine: m.label,
              isPhotorealistic: true,
              isCompletePoster: false,
            };
          }
        }
      } else {
        const errTxt = await cfRes.text().catch(() => "");
        diagnostics.push(`CF ${m.id} (HTTP ${cfRes.status}): ${summarizeError(errTxt)}`);
      }
    } catch (err) {
      diagnostics.push(`CF ${m.id}: gagal koneksi`);
      console.error(`CF FLUX.2 edit error (${m.id}):`, err);
    }
  }

  return null;
}

async function tryCloudflareTextToImage(
  cfAccount: string,
  cfToken: string,
  prompt: string,
  diagnostics: string[]
): Promise<GeneratedImageResult | null> {
  try {
    const cfRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${cfAccount}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: prompt.slice(0, 1200), steps: 4 }),
      }
    );

    if (cfRes.ok) {
      const cfData = await cfRes.json();
      const b64 = cfData?.result?.image;
      if (b64) {
        return {
          imageDataUrl: `data:image/jpeg;base64,${b64}`,
          engine: "Cloudflare Workers AI (FLUX.1) + Tipografi Anti-Typo",
          isPhotorealistic: true,
          isCompletePoster: false,
        };
      }
    } else {
      const errTxt = await cfRes.text().catch(() => "");
      diagnostics.push(`Cloudflare FLUX.1 (HTTP ${cfRes.status}): ${summarizeError(errTxt)}`);
    }
  } catch (err) {
    diagnostics.push("Cloudflare FLUX.1: gagal koneksi");
    console.error("Cloudflare FLUX.1 error:", err);
  }
  return null;
}

export async function generateFullPosterAI(
  opts: FullPosterOptions
): Promise<GeneratedImageResult> {
  const aspectRatio = opts.aspectRatio || "4:5";
  const diagnostics: string[] = [];

  const cfAccount = cleanEnv(process.env.CLOUDFLARE_ACCOUNT_ID);
  const cfToken = cleanEnv(process.env.CLOUDFLARE_API_TOKEN);
  const geminiKey = cleanEnv(process.env.GEMINI_API_KEY);
  const cleanPrompt = opts.cleanBackdropPrompt || opts.prompt;

  // 1A. JIKA USER UPLOAD FOTO PRODUK ASLI + CLOUDFLARE AKTIF:
  // Edit foto produk asli tersebut dengan Cloudflare FLUX.2 (ubah latar & pencahayaan jadi studio komersial, pertahankan bentuk/kemasan produk asli dari image 0!)
  if (opts.referenceImageBase64 && opts.referenceMimeType && cfAccount && cfToken) {
    const editPrompt = `Commercial still life product photography. Place only the main product item from image 0 neatly on a clean wooden tabletop in a warm, softly lit studio cafe background. Remove any hands, people, and messy clutter from the background. Keep the product container and colors faithful, professional softbox lighting, shallow depth of field, no people, no text, no letters, no watermark.`;
    const cfEdit = await tryCloudflareFlux2Edit(
      cfAccount,
      cfToken,
      editPrompt,
      aspectRatio,
      opts.referenceImageBase64,
      opts.referenceMimeType,
      diagnostics
    );
    if (cfEdit) return cfEdit;
  }

  // 1B. JIKA TIDAK UPLOAD FOTO + CLOUDFLARE AKTIF:
  // Generate studio product photography murni tanpa teks via FLUX.1
  if (!opts.referenceImageBase64 && cfAccount && cfToken) {
    const cfResult = await tryCloudflareTextToImage(cfAccount, cfToken, cleanPrompt, diagnostics);
    if (cfResult) return cfResult;
  }

  // 2. Google Gemini Nano Banana Native Image Generation (mendukung full-poster + reference photo jika billing AI Studio aktif)
  if (geminiKey) {
    const nanoBananaModels = [
      { id: "gemini-2.5-flash-image", label: "Google Gemini Nano Banana (2.5 Flash Image)", useImageConfig: true },
      { id: "gemini-3.1-flash-image-preview", label: "Google Gemini Nano Banana 2 (3.1 Flash Image)", useImageConfig: true },
      { id: "gemini-2.0-flash-exp-image-generation", label: "Google Gemini 2.0 Flash Image", useImageConfig: false },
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
        } else {
          const errTxt = await res.text().catch(() => "");
          diagnostics.push(`Gemini ${model.id} (HTTP ${res.status}): ${summarizeError(errTxt)}`);
        }
      } catch {
        diagnostics.push(`Gemini ${model.id}: gagal koneksi`);
      }
    }
  }

  // 3. Fallback aman jika user upload foto produk asli & semua model edit AI sedang sibuk/limit:
  // Tetap gunakan foto produk asli + studio tipografi anti-typo (bukan gambar acak!)
  if (opts.referenceImageBase64 && opts.referenceMimeType) {
    return {
      imageDataUrl: `data:${opts.referenceMimeType};base64,${opts.referenceImageBase64}`,
      engine: "Foto Produk Asli + Studio Tipografi Anti-Typo SADEWO",
      isPhotorealistic: true,
      isCompletePoster: false,
      setupHint: diagnostics[0] ? `Catatan Edit AI: ${diagnostics[0]}` : undefined,
    };
  }

  // 4. Fallback preview SVG dengan diagnostik lengkap
  const allDiag = diagnostics.slice(0, 3).join(" • ");
  return {
    imageDataUrl: makeFallbackPosterSvg(opts),
    engine: "Mode Preview Cadangan",
    isPhotorealistic: false,
    isCompletePoster: false,
    setupHint: `Diagnostik Server: ${allDiag || "Belum ada API key gambar yang aktif"}`,
  };
}

export async function generatePosterVisual(
  englishPrompt: string,
  styleKey = "cafe_editorial"
): Promise<GeneratedImageResult> {
  return generateFullPosterAI({ prompt: englishPrompt, styleKey, aspectRatio: "4:5" });
}
