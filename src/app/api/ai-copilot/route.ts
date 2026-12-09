import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChat } from "@/lib/groq";

async function buildStoreContext(storeId: string) {
  const [store, forecastRes, kpiRes, inactiveRes] = await Promise.all([
    getActiveStore(storeId),
    query<{
      product_name: string;
      stock_qty: number;
      unit: string;
      sell_price?: string;
      sold_last_14_days: number;
      forecast_next_7d: number;
      recommended_restock_qty: number;
      stock_status: string;
    }>(
      `SELECT product_name, stock_qty, unit, sold_last_14_days, forecast_next_7d, recommended_restock_qty, stock_status
       FROM v_store_stock_forecast WHERE store_id = $1`,
      [storeId]
    ),
    query<{ revenue_30d: string; profit_30d: string; tx_count: string }>(
      `SELECT COALESCE(SUM(total_amount),0) AS revenue_30d,
              COALESCE(SUM(total_profit),0) AS profit_30d,
              COUNT(*) AS tx_count
       FROM sales_transactions WHERE store_id = $1 AND transaction_date >= NOW() - INTERVAL '30 days'`,
      [storeId]
    ),
    query<{ name: string; whatsapp_number: string }>(
      `SELECT name, whatsapp_number FROM customers
       WHERE store_id = $1 AND (segment = 'tidak_aktif' OR last_order_at < NOW() - INTERVAL '20 days')
       LIMIT 5`,
      [storeId]
    ),
  ]);

  return {
    store,
    forecast: forecastRes.rows,
    kpi: {
      revenue30d: Number(kpiRes.rows[0]?.revenue_30d || 0),
      profit30d: Number(kpiRes.rows[0]?.profit_30d || 0),
      txCount: Number(kpiRes.rows[0]?.tx_count || 0),
    },
    inactiveCustomers: inactiveRes.rows,
  };
}

// GET: 3 Nasihat Bisnis Harian Otomatis untuk Dashboard
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const ctx = await buildStoreContext(session.storeId);
    const kritis = ctx.forecast.filter((f) => f.stock_status === "KRITIS" || f.stock_status === "SEGERA_RESTOK");
    const sepi = ctx.forecast.filter((f) => f.stock_status === "KURANG_LAKU");

    const systemPrompt = `Kamu adalah SADEWO AI, asisten bisnis pribadi untuk pemilik UMKM Indonesia.
Berikan tepat 3 saran tindakan harian yang singkat, praktis, bahasa Indonesia sehari-hari (tanpa istilah teknis rumit).
WAJIB balas JSON valid: {"tips":[{"title":"...","detail":"...","actionLabel":"...","actionHref":"/studio-iklan|/stok-prediksi|/whatsapp"}]}`;

    const userPrompt = `Nama Toko: ${ctx.store?.name}
Omzet 30 hari: Rp${ctx.kpi.revenue30d.toLocaleString("id-ID")} | Untung: Rp${ctx.kpi.profit30d.toLocaleString("id-ID")}
Stok kritis/segera restok: ${kritis.map((k) => `${k.product_name} (sisa ${k.stock_qty}, saran beli +${k.recommended_restock_qty})`).join(", ") || "Aman semua"}
Produk kurang laku: ${sepi.map((s) => s.product_name).join(", ") || "Tidak ada"}
Pelanggan lama tidak belanja: ${ctx.inactiveCustomers.map((c) => c.name).join(", ") || "Tidak ada"}`;

    const raw = await callGroqChat(systemPrompt, userPrompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.tips) && parsed.tips.length > 0) {
          return NextResponse.json({ tips: parsed.tips.slice(0, 3), poweredBy: "Groq AI" });
        }
      } catch {
        // fallback below
      }
    }

    // Fallback cerdas berbasis data real Supabase
    const fallbackTips = [
      {
        title: kritis[0]
          ? `Segera Beli Stok ${kritis[0].product_name}`
          : "Stok Utama Masih Aman",
        detail: kritis[0]
          ? `Sisa stok tinggal ${kritis[0].stock_qty} ${kritis[0].unit}, padahal perkiraan minggu depan butuh ${kritis[0].forecast_next_7d} ${kritis[0].unit}. Segera belanja tambah +${Math.max(kritis[0].recommended_restock_qty, 5)} ${kritis[0].unit}.`
          : "Semua barang utama masih cukup untuk 7 hari ke depan. Cek laporan berkala agar tidak kehabisan.",
        actionLabel: "Cek Prediksi Stok",
        actionHref: "/stok-prediksi",
      },
      {
        title: sepi[0]
          ? `Dorong Penjualan ${sepi[0].product_name} dengan Promo`
          : "Buat Jadwal Promo 7 Hari Otomatis",
        detail: sepi[0]
          ? `${sepi[0].product_name} belum banyak bergerak 14 hari terakhir. Biarkan AI buatkan poster promo bundling hari ini.`
          : "Biar promosi konsisten tiap hari tanpa repot mikir ide, jalankan AI Jadwal Konten 7 Hari sekali klik.",
        actionLabel: "Buka Studio Iklan AI",
        actionHref: "/studio-iklan",
      },
      {
        title: ctx.inactiveCustomers[0]
          ? `Sapa ${ctx.inactiveCustomers.length} Pelanggan yang Lama Tidak Belanja`
          : "Jaga Pelanggan Tetap Balik Lagi",
        detail: ctx.inactiveCustomers[0]
          ? `Contoh: ${ctx.inactiveCustomers[0].name} sudah lama tidak mampir. Kirim pesan sapaan + diskon kecil lewat WhatsApp sekarang.`
          : "Kirim pesan promo spesial ke pelanggan langganan supaya omzet minggu ini naik.",
        actionLabel: "Kirim Promo WA",
        actionHref: "/whatsapp",
      },
    ];

    return NextResponse.json({ tips: fallbackTips, poweredBy: "SADEWO Smart Advisor" });
  } catch (err) {
    console.error("ai-copilot GET error:", err);
    return NextResponse.json({ error: "Gagal memuat nasihat AI" }, { status: 500 });
  }
}

