import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

interface PosCartItem {
  productId: string;
  qty: number;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();

  try {
    const body = await req.json();
    const items: PosCartItem[] = Array.isArray(body.items) ? body.items : [];
    const paymentMethod = ["tunai", "qris", "transfer"].includes(String(body.paymentMethod || "").toLowerCase())
      ? String(body.paymentMethod).toLowerCase()
      : "tunai";
    const discountInput = Math.max(0, Math.round(Number(body.discountAmount) || 0));
    const cashInput = Math.max(0, Math.round(Number(body.cashReceived) || 0));
    const customerName = String(body.customerName || "").trim().slice(0, 80);
    const customerWaRaw = String(body.customerWa || "").replace(/[^0-9]/g, "");
    const normalizedWa = customerWaRaw.startsWith("0") ? `62${customerWaRaw.slice(1)}` : customerWaRaw;
    const notes = String(body.notes || "").trim().slice(0, 200);

    if (items.length === 0) {
      return NextResponse.json({ error: "Keranjang kasir masih kosong." }, { status: 400 });
    }

    const storeRes = await query<{ id: string; name: string; city: string | null; whatsapp_number: string | null }>(
      "SELECT id, name, city, whatsapp_number FROM stores WHERE id = $1 LIMIT 1",
      [session.storeId]
    );
    const store = storeRes.rows[0];
    if (!store) {
      return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });
    }

    let subtotalAmount = 0;
    let totalProfit = 0;
    const validatedItems: {
      id: string;
      name: string;
      qty: number;
      unit: string;
      sellPrice: number;
      costPrice: number;
      subtotal: number;
    }[] = [];

    for (const it of items) {
      const qty = Math.max(1, Math.round(Number(it.qty) || 1));
      const pRes = await query<{
        id: string;
        name: string;
        unit: string;
        sell_price: string;
        cost_price: string;
        stock_qty: number;
      }>(
        `SELECT id, name, unit, sell_price, cost_price, stock_qty
         FROM products
         WHERE id = $1 AND store_id = $2 AND is_active = TRUE
         LIMIT 1`,
        [it.productId, session.storeId]
      );
      const prod = pRes.rows[0];
      if (!prod) continue;
      if (prod.stock_qty < qty) {
        return NextResponse.json(
          { error: `Stok ${prod.name} tersisa ${prod.stock_qty} ${prod.unit}.` },
          { status: 400 }
        );
      }

      const sellPrice = Number(prod.sell_price);
      const costPrice = Number(prod.cost_price);
      const subtotal = sellPrice * qty;
      subtotalAmount += subtotal;
      totalProfit += (sellPrice - costPrice) * qty;
      validatedItems.push({
        id: prod.id,
        name: prod.name,
        qty,
        unit: prod.unit,
        sellPrice,
        costPrice,
        subtotal,
      });
    }

    if (validatedItems.length === 0) {
      return NextResponse.json({ error: "Produk di keranjang tidak valid." }, { status: 400 });
    }

    const discountAmount = Math.min(discountInput, subtotalAmount);
    const totalAmount = Math.max(0, subtotalAmount - discountAmount);
    const finalProfit = Math.max(0, totalProfit - discountAmount);

    if (paymentMethod === "tunai" && cashInput > 0 && cashInput < totalAmount) {
      return NextResponse.json(
        { error: `Uang tunai kurang Rp ${(totalAmount - cashInput).toLocaleString("id-ID")}.` },
        { status: 400 }
      );
    }

    const cashReceived = paymentMethod === "tunai" ? (cashInput > 0 ? cashInput : totalAmount) : totalAmount;
    const changeAmount = paymentMethod === "tunai" ? Math.max(0, cashReceived - totalAmount) : 0;

    // Optional CRM upsert when customer WhatsApp is provided
    let customerId: string | null = null;
    if (normalizedWa.length >= 9) {
      const custRes = await query<{ id: string }>(
        `INSERT INTO customers (store_id, name, whatsapp_number, segment, total_orders, total_spent, last_order_at)
         VALUES ($1, $2, $3, 'baru', 1, $4, NOW())
         ON CONFLICT (store_id, whatsapp_number)
         DO UPDATE SET
           name = COALESCE(NULLIF(EXCLUDED.name, ''), customers.name),
           total_orders = customers.total_orders + 1,
           total_spent = customers.total_spent + EXCLUDED.total_spent,
           last_order_at = NOW(),
           segment = CASE WHEN customers.total_orders + 1 >= 3 THEN 'langganan' ELSE customers.segment END
         RETURNING id`,
        [session.storeId, customerName || "Pelanggan Kasir", normalizedWa, totalAmount]
      );
      customerId = custRes.rows[0]?.id || null;
    }

    const invoiceCode = `POS-${Date.now().toString().slice(-6)}`;
    const txRes = await query<{ id: string; transaction_date: string }>(
      `INSERT INTO sales_transactions (
         store_id, customer_id, channel, invoice_code, total_amount, total_profit,
         payment_method, order_status, fulfillment_type, order_notes,
         discount_amount, cash_received, change_amount
       )
       VALUES ($1, $2, 'kasir', $3, $4, $5, $6, 'SELESAI', 'pickup', $7, $8, $9, $10)
       RETURNING id, transaction_date`,
      [
        session.storeId,
        customerId,
        invoiceCode,
        totalAmount,
        finalProfit,
        paymentMethod,
        notes || null,
        discountAmount,
        cashReceived,
        changeAmount,
      ]
    );
    const txId = txRes.rows[0].id;
    const createdAt = txRes.rows[0].transaction_date;

    for (const vi of validatedItems) {
      await query(
        `INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [txId, vi.id, vi.name, vi.qty, vi.sellPrice, vi.costPrice, vi.subtotal]
      );
      await query(
        "UPDATE products SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = NOW() WHERE id = $2",
        [vi.qty, vi.id]
      );
    }

    return NextResponse.json({
      ok: true,
      receipt: {
        invoiceCode,
        createdAt,
        storeName: store.name,
        storeCity: store.city || "",
        storeWhatsapp: store.whatsapp_number || "",
        customerName: customerName || "Pelanggan Tunai",
        customerWa: normalizedWa,
        paymentMethod,
        subtotalAmount,
        discountAmount,
        totalAmount,
        cashReceived,
        changeAmount,
        notes,
        items: validatedItems,
      },
    });
  } catch (err) {
    console.error("pos checkout error:", err);
    return NextResponse.json({ error: "Gagal memproses transaksi kasir" }, { status: 500 });
  }
}
