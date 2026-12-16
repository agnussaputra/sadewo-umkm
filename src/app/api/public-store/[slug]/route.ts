import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  await ensureCommerceSchema();
  try {
    const { slug } = await context.params;
    const storeRes = await query<{
      id: string;
      name: string;
      slug: string;
      category: string;
      whatsapp_number: string | null;
      city: string | null;
    }>(
      `SELECT id, name, slug, category, whatsapp_number, city
       FROM stores
       WHERE slug = $1
       LIMIT 1`,
      [slug]
    );

    const store = storeRes.rows[0];
    if (!store) {
      return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
    }

    const prodRes = await query<{
      id: string;
      sku: string;
      name: string;
      category: string;
      sell_price: string;
      stock_qty: number;
      unit: string;
      image_url: string | null;
    }>(
      `SELECT id, sku, name, category, sell_price, stock_qty, unit, image_url
       FROM products
       WHERE store_id = $1 AND is_active = true
       ORDER BY stock_qty DESC, name ASC`,
      [store.id]
    );

    return NextResponse.json({
      store,
      products: prodRes.rows.map((p) => ({
        ...p,
        sell_price: Number(p.sell_price),
      })),
    });
  } catch (err) {
    console.error("public-store GET error:", err);
    return NextResponse.json({ error: "Gagal memuat etalase toko" }, { status: 500 });
  }
}
