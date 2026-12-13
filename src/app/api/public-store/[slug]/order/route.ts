export const maxDuration = 60;

import { NextResponse } from "next/server";
import { query } from "@/lib/db";

interface CartOrderItem {
  productId: string;
  qty: number;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const customerName = String(body.customerName || body.buyerName || "").trim();
    const customerWa = String(body.customerWa || body.buyerWhatsapp || "").replace(/[^0-9]/g, "");
    const paymentMethod = String(body.paymentMethod || "qris").toLowerCase();
    const items: CartOrderItem[] = Array.isArray(body.items) ? body.items : [];

    if (!customerName || customerWa.length < 9) {
      return NextResponse.json({ error: "Nama dan nomor WhatsApp wajib diisi dengan benar." }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: "Keranjang belanja masih kosong." }, { status: 400 });
    }

    const storeRes = await query<{ id: string; name: string; whatsapp_number: string | null }>(
      "SELECT id, name, whatsapp_number FROM stores WHERE slug = $1 LIMIT 1",
      [slug]
    );
    const store = storeRes.rows[0];
    if (!store) {
      return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
    }

    const normalizedWa = customerWa.startsWith("0") ? `62${customerWa.slice(1)}` : customerWa;

    // Validate products & compute totals
    let totalAmount = 0;
    let totalProfit = 0;
    const validatedItems: {
      id: string;
      name: string;
      qty: number;
      sellPrice: number;
      costPrice: number;
      subtotal: number;
    }[] = [];

    for (const item of items) {
      const qty = Math.max(1, Math.round(Number(item.qty) || 1));
      const pRes = await query<{ id: string; name: string; sell_price: string; cost_price: string; stock_qty: number }>(
        "SELECT id, name, sell_price, cost_price, stock_qty FROM products WHERE id = $1 AND store_id = $2 AND is_active = true",
        [item.productId, store.id]
      );
      const prod = pRes.rows[0];
      if (!prod) continue;
      if (prod.stock_qty < qty) {
        return NextResponse.json({ error: `Stok ${prod.name} tersisa ${prod.stock_qty}.` }, { status: 400 });
      }
      const sellPrice = Number(prod.sell_price);
      const costPrice = Number(prod.cost_price);
      const subtotal = sellPrice * qty;
      totalAmount += subtotal;
      totalProfit += (sellPrice - costPrice) * qty;
      validatedItems.push({ id: prod.id, name: prod.name, qty, sellPrice, costPrice, subtotal });
    }

    if (validatedItems.length === 0) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 400 });
    }

    // Upsert customer in CRM
    const custRes = await query<{ id: string }>(
      `INSERT INTO customers (store_id, name, whatsapp_number, segment, total_orders, total_spent, last_order_at)
       VALUES ($1, $2, $3, 'baru', 1, $4, NOW())
       ON CONFLICT (store_id, whatsapp_number)
       DO UPDATE SET
         name = EXCLUDED.name,
         total_orders = customers.total_orders + 1,
         total_spent = customers.total_spent + EXCLUDED.total_spent,
         last_order_at = NOW(),
         segment = CASE WHEN customers.total_orders + 1 >= 3 THEN 'langganan' ELSE customers.segment END
       RETURNING id`,
      [store.id, customerName, normalizedWa, totalAmount]
    );
    const customerId = custRes.rows[0]?.id || null;

    const invoiceCode = `SDW-${Date.now().toString().slice(-6)}`;
    const txRes = await query<{ id: string }>(
      `INSERT INTO sales_transactions (store_id, customer_id, channel, invoice_code, total_amount, total_profit, payment_method)
       VALUES ($1, $2, 'whatsapp', $3, $4, $5, $6)
       RETURNING id`,
      [store.id, customerId, invoiceCode, totalAmount, totalProfit, paymentMethod]
    );
    const txId = txRes.rows[0].id;

    for (const vi of validatedItems) {
      await query(
        `INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [txId, vi.id, vi.name, vi.qty, vi.sellPrice, vi.costPrice, vi.subtotal]
      );
      await query(
        "UPDATE products SET stock_qty = GREATEST(0, stock_qty - $1) WHERE id = $2",
        [vi.qty, vi.id]
      );
    }

    return NextResponse.json({
      invoiceCode,
      totalAmount,
      storeName: store.name,
      storeWhatsapp: store.whatsapp_number,
      trackUrl: `/lacak/${invoiceCode}`,
      items: validatedItems,
    });
  } catch (err) {
    console.error("public-store order error:", err);
    return NextResponse.json({ error: "Gagal memproses pesanan" }, { status: 500 });
  }
}
