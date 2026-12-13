import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

const VALID_STATUSES = ["MENUNGGU", "DIPROSES", "DIKIRIM", "SELESAI", "DIBATALKAN"] as const;

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();

  const { searchParams } = new URL(req.url);
  const statusFilter = (searchParams.get("status") || "ALL").toUpperCase();
  const format = (searchParams.get("format") || "json").toLowerCase();

  try {
    const params: unknown[] = [session.storeId];
    let statusClause = "";
    if (statusFilter !== "ALL" && VALID_STATUSES.includes(statusFilter as (typeof VALID_STATUSES)[number])) {
      params.push(statusFilter);
      statusClause = `AND COALESCE(st.order_status, 'SELESAI') = $${params.length}`;
    }

    const txRes = await query<{
      id: string;
      invoice_code: string;
      total_amount: string;
      total_profit: string;
      payment_method: string;
      channel: string;
      transaction_date: string;
      order_status: string | null;
      fulfillment_type: string | null;
      delivery_address: string | null;
      order_notes: string | null;
      promo_code: string | null;
      discount_amount: string | null;
      customer_name: string | null;
      customer_wa: string | null;
    }>(
      `SELECT st.id, st.invoice_code, st.total_amount, st.total_profit, st.payment_method,
              st.channel, st.transaction_date,
              COALESCE(st.order_status, CASE WHEN st.channel = 'whatsapp' THEN 'MENUNGGU' ELSE 'SELESAI' END) AS order_status,
              COALESCE(st.fulfillment_type, 'pickup') AS fulfillment_type,
              st.delivery_address, st.order_notes, st.promo_code,
              COALESCE(st.discount_amount, 0) AS discount_amount,
              c.name AS customer_name, c.whatsapp_number AS customer_wa
       FROM sales_transactions st
       LEFT JOIN customers c ON c.id = st.customer_id
       WHERE st.store_id = $1 ${statusClause}
       ORDER BY st.transaction_date DESC
       LIMIT 150`,
      params
    );

    const txIds = txRes.rows.map((r) => r.id);
    const itemsMap = new Map<string, { name: string; qty: number; subtotal: number }[]>();

    if (txIds.length > 0) {
      const itemsRes = await query<{
        transaction_id: string;
        product_name: string;
        qty: number;
        subtotal: string;
      }>(
        `SELECT transaction_id, product_name, qty, subtotal
         FROM sales_items
         WHERE transaction_id = ANY($1::uuid[])`,
        [txIds]
      );
      for (const it of itemsRes.rows) {
        const list = itemsMap.get(it.transaction_id) || [];
        list.push({ name: it.product_name, qty: it.qty, subtotal: Number(it.subtotal) });
        itemsMap.set(it.transaction_id, list);
      }
    }

    const orders = txRes.rows.map((r) => ({
      id: r.id,
      invoiceCode: r.invoice_code,
      totalAmount: Number(r.total_amount),
      totalProfit: Number(r.total_profit),
      paymentMethod: r.payment_method,
      channel: r.channel,
      createdAt: r.transaction_date,
      orderStatus: r.order_status || "SELESAI",
      fulfillmentType: r.fulfillment_type || "pickup",
      deliveryAddress: r.delivery_address || "",
      orderNotes: r.order_notes || "",
      promoCode: r.promo_code || "",
      discountAmount: Number(r.discount_amount || 0),
      customerName: r.customer_name || "Pelanggan Kasir",
      customerWa: r.customer_wa || "",
      items: itemsMap.get(r.id) || [],
    }));

    if (format === "csv") {
      const header = [
        "Tanggal",
        "Invoice",
        "Pelanggan",
        "WhatsApp",
        "Status",
        "Pengambilan",
        "Metode Bayar",
        "Kode Promo",
        "Diskon (Rp)",
        "Total Omzet (Rp)",
        "Estimasi Laba (Rp)",
        "Item Pesanan",
      ];
      const escapeCsv = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const rows = orders.map((o) => [
        new Date(o.createdAt).toLocaleString("id-ID"),
        o.invoiceCode,
        o.customerName,
        o.customerWa,
        o.orderStatus,
        o.fulfillmentType === "delivery" ? "Antar/Kurir" : "Ambil di Toko",
        o.paymentMethod.toUpperCase(),
        o.promoCode || "-",
        o.discountAmount,
        o.totalAmount,
        o.totalProfit,
        o.items.map((i) => `${i.name} x${i.qty}`).join("; "),
      ]);
      const csvContent =
        "\uFEFF" + [header.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))].join("\n");

      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="laporan-penjualan-sadewo-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({
      orders,
      summary: {
        totalCount: orders.length,
        pendingCount: orders.filter((o) => o.orderStatus === "MENUNGGU").length,
        processingCount: orders.filter((o) => o.orderStatus === "DIPROSES" || o.orderStatus === "DIKIRIM").length,
        totalRevenue: orders.reduce((s, o) => s + (o.orderStatus !== "DIBATALKAN" ? o.totalAmount : 0), 0),
        totalProfit: orders.reduce((s, o) => s + (o.orderStatus !== "DIBATALKAN" ? o.totalProfit : 0), 0),
      },
    });
  } catch (err) {
    console.error("orders GET error:", err);
    return NextResponse.json({ error: "Gagal memuat daftar pesanan" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();

  try {
    const body = await req.json();
    const orderId = String(body.orderId || "").trim();
    const orderStatus = String(body.orderStatus || "").trim().toUpperCase();

    if (!orderId || !VALID_STATUSES.includes(orderStatus as (typeof VALID_STATUSES)[number])) {
      return NextResponse.json({ error: "Status pesanan tidak valid" }, { status: 400 });
    }

    const res = await query(
      `UPDATE sales_transactions
       SET order_status = $1
       WHERE id = $2 AND store_id = $3
       RETURNING id, invoice_code, order_status`,
      [orderStatus, orderId, session.storeId]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      message: `Status pesanan diperbarui ke ${orderStatus}`,
      order: res.rows[0],
    });
  } catch (err) {
    console.error("orders PATCH error:", err);
    return NextResponse.json({ error: "Gagal mengubah status pesanan" }, { status: 500 });
  }
}
