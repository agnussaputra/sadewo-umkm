export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta, isGroqConfigured } from "@/lib/groq";

interface AiProductItem {
  name: string;
  category: string;
  cost_price: number;
  sell_price: number;
  stock_qty: number;
  unit: string;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const prompt = String(body.prompt || "").trim();
    if (!prompt) {
      return NextResponse.json({ error: "Tulis daftar produk kamu dalam kalimat bebas dulu" }, { status: 400 });
    }

    const systemPrompt = `Kamu adalah AI pencatat katalog UMKM Indonesia (SADEWO).
Ubah kalimat bebas pemilik toko menjadi daftar produk terstruktur.
Jika modal tidak disebutkan, perkirakan 50% dari harga jual. Jika stok tidak disebutkan, isi 20. Jika satuan tidak disebutkan, isi "pcs".
WAJIB balas JSON valid:
{"products":[{"name":"...","category":"Umum","cost_price":10000,"sell_price":20000,"stock_qty":20,"unit":"pcs"}]}`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(systemPrompt, prompt, true);
    let items: AiProductItem[] = [];

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.products)) items = parsed.products;
      } catch {
        // fallback below
      }
    }

    // Fallback parser regex jika Groq belum aktif
    if (items.length === 0) {
      const chunks = prompt.split(/[,\n;]+/).map((c) => c.trim()).filter(Boolean);
      for (const ch of chunks) {
        const priceMatch = ch.match(/(\d+)\s*(rb|ribu|k)?/i);
        const sell = priceMatch
          ? parseInt(priceMatch[1], 10) * (priceMatch[2] ? 1000 : 1)
          : 20000;
        const nameClean = ch.replace(/(\d+\s*(rb|ribu|k)?|modal.*|stok.*|harga.*|jual)/gi, "").trim();
        if (nameClean.length >= 2) {
          items.push({
            name: nameClean,
            category: "Umum",
            cost_price: Math.round(sell * 0.55),
            sell_price: sell,
            stock_qty: 20,
            unit: "pcs",
          });
        }
      }
    }

    if (items.length === 0) {
      return NextResponse.json({ error: "AI belum bisa membaca nama produk. Contoh: Bakso 20rb stok 30 porsi" }, { status: 400 });
    }

    let inserted = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const sku = `AI-${Date.now().toString().slice(-4)}-${i + 1}`;
      await query(
        `INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 5, $8)`,
        [
          session.storeId,
          sku,
          String(it.name || "Produk Baru").slice(0, 150),
          String(it.category || "Umum").slice(0, 70),
          Math.max(0, Number(it.cost_price) || 0),
          Math.max(0, Number(it.sell_price) || 0),
          Math.max(0, Math.round(Number(it.stock_qty) || 20)),
          String(it.unit || "pcs").slice(0, 25),
        ]
      );
      inserted++;
    }

    return NextResponse.json({
      message: `AI berhasil menambahkan ${inserted} produk sekaligus ke katalog toko kamu!`,
      inserted,
      aiEngine: modelUsed ? `Groq AI (${modelUsed})` : isGroqConfigured() ? "Groq AI" : "Smart Parser",
    });
  } catch (err) {
    console.error("ai-add-products error:", err);
    return NextResponse.json({ error: "Gagal menambahkan produk dengan AI" }, { status: 500 });
  }
}
