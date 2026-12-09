import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { productSchema } from "@/lib/validators";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [productsRes, forecastRes, txRes] = await Promise.all([
    query(
      `SELECT id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit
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

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data produk tidak valid" }, { status: 400 });
    }

    const d = parsed.data;
    const res = await query(
      `INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [session.storeId, d.sku.toUpperCase(), d.name, d.category, d.cost_price, d.sell_price, d.stock_qty, d.min_stock_alert, d.unit]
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

  try {
    const body = await req.json();
    const productId = String(body.product_id || "");
    const addQty = Math.max(1, parseInt(String(body.add_qty || "10"), 10) || 10);

    if (!productId) {
      return NextResponse.json({ error: "ID produk tidak valid" }, { status: 400 });
    }

    const res = await query(
      `UPDATE products
       SET stock_qty = stock_qty + $1, updated_at = NOW()
       WHERE id = $2 AND store_id = $3
       RETURNING id, name, stock_qty, unit`,
      [addQty, productId, session.storeId]
    );

    if (!res.rows[0]) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      message: `Stok ${res.rows[0].name} ditambah +${addQty} ${res.rows[0].unit} (Total: ${res.rows[0].stock_qty})`,
      product: res.rows[0],
    });
  } catch (err) {
    console.error("inventory PATCH error:", err);
    return NextResponse.json({ error: "Gagal menambah stok" }, { status: 500 });
  }
}
