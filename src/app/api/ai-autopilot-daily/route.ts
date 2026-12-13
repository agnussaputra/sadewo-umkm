export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta, isGroqConfigured } from "@/lib/groq";

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const [store, forecastRes, kpiRes, custRes] = await Promise.all([
      getActiveStore(session.storeId),
      query<{
        product_name: string;
        stock_qty: number;
        unit: string;
        forecast_next_7d: number;
        recommended_restock_qty: number;
        stock_status: string;
      }>("SELECT * FROM v_store_stock_forecast WHERE store_id = $1", [session.storeId]),
      query<{ revenue_30d: string; profit_30d: string; tx_count: string }>(
        `SELECT COALESCE(SUM(total_amount),0) AS revenue_30d,
                COALESCE(SUM(total_profit),0) AS profit_30d,
                COUNT(*) AS tx_count
         FROM sales_transactions WHERE store_id = $1 AND transaction_date >= NOW() - INTERVAL '30 days'`,
        [session.storeId]
      ),
      query<{ name: string; whatsapp_number: string; segment: string }>(
        "SELECT name, whatsapp_number, segment FROM customers WHERE store_id = $1 ORDER BY last_order_at ASC NULLS FIRST LIMIT 3",
        [session.storeId]
      ),
    ]);

    const forecast = forecastRes.rows;
    const kritis = forecast.filter((f) => f.stock_status === "KRITIS" || f.stock_status === "SEGERA_RESTOK");
    const revenue = Number(kpiRes.rows[0]?.revenue_30d || 0);
    const profit = Number(kpiRes.rows[0]?.profit_30d || 0);
    const targetCust = custRes.rows[0];

    const systemPrompt = `Kamu adalah SADEWO AI AUTOPILOT yang mengambil alih seluruh pekerjaan harian pemilik UMKM agar mereka tidak repot.
Berdasarkan data toko, hasilkan 4 pekerjaan siap pakai dalam bahasa Indonesia sehari-hari yang ramah.
WAJIB balas JSON valid dengan key persis:
{
  "executiveBrief": "Ringkasan kondisi omzet & 1 prioritas utama hari ini (2 kalimat)",
  "todayAdHeadline": "Judul iklan singkat hari ini",
  "todayAdCaption": "Caption siap posting IG/TikTok/WA + hashtag",
  "restockOrderText": "Pesan daftar belanja restok siap kirim ke supplier via WA",
  "waPromoMessage": "Pesan promo ramah siap kirim ke pelanggan via WA"
}`;

    const userPrompt = `Toko: ${store?.name} (${store?.category})
Omzet 30 hari: Rp${revenue.toLocaleString("id-ID")} | Untung: Rp${profit.toLocaleString("id-ID")}
Produk & Stok: ${forecast.map((f) => `${f.product_name} (stok ${f.stock_qty} ${f.unit}, saran beli +${f.recommended_restock_qty}, status ${f.stock_status})`).join("; ") || "Belum ada produk"}
Pelanggan prioritas WA: ${targetCust ? `${targetCust.name} (segmen: ${targetCust.segment})` : "Pelanggan umum"}`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(systemPrompt, userPrompt, true);

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return NextResponse.json({
          result: {
            executiveBrief: String(parsed.executiveBrief || ""),
            todayAdHeadline: String(parsed.todayAdHeadline || ""),
            todayAdCaption: String(parsed.todayAdCaption || ""),
            restockOrderText: String(parsed.restockOrderText || ""),
            waPromoMessage: String(parsed.waPromoMessage || ""),
          },
          targetCustomer: targetCust || null,
          groqActive: true,
          aiEngine: `Groq AI (${modelUsed})`,
        });
      } catch {
        // fallback below
      }
    }

    const topNeed = kritis[0] || forecast[0];
    return NextResponse.json({
      result: {
        executiveBrief: `Omzet 30 hari ${store?.name || "toko kamu"} mencapai Rp${revenue.toLocaleString("id-ID")} dengan untung Rp${profit.toLocaleString("id-ID")}. Prioritas hari ini adalah menjaga stok ${topNeed?.product_name || "produk utama"} dan menjalankan promo WA.`,
        todayAdHeadline: `Promo Spesial ${topNeed?.product_name || "Menu Andalan"} Hari Ini!`,
        todayAdCaption: `Halo pelanggan setia ${store?.name || "kami"}! Hari ini ${topNeed?.product_name || "produk andalan kami"} siap menemani aktivitas kamu. Yuk pesan sekarang lewat WhatsApp sebelum kehabisan! #UMKMIndonesia #PromoHariIni`,
        restockOrderText: topNeed
          ? `Halo Pak/Bu Supplier, saya dari ${store?.name}. Mohon siapkan restok ${topNeed.product_name} sebanyak ${Math.max(topNeed.recommended_restock_qty, 15)} ${topNeed.unit} untuk kebutuhan minggu ini ya. Terima kasih!`
          : `Stok semua barang saat ini masih aman untuk 7 hari ke depan.`,
        waPromoMessage: `Halo Kak ${targetCust?.name || ""}! Spesial hari ini di ${store?.name || "toko kami"} ada penawaran hemat untuk ${topNeed?.product_name || "produk favorit Kakak"}. Mau pesan berapa hari ini?`,
      },
      targetCustomer: targetCust || null,
      groqActive: isGroqConfigured(),
      aiEngine: isGroqConfigured() ? "Groq AI" : "Mode Cadangan (Pasang GROQ_API_KEY di Vercel)",
    });
  } catch (err) {
    console.error("ai-autopilot-daily error:", err);
    return NextResponse.json({ error: "Gagal menjalankan AI Autopilot Harian" }, { status: 500 });
  }
}
