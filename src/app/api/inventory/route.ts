import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { productSchema } from "@/lib/validators";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

function sanitizeImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    // Cap data URL length at ~600KB to keep Postgres rows snappy
    if (trimmed.length > 650_000) return null;
    return trimmed;
  }
  return null;
}

function generateAutoSku(name: string): string {
  const clean = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4)
    .padEnd(3, "X");
  return `${clean}-${Date.now().toString().slice(-4)}`;
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();

  const [productsRes, forecastRes, txRes] = await Promise.all([
    query(
      `SELECT id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit, image_url
       FROM products WHERE store_id = $1 AND is_active = TRUE ORDER BY created_at DESC`,
      [session.storeId]
    ),
    query(
      `SELECT * FROM v_store_stock_forecast WHERE store_id = $1
       ORDER BY recommended_restock_qty DESC, stock_qty ASC`,
      [session.storeId]
    ),
    query(
      `SELECT id, channel, invoice_code, total_amount, total_profit, payment_method, source_type, transaction_date
       FROM sales_transactions WHERE store_id = $1 ORDER BY transaction_date DESC LIMIT 15`,
      [session.storeId]
    ),
  ]);

  return NextResponse.json({
    products: productsRes.rows,
    forecast: forecastRes.rows,
    recentTransactions: txRes.rows,
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data produk tidak valid" }, { status: 400 });
    }

    const d = parsed.data;
    const finalSku = (d.sku || "").trim().length >= 2 ? d.sku.trim().toUpperCase() : generateAutoSku(d.name);
    const imageUrl = sanitizeImageUrl(d.image_url);

    const res = await query(
      `INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [session.storeId, finalSku, d.name, d.category, d.cost_price, d.sell_price, d.stock_qty, d.min_stock_alert, d.unit, imageUrl]
    );

    return NextResponse.json({ product: res.rows[0] }, { status: 201 });
  } catch (err: unknown) {
    const pgErr = err as { code?: string };
    if (pgErr?.code === "23505") {
      return NextResponse.json({ error: "Kode SKU sudah dipakai di toko ini" }, { status: 409 });
    }
    console.error("inventory POST error:", err);
    return NextResponse.json({ error: "Gagal menambah produk" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();

  try {
    const body = await req.json();
    const productId = String(body.product_id || body.id || "").trim();

    if (!productId) {
      return NextResponse.json({ error: "ID produk tidak valid" }, { status: 400 });
    }

    // Mode 0: Ganti/hapus foto produk cepat (1-tap dari daftar stok)
    if (body.action === "update_image") {
      const imageUrl = sanitizeImageUrl(body.image_url);
      const res = await query(
        `UPDATE products
         SET image_url = $1, updated_at = NOW()
         WHERE id = $2 AND store_id = $3 AND is_active = TRUE
         RETURNING id, name, image_url`,
        [imageUrl, productId, session.storeId]
      );
      if (!res.rows[0]) {
        return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
      }
      return NextResponse.json({
        message: imageUrl
          ? `Foto produk ${res.rows[0].name} berhasil diperbarui!`
          : `Foto produk ${res.rows[0].name} dihapus.`,
        product: res.rows[0],
      });
    }

    // Mode 1: Edit lengkap data produk (nama, harga modal/jual, stok, kategori, satuan, foto)
    if (body.action === "update") {
      const name = String(body.name || "").trim();
      const category = String(body.category || "Umum").trim();
      const costPrice = Math.max(0, Number(body.cost_price) || 0);
      const sellPrice = Math.max(0, Number(body.sell_price) || 0);
      const stockQty = Math.max(0, Math.round(Number(body.stock_qty) || 0));
      const minStockAlert = Math.max(0, Math.round(Number(body.min_stock_alert ?? 5) || 0));
      const unit = String(body.unit || "pcs").trim();
      const hasImageField = Object.prototype.hasOwnProperty.call(body, "image_url");
      const imageUrl = hasImageField ? sanitizeImageUrl(body.image_url) : undefined;

      if (name.length < 2) {
        return NextResponse.json({ error: "Nama produk minimal 2 karakter" }, { status: 400 });
      }

      const res = hasImageField
        ? await query(
            `UPDATE products
             SET name = $1, category = $2, cost_price = $3, sell_price = $4,
                 stock_qty = $5, min_stock_alert = $6, unit = $7, image_url = $8, updated_at = NOW()
             WHERE id = $9 AND store_id = $10 AND is_active = TRUE
             RETURNING id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit, image_url`,
            [name, category, costPrice, sellPrice, stockQty, minStockAlert, unit, imageUrl ?? null, productId, session.storeId]
          )
        : await query(
            `UPDATE products
             SET name = $1, category = $2, cost_price = $3, sell_price = $4,
                 stock_qty = $5, min_stock_alert = $6, unit = $7, updated_at = NOW()
             WHERE id = $8 AND store_id = $9 AND is_active = TRUE
             RETURNING id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit, image_url`,
            [name, category, costPrice, sellPrice, stockQty, minStockAlert, unit, productId, session.storeId]
          );

      if (!res.rows[0]) {
        return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
      }

      return NextResponse.json({
        message: `Produk ${res.rows[0].name} berhasil diperbarui.`,
        product: res.rows[0],
      });
    }

    // Mode 2: Set stok langsung (misal jadi 0 atau angka koreksi opname)
    if (body.set_qty !== undefined && body.set_qty !== null) {
      const setQty = Math.max(0, Math.round(Number(body.set_qty) || 0));
      const res = await query(
        `UPDATE products
         SET stock_qty = $1, updated_at = NOW()
         WHERE id = $2 AND store_id = $3 AND is_active = TRUE
         RETURNING id, name, stock_qty, unit`,
        [setQty, productId, session.storeId]
      );

      if (!res.rows[0]) {
        return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
      }

      return NextResponse.json({
        message: `Stok ${res.rows[0].name} diatur menjadi ${res.rows[0].stock_qty} ${res.rows[0].unit}.`,
        product: res.rows[0],
      });
    }

    // Mode 3: Tambah / kurangi stok relatif (add_qty bisa positif +10 atau negatif -1)
    const rawDelta = parseInt(String(body.add_qty ?? "10"), 10);
    const delta = Number.isNaN(rawDelta) ? 10 : rawDelta;

    const res = await query(
      `UPDATE products
       SET stock_qty = GREATEST(0, stock_qty + $1), updated_at = NOW()
       WHERE id = $2 AND store_id = $3 AND is_active = TRUE
       RETURNING id, name, stock_qty, unit`,
      [delta, productId, session.storeId]
    );

    if (!res.rows[0]) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }

    const signText = delta >= 0 ? `ditambah +${delta}` : `dikurangi ${Math.abs(delta)}`;
    return NextResponse.json({
      message: `Stok ${res.rows[0].name} ${signText} ${res.rows[0].unit} (Total: ${res.rows[0].stock_qty})`,
      product: res.rows[0],
    });
  } catch (err) {
    console.error("inventory PATCH error:", err);
    return NextResponse.json({ error: "Gagal memperbarui produk atau stok" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    let productId = String(searchParams.get("id") || "").trim();

    if (!productId) {
      const body = await req.json().catch(() => ({}));
      productId = String(body.product_id || body.id || "").trim();
    }

    if (!productId) {
      return NextResponse.json({ error: "ID produk wajib disertakan" }, { status: 400 });
    }

    // Soft-delete (is_active = FALSE) agar riwayat penjualan & struk digital lama tetap utuh
    const res = await query(
      `UPDATE products
       SET is_active = FALSE, updated_at = NOW()
       WHERE id = $1 AND store_id = $2 AND is_active = TRUE
       RETURNING id, name`,
      [productId, session.storeId]
    );

    if (!res.rows[0]) {
      return NextResponse.json({ error: "Produk tidak ditemukan atau sudah dihapus" }, { status: 404 });
    }

    return NextResponse.json({
      message: `Produk "${res.rows[0].name}" berhasil dihapus dari stok & etalase.`,
      deletedId: res.rows[0].id,
    });
  } catch (err) {
    console.error("inventory DELETE error:", err);
    return NextResponse.json({ error: "Gagal menghapus produk" }, { status: 500 });
  }
}
