export interface GeneratedPromoResult {
  headline: string;
  subheadline: string;
  cta: string;
  caption: string;
  hashtags: string;
  best_post_time: string;
}

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export async function callGroqChat(
  systemPrompt: string,
  userPrompt: string,
  jsonMode = false
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey.includes("isi_api_key")) {
    return null;
  }

  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  const body: Record<string, unknown> = {
    model,
    temperature: 0.7,
    max_tokens: 900,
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
      console.error("Groq API error:", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch (err) {
    console.error("Groq fetch error:", err);
    return null;
  }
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

  const raw = await callGroqChat(systemPrompt, userPrompt, true);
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
      };
    } catch {
      // Fallback below
    }
  }

  // Fallback pintar jika GROQ_API_KEY belum diisi
  const hargaStr = `Rp${params.price.toLocaleString("id-ID")}`;
  return {
    headline: `${params.productName} Bikin Nagih!`,
    subheadline: `${params.promoNote || "Fresh dibuat tiap hari"} — Mulai ${hargaStr}`,
    cta: "Order Cepat via WhatsApp",
    caption: `Lagi cari ${params.productName} yang mantap hari ini? Di ${params.storeName}, kamu bisa nikmati ${params.productName} cuma ${hargaStr}! ${params.promoNote ? params.promoNote + ". " : ""}Yuk pesan sekarang sebelum kehabisan stok hari ini.`,
    hashtags: `#${params.storeName.replace(/\s+/g, "")} #UMKMIndonesia #JajanEnak #Promo${params.platform.toUpperCase()}`,
    best_post_time: params.platform === "tiktok" ? "18:30 WIB (jam santai)" : "11:30 WIB (jelang makan siang)",
  };
}
