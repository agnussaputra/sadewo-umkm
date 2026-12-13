export const maxDuration = 60;

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { callGroqChatWithMeta } from "@/lib/groq";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const preference = String(body.preference || body.query || "").trim();

    if (!preference) {
      return NextResponse.json({ error: "Tulis atau ucapkan apa yang sedang kamu cari" }, { status: 400 });
    }

    const storeRes = await query<{ id: string; name: string; category: string }>(
      "SELECT id, name, category FROM stores WHERE slug = $1 LIMIT 1",
      [slug]
    );
    const store = storeRes.rows[0];
    if (!store) {
      return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
    }

    const prodRes = await query<{
      id: string;
      name: string;
      category: string;
      sell_price: string;
      stock_qty: number;
      unit: string;
    }>(
      `SELECT id, name, category, sell_price, stock_qty, unit
       FROM products
       WHERE store_id = $1 AND is_active = true AND stock_qty > 0
       ORDER BY stock_qty DESC
       LIMIT 20`,
      [store.id]
    );

    if (prodRes.rows.length === 0) {
      return NextResponse.json({ error: "Saat ini belum ada produk yang ready di toko ini." }, { status: 400 });
    }

    const catalogJson = JSON.stringify(
      prodRes.rows.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: Number(p.sell_price),
        stock: p.stock_qty,
        unit: p.unit,
      }))
    );

    const sysPrompt = `Kamu adalah Asisten Belanja AI ramah di toko "${store.name}" (${store.category}).
Berdasarkan permintaan pembeli dan daftar produk READY, pilihkan maksimal 3 produk paling cocok.
WAJIB balas JSON valid dengan key:
- greeting: 1-2 kalimat ramah bahasa Indonesia menjelaskan kenapa pilihan ini cocok
- recommendedIds: array string berisi ID produk persis dari katalog (1 sampai 3 item)`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(
      sysPrompt,
      `Permintaan pembeli: "${preference}"\nKatalog Ready:\n${catalogJson}`,
      true
    );

    let greeting = `Ini rekomendasi terbaik dari ${store.name} yang paling pas dengan keinginanmu hari ini!`;
    let recommendedIds: string[] = prodRes.rows.slice(0, 2).map((p) => p.id);

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.greeting) greeting = String(parsed.greeting);
        if (Array.isArray(parsed.recommendedIds) && parsed.recommendedIds.length > 0) {
          const validSet = new Set(prodRes.rows.map((p) => p.id));
          const filtered = parsed.recommendedIds.map(String).filter((id: string) => validSet.has(id));
          if (filtered.length > 0) recommendedIds = filtered;
        }
      } catch {
        // fallback used
      }
    }

    return NextResponse.json({
      greeting,
      recommendedIds,
      recommendedProductIds: recommendedIds,
      aiEngine: modelUsed ? `Groq AI Shopper (${modelUsed})` : "Asisten Pintar SADEWO",
    });
  } catch (err) {
    console.error("ai-shopper error:", err);
    return NextResponse.json({ error: "Gagal memproses rekomendasi belanja AI" }, { status: 500 });
  }
}