// POST: Chat Bebas dengan SADEWO AI Co-Pilot (Manajer Toko 24 Jam)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const question = String(body.question || "").trim();
    if (!question) {
      return NextResponse.json({ error: "Tulis pertanyaan untuk SADEWO AI dulu" }, { status: 400 });
    }

    const ctx = await buildStoreContext(session.storeId);

    const stockSummary = ctx.forecast
      .map(
        (f) =>
          `- ${f.product_name}: stok ${f.stock_qty} ${f.unit}, laku 14 hari ${f.sold_last_14_days}, prediksi 7 hari ${f.forecast_next_7d}, status ${f.stock_status}`
      )
      .join("\n");

    const systemPrompt = `Kamu adalah SADEWO AI Co-Pilot, manajer bisnis pribadi 24 jam milik "${ctx.store?.name || "Toko UMKM"}".
Jawab pertanyaan pemilik toko dengan bahasa Indonesia sehari-hari yang hangat, langsung ke inti, dan praktis (maksimal 5 kalimat atau poin singkat).
Gunakan DATA ASLI TOKO berikut:
- Omzet 30 hari: Rp${ctx.kpi.revenue30d.toLocaleString("id-ID")} | Estimasi Untung: Rp${ctx.kpi.profit30d.toLocaleString("id-ID")} (${ctx.kpi.txCount} nota)
- Kondisi Stok & Penjualan:
${stockSummary || "Belum ada produk."}
- Pelanggan lama tidak belanja: ${ctx.inactiveCustomers.map((c) => c.name).join(", ") || "Tidak ada"}`;

    const reply = await callGroqChat(systemPrompt, question, false);
    if (reply) {
      return NextResponse.json({ reply, poweredBy: "Groq AI" });
    }

    // Fallback cerdas jika GROQ_API_KEY belum diisi
    const q = question.toLowerCase();
    const kritis = ctx.forecast.filter((f) => f.stock_status === "KRITIS" || f.stock_status === "SEGERA_RESTOK");
    if (q.includes("stok") || q.includes("restok") || q.includes("modal") || q.includes("beli")) {
      const list = kritis.map((k) => `${k.product_name} (+${Math.max(k.recommended_restock_qty, 5)} ${k.unit})`).join(", ");
      return NextResponse.json({
        reply: list
          ? `Prioritas belanja stok minggu ini: ${list}. Produk tersebut paling cepat habis berdasarkan catatan 14 hari terakhir.`
          : "Stok semua produk kamu saat ini masih aman untuk 7 hari ke depan. Fokuskan modal ke promosi produk yang kurang laku.",
        poweredBy: "SADEWO Smart Advisor",
      });
    }
    if (q.includes("pelanggan") || q.includes("wa") || q.includes("promo")) {
      const names = ctx.inactiveCustomers.map((c) => c.name).join(", ");
      return NextResponse.json({
        reply: names
          ? `Ada pelanggan yang lama belum belanja lagi: ${names}. Buka menu Promo & Bot WA untuk langsung kirim sapaan promo 1 klik ke mereka.`
          : "Pelanggan kamu cukup aktif! Coba kirim promo bundling akhir pekan ke segmen Langganan di menu Promo & Bot WA.",
        poweredBy: "SADEWO Smart Advisor",
      });
    }

    return NextResponse.json({
      reply: `Ringkasan ${ctx.store?.name}: Omzet 30 hari terakhir Rp${ctx.kpi.revenue30d.toLocaleString("id-ID")} dengan estimasi untung Rp${ctx.kpi.profit30d.toLocaleString("id-ID")}. Saat ini ada ${kritis.length} barang yang perlu segera direstok. Mau saya bantu buatkan promo atau cek stok tertentu?`,
      poweredBy: "SADEWO Smart Advisor",
    });
  } catch (err) {
    console.error("ai-copilot POST error:", err);
    return NextResponse.json({ error: "Gagal menghubungi SADEWO AI" }, { status: 500 });
  }
}
