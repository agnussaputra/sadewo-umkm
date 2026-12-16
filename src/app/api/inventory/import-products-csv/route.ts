import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

interface IncomingProduct {
  name: string;
  category?: string;
  costPrice?: number;
  sellPrice?: number;
  stockQty?: number;
  unit?: string;
  imageUrl?: string;
}

function makeSku(name: string, index: number): string {
  const clean = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 5)
    .padEnd(3, "X");
  return `${clean}-${Date.now().toString().slice(-4)}${index}`;
}

function cleanCsvImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://") || trimmed.startsWith("/")) {
    return trimmed.slice(0, 1000);
  }
  return null;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();

  try {
    const body = await req.json();
    const rawItems: IncomingProduct[] = Array.isArray(body.items) ? body.items : [];

    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Tidak ada baris produk yang valid untuk diimpor." }, { status: 400 });
    }

    const limitItems = rawItems.slice(0, 300);
    let createdCount = 0;
    let updatedCount = 0;

    for (let i = 0; i < limitItems.length; i++) {
      const it = limitItems[i];
      const name = String(it.name || "").trim().slice(0, 120);
      if (!name) continue;

      const sellPrice = Math.max(0, Math.round(Number(it.sellPrice) || 0));
      const rawCost = Number(it.costPrice);
      const costPrice =
        Number.isFinite(rawCost) && rawCost > 0
          ? Math.round(rawCost)
          : Math.round(sellPrice * 0.7);
      const stockQty = Math.max(0, Math.round(Number(it.stockQty ?? 10)));
      const category = String(it.category || "Umum").trim().slice(0, 40) || "Umum";
      const unit = String(it.unit || "pcs").trim().slice(0, 20) || "pcs";
      const imageUrl = cleanCsvImageUrl(it.imageUrl);

      const existing = await query<{ id: string }>(
        `SELECT id FROM products
         WHERE store_id = $1 AND LOWER(TRIM(name)) = LOWER($2)
         LIMIT 1`,
        [session.storeId, name]
      );

      if (existing.rows[0]) {
        await query(
          `UPDATE products
           SET category = $1,
               cost_price = $2,
               sell_price = $3,
               stock_qty = $4,
               unit = $5,
               image_url = COALESCE($6, image_url),
               is_active = TRUE,
               updated_at = NOW()
           WHERE id = $7`,
          [category, costPrice, sellPrice, stockQty, unit, imageUrl, existing.rows[0].id]
        );
        updatedCount++;
      } else {
        await query(
          `INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, unit, image_url, is_active)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)`,
          [session.storeId, makeSku(name, i), name, category, costPrice, sellPrice, stockQty, unit, imageUrl]
        );
        createdCount++;
      }
    }

    const totalProcessed = createdCount + updatedCount;
    return NextResponse.json({
      ok: true,
      createdCount,
      updatedCount,
      message: `Berhasil! ${createdCount} produk baru masuk ke Etalase & ${updatedCount} produk diperbarui (total ${totalProcessed} produk).`,
    });
  } catch (err) {
    console.error("import-products-csv error:", err);
    return NextResponse.json({ error: "Gagal mengimpor produk dari CSV" }, { status: 500 });
  }
}
