import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { transactionSchema } from "@/lib/validators";
import { normalizeWaNumber } from "@/lib/format";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = transactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data transaksi tidak valid" }, { status: 400 });
    }

    const d = parsed.data;
    const prodRes = await query<{
      id: string;
      name: string;
      cost_price: string;
      sell_price: string;
      stock_qty: number;
    }>(
      "SELECT id, name, cost_price, sell_price, stock_qty FROM products WHERE id = $1 AND store_id = $2 LIMIT 1",
      [d.product_id, session.storeId]
    );

    const product = prodRes.rows[0];
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }

    const unitPrice = Number(product.sell_price);
    const unitCost = Number(product.cost_price);
    const totalAmount = unitPrice * d.qty;
    const totalProfit = (unitPrice - unitCost) * d.qty;
    const invoiceCode = `INV-${Date.now().toString().slice(-6)}`;

    let customerId: string | null = null;
    if (d.customer_name && d.customer_wa) {
      const wa = normalizeWaNumber(d.customer_wa);
      const custRes = await query<{ id: string }>(
        `INSERT INTO customers (store_id, name, whatsapp_number, segment, total_orders, total_spent, last_order_at)
         VALUES ($1, $2, $3, 'baru', 1, $4, NOW())
         ON CONFLICT (store_id, whatsapp_number)
         DO UPDATE SET
           total_orders = customers.total_orders + 1,
           total_spent = customers.total_spent + EXCLUDED.total_spent,
           last_order_at = NOW(),
           segment = CASE WHEN customers.total_orders + 1 >= 3 THEN 'langganan' ELSE customers.segment END
         RETURNING id`,
        [session.storeId, d.customer_name, wa, totalAmount]
      );
      customerId = custRes.rows[0]?.id || null;
    }

    const txRes = await query<{ id: string }>(
      `INSERT INTO sales_transactions (store_id, customer_id, channel, invoice_code, total_amount, total_profit, payment_method, source_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'manual')
       RETURNING id`,
      [session.storeId, customerId, d.channel, invoiceCode, totalAmount, totalProfit, d.payment_method]
    );

    await query(
      `INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [txRes.rows[0].id, product.id, product.name, d.qty, unitPrice, unitCost, totalAmount]
    );

    await query(
      "UPDATE products SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = NOW() WHERE id = $2",
      [d.qty, product.id]
    );

    return NextResponse.json({ message: "Transaksi berhasil dicatat & stok diperbarui!", invoiceCode }, { status: 201 });
  } catch (err) {
    console.error("transaction POST error:", err);
    return NextResponse.json({ error: "Gagal mencatat transaksi" }, { status: 500 });
  }
}
