import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

export async function GET(
  _req: Request,
  context: { params: Promise<{ invoice: string }> }
) {
  await ensureCommerceSchema();
  try {
    const { invoice } = await context.params;
    const txRes = await query<{
      id: string;
      invoice_code: string;
      total_amount: string;
      payment_method: string;
      channel: string;
      transaction_date: string;
      order_status: string | null;
      fulfillment_type: string | null;
      delivery_address: string | null;
      order_notes: string | null;
      promo_code: string | null;
      discount_amount: string | null;
      store_name: string;
      store_slug: string;
      store_wa: string | null;
      store_city: string | null;
      customer_name: string | null;
    }>(
      `SELECT st.id, st.invoice_code, st.total_amount, st.payment_method, st.channel, st.transaction_date,
              COALESCE(st.order_status, 'DIPROSES') AS order_status,
              COALESCE(st.fulfillment_type, 'pickup') AS fulfillment_type,
              st.delivery_address, st.order_notes, st.promo_code,
              COALESCE(st.discount_amount, 0) AS discount_amount,
              s.name AS store_name, s.slug AS store_slug, s.whatsapp_number AS store_wa, s.city AS store_city,
              c.name AS customer_name
       FROM sales_transactions st
       JOIN stores s ON s.id = st.store_id
       LEFT JOIN customers c ON c.id = st.customer_id
       WHERE st.invoice_code = $1
       LIMIT 1`,
      [invoice]
    );

    const tx = txRes.rows[0];
    if (!tx) {
      return NextResponse.json({ error: "Nomor struk / pesanan tidak ditemukan" }, { status: 404 });
    }

    const itemsRes = await query<{
      product_name: string;
      qty: number;
      unit_price: string;
      subtotal: string;
    }>(
      "SELECT product_name, qty, unit_price, subtotal FROM sales_items WHERE transaction_id = $1",
      [tx.id]
    );

    return NextResponse.json({
      order: {
        invoiceCode: tx.invoice_code,
        totalAmount: Number(tx.total_amount),
        paymentMethod: tx.payment_method,
        channel: tx.channel,
        createdAt: tx.transaction_date,
        orderStatus: tx.order_status || "MENUNGGU",
        fulfillmentType: tx.fulfillment_type || "pickup",
        deliveryAddress: tx.delivery_address || "",
        orderNotes: tx.order_notes || "",
        promoCode: tx.promo_code || "",
        discountAmount: Number(tx.discount_amount || 0),
        customerName: tx.customer_name || "Pelanggan",
        store: {
          name: tx.store_name,
          slug: tx.store_slug,
          whatsapp: tx.store_wa,
          city: tx.store_city,
        },
        items: itemsRes.rows.map((i) => ({
          name: i.product_name,
          qty: i.qty,
          unitPrice: Number(i.unit_price),
          subtotal: Number(i.subtotal),
        })),
      },
    });
  } catch (err) {
    console.error("public-order GET error:", err);
    return NextResponse.json({ error: "Gagal memuat struk digital" }, { status: 500 });
  }
}
