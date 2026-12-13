export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta } from "@/lib/groq";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const magicPrompt = String(body.prompt || "").trim();
    if (!magicPrompt) {
      return NextResponse.json({ error: "Ketik 1 kalimat permintaan poster dulu" }, { status: 400 });
    }

    const [store, productsRes] = await Promise.all([
      getActiveStore(session.storeId),
      query<{ name: string; sell_price: string }>(
        "SELECT name, sell_price FROM products WHERE store_id = $1 AND is_active = TRUE LIMIT 8",
        [session.storeId]
      ),
    ]);

    if (!store) return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
    if (store.subscription_plan === "free" && store.ai_token_balance <= 0) {
      return NextResponse.json({ error: "Kuota token AI habis. Silakan Top-Up atau Upgrade Pro." }, { status: 402 });
    }

    const catalog = productsRes.rows.map((p) => `${p.name} (Rp${Number(p.sell_price)})`).join(", ");

    const systemPrompt = `Kamu adalah AI Creative Director untuk UMKM Indonesia (SADEWO).
Dari 1 kalimat permintaan pemilik toko, rancang SEMUA komponen poster iklan profesional.
WAJIB balas JSON valid dengan key persis:
{
  "productName": "...",
  "price": 25000,
  "promoBadge": "PROMO SPESIAL • HARI INI",
  "headline": "Judul singkat maksimal 6 kata yang sangat menarik",
  "subheadline": "Kalimat pendukung singkat",
  "cta": "Pesan Sekarang via WA →",
  "caption": "Caption lengkap IG/TikTok/WA yang menggoda pembeli",
  "hashtags": "#UMKM #PromoHariIni ...",
  "bestPostTime": "11:30 WIB",
  "template": "emerald_saas|clean_studio|midnight_gold|sunset_promo|indigo_tech"
}`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(
      systemPrompt,
      `Toko: ${store.name} (${store.category}). Katalog: ${catalog || "Umum"}. Permintaan pemilik: "${magicPrompt}"`,
      true
    );

    let design = {
      productName: productsRes.rows[0]?.name || "Produk Unggulan",
      price: Number(productsRes.rows[0]?.sell_price || 25000),
      promoBadge: "PROMO SPESIAL HARI INI",
      headline: "Promo Hemat Bikin Nagih!",
      subheadline: magicPrompt.slice(0, 60),
      cta: "Pesan Sekarang via WA →",
      caption: `Spesial dari ${store.name}! ${magicPrompt}. Yuk langsung pesan sekarang lewat WhatsApp sebelum kehabisan!`,
      hashtags: `#${store.name.replace(/\s+/g, "")} #UMKMIndonesia #PromoHariIni`,
      bestPostTime: "11:30 WIB",
      template: "emerald_saas",
    };

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        design = {
          productName: String(parsed.productName || design.productName),
          price: Number(parsed.price) > 0 ? Number(parsed.price) : design.price,
          promoBadge: String(parsed.promoBadge || design.promoBadge),
          headline: String(parsed.headline || design.headline),
          subheadline: String(parsed.subheadline || design.subheadline),
          cta: String(parsed.cta || design.cta),
          caption: String(parsed.caption || design.caption),
          hashtags: String(parsed.hashtags || design.hashtags),
          bestPostTime: String(parsed.bestPostTime || design.bestPostTime),
          template: ["emerald_saas", "clean_studio", "midnight_gold", "sunset_promo", "indigo_tech"].includes(parsed.template)
            ? parsed.template
            : "emerald_saas",
        };
      } catch {
        // keep fallback
      }
    }

    const saved = await query(
      `INSERT INTO ai_contents (
         store_id, platform, content_type, prompt_input,
         generated_caption, generated_hashtags, poster_headline,
         poster_subheadline, poster_cta, poster_theme, status, tokens_used
       )
       VALUES ($1, 'instagram', 'poster', $2, $3, $4, $5, $6, $7, $8, 'draft', 1)
       RETURNING *`,
      [
        session.storeId,
        magicPrompt,
        design.caption,
        design.hashtags,
        design.headline,
        design.subheadline,
        design.cta,
        design.template,
      ]
    );

    const updatedStore = await query<{ ai_token_balance: number }>(
      "UPDATE stores SET ai_token_balance = GREATEST(0, ai_token_balance - 1), updated_at = NOW() WHERE id = $1 RETURNING ai_token_balance",
      [session.storeId]
    );

    return NextResponse.json({
      design,
      content: saved.rows[0],
      remainingTokens: updatedStore.rows[0]?.ai_token_balance ?? 0,
      aiEngine: modelUsed ? `Groq AI (${modelUsed})` : "Mode Cadangan",
    });
  } catch (err) {
    console.error("ai-promo/magic error:", err);
    return NextResponse.json({ error: "Gagal menjalankan AI Magic Poster" }, { status: 500 });
  }
}
