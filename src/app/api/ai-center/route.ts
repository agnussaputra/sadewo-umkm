export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta, isGroqConfigured } from "@/lib/groq";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    groqActive: isGroqConfigured(),
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const mode = String(body.mode || "audit");

    const [store, productsRes, forecastRes, kpiRes] = await Promise.all([
      getActiveStore(session.storeId),
      query<{ name: string; cost_price: string; sell_price: string; stock_qty: number; unit: string }>(
        "SELECT name, cost_price, sell_price, stock_qty, unit FROM products WHERE store_id = $1 AND is_active = TRUE",
        [session.storeId]
      ),
      query<{ product_name: string; sold_last_14_days: number; forecast_next_7d: number; stock_status: string }>(
        "SELECT product_name, sold_last_14_days, forecast_next_7d, stock_status FROM v_store_stock_forecast WHERE store_id = $1",
        [session.storeId]
      ),
      query<{ revenue_30d: string; profit_30d: string; tx_count: string }>(
        `SELECT COALESCE(SUM(total_amount),0) AS revenue_30d,
                COALESCE(SUM(total_profit),0) AS profit_30d,
                COUNT(*) AS tx_count
         FROM sales_transactions WHERE store_id = $1 AND transaction_date >= NOW() - INTERVAL '30 days'`,
        [session.storeId]
      ),
    ]);

    const products = productsRes.rows;
    const forecast = forecastRes.rows;
    const revenue = Number(kpiRes.rows[0]?.revenue_30d || 0);
    const profit = Number(kpiRes.rows[0]?.profit_30d || 0);
    const marginPct = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

    const dataRingkas = products
      .map((p) => {
        const modal = Number(p.cost_price);
        const jual = Number(p.sell_price);
        const untung = jual - modal;
        const fc = forecast.find((f) => f.product_name === p.name);
        return `- ${p.name}: modal Rp${modal}, jual Rp${jual} (untung Rp${untung}), stok ${p.stock_qty} ${p.unit}, laku 14hr: ${fc?.sold_last_14_days || 0}, status: ${fc?.stock_status || "AMAN"}`;
      })
      .join("\n");

    if (mode === "bundling") {
      const systemPrompt = `Kamu adalah AI Strategi Harga & Bundling UMKM Indonesia (SADEWO).
Buat tepat 2 ide paket bundling pintar dengan menggabungkan produk laris dan produk yang stoknya banyak/kurang laku, pastikan tetap untung.
WAJIB balas JSON valid:
{"bundles":[{"name":"...","items":"...","normalPrice":"Rp...","bundlePrice":"Rp...","estimatedProfit":"Rp...","promoCopy":"..."}]}`;

      const { text: raw, modelUsed } = await callGroqChatWithMeta(
        systemPrompt,
        `Toko: ${store?.name} (${store?.category}). Data produk:\n${dataRingkas || "Belum ada produk."}`,
        true
      );

      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.bundles)) {
            return NextResponse.json({
              bundles: parsed.bundles,
              groqActive: true,
              aiEngine: `Groq AI (${modelUsed})`,
            });
          }
        } catch {
          // fallback below
        }
      }

      const p1 = products[0];
      const p2 = products[1] || products[0];
      const normal = Number(p1?.sell_price || 22000) + Number(p2?.sell_price || 24000);
      const bundle = Math.round((normal * 0.9) / 1000) * 1000;
      const modalTotal = Number(p1?.cost_price || 9000) + Number(p2?.cost_price || 10000);

      return NextResponse.json({
        bundles: [
          {
            name: "Paket Hemat Favorit Harian",
            items: `${p1?.name || "Produk A"} + ${p2?.name || "Produk B"}`,
            normalPrice: `Rp${normal.toLocaleString("id-ID")}`,
            bundlePrice: `Rp${bundle.toLocaleString("id-ID")}`,
            estimatedProfit: `Rp${Math.max(0, bundle - modalTotal).toLocaleString("id-ID")} / paket`,
            promoCopy: `Hemat 10%! Dapatkan ${p1?.name || "Produk A"} + ${p2?.name || "Produk B"} cuma Rp${bundle.toLocaleString("id-ID")} hari ini di ${store?.name}.`,
          },
        ],
        groqActive: isGroqConfigured(),
        aiEngine: "Mode Cadangan (Pasang GROQ_API_KEY di Vercel)",
      });
    }

    // Default mode: AI Business Audit
    const systemPrompt = `Kamu adalah Konsultan Bisnis AI untuk UMKM Indonesia (SADEWO).
Lakukan audit kesehatan toko berdasarkan data asli berikut dalam bahasa Indonesia sehari-hari yang mudah dipahami.
WAJIB balas JSON valid:
{"healthScore":82,"summary":"...","opportunities":["...","...","..."],"risks":["...","..."],"action30Days":"..."}`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(
      systemPrompt,
      `Toko: ${store?.name} (${store?.category})
Omzet 30 hari: Rp${revenue.toLocaleString("id-ID")} | Untung Bersih: Rp${profit.toLocaleString("id-ID")} (Margin ${marginPct}%)
Produk & Stok:
${dataRingkas || "Belum ada produk."}`,
      true
    );

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return NextResponse.json({
          audit: {
            healthScore: Number(parsed.healthScore || 78),
            summary: String(parsed.summary || ""),
            opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : [],
            risks: Array.isArray(parsed.risks) ? parsed.risks : [],
            action30Days: String(parsed.action30Days || ""),
          },
          groqActive: true,
          aiEngine: `Groq AI (${modelUsed})`,
        });
      } catch {
        // fallback below
      }
    }

    return NextResponse.json({
      audit: {
        healthScore: revenue > 0 ? 78 : 65,
        summary: `Margin keuntungan ${store?.name || "toko kamu"} saat ini sekitar ${marginPct}% dari total omzet Rp${revenue.toLocaleString("id-ID")}. Potensi kenaikan omzet terbesar ada pada promosi rutin dan menjaga stok barang paling laris.`,
        opportunities: [
          "Jalankan jadwal konten AI 7 hari otomatis agar pelanggan melihat produkmu tiap hari.",
          "Buat paket bundling antara barang terlaris dan barang yang stoknya masih banyak.",
          "Kirim sapaan promo WhatsApp ke pelanggan yang sudah lama tidak belanja.",
        ],
        risks: [
          "Stok barang terlaris berisiko habis saat jam ramai jika tidak segera restok.",
          "Catatan penjualan dari marketplace perlu rutin dimasukkan agar prediksi stok makin akurat.",
        ],
        action30Days: "Fokus unggah 1 konten AI setiap hari + sapa 10 pelanggan lama via WA setiap akhir pekan untuk target naik omzet 20-30%.",
      },
      groqActive: isGroqConfigured(),
      aiEngine: "Mode Cadangan (Pasang GROQ_API_KEY di Vercel)",
    });
  } catch (err) {
    console.error("ai-center POST error:", err);
    return NextResponse.json({ error: "Gagal menjalankan analisis AI" }, { status: 500 });
  }
}
