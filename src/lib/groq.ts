export interface GeneratedPromoResult {
  headline: string;
  subheadline: string;
  cta: string;
  caption: string;
  hashtags: string;
  best_post_time: string;
  aiEngine?: string;
}

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export function isGroqConfigured(): boolean {
  const apiKey = process.env.GROQ_API_KEY || "";
  return Boolean(apiKey && !apiKey.includes("isi_api_key") && apiKey.length > 10);
}

export async function callGroqChatWithMeta(
  systemPrompt: string,
  userPrompt: string,
  jsonMode = false
): Promise<{ text: string | null; modelUsed: string | null }> {
  if (!isGroqConfigured()) {
    return { text: null, modelUsed: null };
  }

  const apiKey = process.env.GROQ_API_KEY!;
  const primaryModel = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  const candidateModels = Array.from(new Set([primaryModel, "llama-3.3-70b-versatile", "llama-3.1-8b-instant"]));

  for (const model of candidateModels) {
    const body: Record<string, unknown> = {
      model,
      temperature: 0.7,
      max_tokens: 1100,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };

    if (jsonMode) {
      body.response_format = { type: "json_object" };
    }

    try {
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        console.error(`Groq API error (${model}):`, res.status);
        continue;
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content?.trim() || null;
      if (content) {
        return { text: content, modelUsed: model };
      }
    } catch (err) {
      console.error(`Groq fetch error (${model}):`, err);
    }
  }

  return { text: null, modelUsed: null };
}

export async function callGroqChat(
  systemPrompt: string,
  userPrompt: string,
  jsonMode = false
): Promise<string | null> {
  const { text } = await callGroqChatWithMeta(systemPrompt, userPrompt, jsonMode);
  return text;
}

export async function generatePromoContent(params: {
  storeName: string;
  productName: string;
  price: number;
  platform: "instagram" | "tiktok" | "whatsapp";
  promoNote: string;
  tone: string;
}): Promise<GeneratedPromoResult> {
  const systemPrompt = `Kamu adalah asisten pemasaran UMKM Indonesia bernama SADEWO.
Gunakan bahasa Indonesia yang ramah, menarik, singkat, dan langsung mengajak orang beli.
WAJIB balas dalam format JSON valid dengan key persis:
headline, subheadline, cta, caption, hashtags, best_post_time.`;

  const userPrompt = `Toko: ${params.storeName}
Produk: ${params.productName}
Harga: Rp${params.price.toLocaleString("id-ID")}
Platform: ${params.platform}
Gaya bahasa: ${params.tone}
Catatan promo: ${params.promoNote || "Promo spesial hari ini, stok terbatas"}`;

  const { text: raw, modelUsed } = await callGroqChatWithMeta(systemPrompt, userPrompt, true);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      return {
        headline: String(parsed.headline || `${params.productName} Favorit Hari Ini!`),
        subheadline: String(parsed.subheadline || `Cuma Rp${params.price.toLocaleString("id-ID")} di ${params.storeName}`),
        cta: String(parsed.cta || "Pesan Sekarang via WA"),
        caption: String(parsed.caption || ""),
        hashtags: String(parsed.hashtags || "#UMKMIndonesia #PromoHariIni #Sadewo"),
        best_post_time: String(parsed.best_post_time || "11:30 WIB atau 19:00 WIB"),
        aiEngine: `Groq AI (${modelUsed})`,
      };
    } catch {
      // fallback below
    }
  }

  const hargaStr = `Rp${params.price.toLocaleString("id-ID")}`;
  return {
    headline: `${params.productName} Bikin Nagih!`,
    subheadline: `${params.promoNote || "Fresh dibuat tiap hari"} — Mulai ${hargaStr}`,
    cta: "Order Cepat via WhatsApp",
    caption: `Lagi cari ${params.productName} yang mantap hari ini? Di ${params.storeName}, kamu bisa nikmati ${params.productName} cuma ${hargaStr}! ${params.promoNote ? params.promoNote + ". " : ""}Yuk pesan sekarang sebelum kehabisan stok hari ini.`,
    hashtags: `#${params.storeName.replace(/\s+/g, "")} #UMKMIndonesia #JajanEnak #Promo${params.platform.toUpperCase()}`,
    best_post_time: params.platform === "tiktok" ? "18:30 WIB (jam santai)" : "11:30 WIB (jelang makan siang)",
    aiEngine: "Mode Cadangan (Pasang GROQ_API_KEY di Vercel)",
  };
}
