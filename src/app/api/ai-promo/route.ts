export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { aiPromoSchema } from "@/lib/validators";
import { generatePromoContent } from "@/lib/groq";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [contentsRes, productsRes] = await Promise.all([
    query(
      `SELECT id, platform, generated_caption, generated_hashtags, poster_headline,
              poster_subheadline, poster_cta, poster_theme, status, created_at
       FROM ai_contents WHERE store_id = $1 ORDER BY created_at DESC LIMIT 12`,
      [session.storeId]
    ),
    query(
      "SELECT id, name, sell_price, category FROM products WHERE store_id = $1 AND is_active = TRUE ORDER BY name ASC",
      [session.storeId]
    ),
  ]);

  return NextResponse.json({
    history: contentsRes.rows,
    products: productsRes.rows,
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const store = await getActiveStore(session.storeId);
    if (!store) return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });

    if (store.subscription_plan === "free" && store.ai_token_balance <= 0) {
      return NextResponse.json(
        { error: "Kuota gratis 10 konten AI bulan ini habis. Silakan Top-Up Token Rp25rb atau Upgrade Pro Rp149rb." },
        { status: 402 }
      );
    }

    const body = await req.json();
    const parsed = aiPromoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Input tidak valid" }, { status: 400 });
    }

    const d = parsed.data;
    const generated = await generatePromoContent({
      storeName: store.name,
      productName: d.product_name,
      price: d.price,
      platform: d.platform,
      promoNote: d.promo_note,
      tone: d.tone,
    });

    const saved = await query(
      `INSERT INTO ai_contents (
         store_id, product_id, platform, content_type, prompt_input,
         generated_caption, generated_hashtags, poster_headline,
         poster_subheadline, poster_cta, poster_theme, status, tokens_used
       )
       VALUES ($1, $2, $3, 'poster', $4, $5, $6, $7, $8, $9, $10, 'draft', 1)
       RETURNING *`,
      [
        session.storeId,
        d.product_id || null,
        d.platform,
        d.promo_note,
        generated.caption,
        generated.hashtags,
        generated.headline,
        generated.subheadline,
        generated.cta,
        d.poster_theme,
      ]
    );

    const updatedStore = await query<{ ai_token_balance: number }>(
      `UPDATE stores
       SET ai_token_balance = GREATEST(0, ai_token_balance - 1), updated_at = NOW()
       WHERE id = $1 RETURNING ai_token_balance`,
      [session.storeId]
    );

    return NextResponse.json({
      content: saved.rows[0],
      best_post_time: generated.best_post_time,
      remainingTokens: updatedStore.rows[0]?.ai_token_balance ?? 0,
    });
  } catch (err) {
    console.error("ai-promo error:", err);
    return NextResponse.json({ error: "Gagal membuat iklan AI" }, { status: 500 });
  }
}
