export interface GeneratedPromoResult {
  headline: string;
  subheadline: string;
  cta: string;
  caption: string;
  hashtags: string;
  best_post_time: string;
  aiEngine?: string;
}

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_AUDIO_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

export function isGroqConfigured(): boolean {
  const apiKey = process.env.GROQ_API_KEY || "";
  return Boolean(apiKey && !apiKey.includes("isi_api_key") && apiKey.length > 10);
}


async function callGeminiTextFallback(
  systemPrompt: string,
  userPrompt: string,
  jsonMode = false
): Promise<{ text: string | null; modelUsed: string | null }> {
  const geminiKey = process.env.GEMINI_API_KEY || "";
  if (!geminiKey || geminiKey.length < 10) return { text: null, modelUsed: null };
  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.7,
              ...(jsonMode ? { responseMimeType: "application/json" } : {}),
            },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
        if (txt) return { text: txt, modelUsed: `Google Gemini (${model})` };
      }
    } catch (err) {
      console.error(`Gemini text fallback error (${model}):`, err);
    }
  }
  return { text: null, modelUsed: null };
}

export async function callGroqChatWithMeta(
  systemPrompt: string,
  userPrompt: string,
  jsonMode = false
): Promise<{ text: string | null; modelUsed: string | null }> {
  if (!isGroqConfigured()) {
    return callGeminiTextFallback(systemPrompt, userPrompt, jsonMode);
  }

  const apiKey = process.env.GROQ_API_KEY!;
  const primaryModel = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  const candidateModels = Array.from(
    new Set([primaryModel, "llama-3.3-70b-versatile", "openai/gpt-oss-20b", "llama-3.1-8b-instant"])
  );

  for (const model of candidateModels) {
    const body: Record<string, unknown> = {
      model,
      temperature: 0.7,
      max_tokens: 1300,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };

    if (jsonMode) {
      body.response_format = { type: "json_object" };
    }

    try {
      const res = await fetch(GROQ_CHAT_URL, {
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

  return callGeminiTextFallback(systemPrompt, userPrompt, jsonMode);
}

export async function callGroqChat(
  systemPrompt: string,
  userPrompt: string,
  jsonMode = false
): Promise<string | null> {
  const { text } = await callGroqChatWithMeta(systemPrompt, userPrompt, jsonMode);
  return text;
}

export async function callGroqVisionWithMeta(
  systemPrompt: string,
  userPrompt: string,
  imageDataUrl: string,
  jsonMode = false
): Promise<{ text: string | null; modelUsed: string | null }> {
  if (!isGroqConfigured()) {
    return { text: null, modelUsed: null };
  }

  const apiKey = process.env.GROQ_API_KEY!;
  const visionModels = Array.from(
    new Set([
      process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b",
      "meta-llama/llama-4-scout-17b-16e-instruct",
      "llama-3.2-11b-vision-preview",
    ])
  );

  for (const model of visionModels) {
    const body: Record<string, unknown> = {
      model,
      temperature: 0.3,
      max_tokens: 1400,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: userPrompt },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
    };

    if (jsonMode) {
      body.response_format = { type: "json_object" };
    }

    try {
      const res = await fetch(GROQ_CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        console.error(`Groq Vision error (${model}):`, res.status);
        continue;
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content?.trim() || null;
      if (content) {
        return { text: content, modelUsed: model };
      }
    } catch (err) {
      console.error(`Groq Vision fetch error (${model}):`, err);
    }
  }

  return { text: null, modelUsed: null };
}

export async function callGroqWhisper(
  audioBuffer: ArrayBuffer,
  filename = "voice.webm",
  mimeType = "audio/webm"
): Promise<{ transcript: string | null; modelUsed: string | null }> {
  if (!isGroqConfigured()) {
    return { transcript: null, modelUsed: null };
  }

  const apiKey = process.env.GROQ_API_KEY!;
  const models = ["whisper-large-v3-turbo", "whisper-large-v3"];

  for (const model of models) {
    try {
      const form = new FormData();
      const blob = new Blob([audioBuffer], { type: mimeType });
      form.append("file", blob, filename);
      form.append("model", model);
      form.append("language", "id");
      form.append("response_format", "json");

      const res = await fetch(GROQ_AUDIO_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: form,
      });

      if (!res.ok) {
        console.error(`Groq Whisper error (${model}):`, res.status);
        continue;
      }

      const data = await res.json();
      if (data?.text) {
        return { transcript: String(data.text).trim(), modelUsed: model };
      }
    } catch (err) {
      console.error(`Groq Whisper fetch error (${model}):`, err);
    }
  }

  return { transcript: null, modelUsed: null };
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
        subheadline: String(
          parsed.subheadline || `Cuma Rp${params.price.toLocaleString("id-ID")} di ${params.storeName}`
        ),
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
