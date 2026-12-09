import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
  }

  try {
    const store = await getActiveStore(session.storeId);

    const kpiRes = await query<{
      revenue_30d: string;
      profit_30d: string;
      tx_count_30d: string;
      revenue_today: string;
    }>(
      `SELECT
         COALESCE(SUM(total_amount), 0) AS revenue_30d,
         COALESCE(SUM(total_profit), 0) AS profit_30d,
         COUNT(*) AS tx_count_30d,
         COALESCE(SUM(CASE WHEN transaction_date::date = CURRENT_DATE THEN total_amount ELSE 0 END), 0) AS revenue_today
       FROM sales_transactions
       WHERE store_id = $1 AND transaction_date >= NOW() - INTERVAL '30 days'`,
      [session.storeId]
    );

    const channelRes = await query<{ channel: string; total_revenue: string; tx_count: string }>(
      `SELECT channel, COALESCE(SUM(total_amount), 0) AS total_revenue, COUNT(*) AS tx_count
       FROM sales_transactions
       WHERE store_id = $1 AND transaction_date >= NOW() - INTERVAL '30 days'
       GROUP BY channel
       ORDER BY total_revenue DESC`,
      [session.storeId]
    );

    const topProductsRes = await query<{
      product_name: string;
      total_qty: string;
      total_sales: string;
    }>(
      `SELECT si.product_name, SUM(si.qty) AS total_qty, SUM(si.subtotal) AS total_sales
       FROM sales_items si
       JOIN sales_transactions st ON st.id = si.transaction_id
       WHERE st.store_id = $1 AND st.transaction_date >= NOW() - INTERVAL '30 days'
       GROUP BY si.product_name
       ORDER BY total_qty DESC
       LIMIT 5`,
      [session.storeId]
    );

    const forecastAlertsRes = await query<{
      product_id: string;
      product_name: string;
      stock_qty: number;
      unit: string;
      forecast_next_7d: number;
      recommended_restock_qty: number;
      stock_status: string;
    }>(
      `SELECT product_id, product_name, stock_qty, unit, forecast_next_7d, recommended_restock_qty, stock_status
       FROM v_store_stock_forecast
       WHERE store_id = $1
       ORDER BY
         CASE stock_status
           WHEN 'KRITIS' THEN 1
           WHEN 'SEGERA_RESTOK' THEN 2
           WHEN 'KURANG_LAKU' THEN 3
           ELSE 4
         END,
         recommended_restock_qty DESC
       LIMIT 6`,
      [session.storeId]
    );

    const customerCountRes = await query<{ total: string }>(
      "SELECT COUNT(*) AS total FROM customers WHERE store_id = $1",
      [session.storeId]
    );

    return NextResponse.json({
      store,
      kpi: {
        revenue30d: Number(kpiRes.rows[0]?.revenue_30d || 0),
        profit30d: Number(kpiRes.rows[0]?.profit_30d || 0),
        txCount30d: Number(kpiRes.rows[0]?.tx_count_30d || 0),
        revenueToday: Number(kpiRes.rows[0]?.revenue_today || 0),
        customerCount: Number(customerCountRes.rows[0]?.total || 0),
      },
      channels: channelRes.rows.map((r) => ({
        channel: r.channel,
        totalRevenue: Number(r.total_revenue),
        txCount: Number(r.tx_count),
      })),
      topProducts: topProductsRes.rows.map((r) => ({
        name: r.product_name,
        qty: Number(r.total_qty),
        sales: Number(r.total_sales),
      })),
      stockAlerts: forecastAlertsRes.rows,
    });
  } catch (err) {
    console.error("dashboard API error:", err);
    return NextResponse.json({ error: "Gagal memuat data dashboard" }, { status: 500 });
  }
}
