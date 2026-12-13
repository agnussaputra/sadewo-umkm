export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChat } from "@/lib/groq";

interface DayPlan {
  day: string;
  platform: "instagram" | "tiktok" | "whatsapp";
  post_time: string;
  product_name: string;
  headline: string;
  caption: string;
  hashtags: string;
}

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const store = await getActiveStore(session.storeId);
    if (!store) return NextResponse.json({ error: "Toko tidak ditemukan" }, { status: 404 });

    if (store.subscription_plan === "free" && store.ai_token_balance <= 0) {
      return NextResponse.json(
        { error: "Kuota token AI habis. Silakan Top-Up Rp25rb atau Upgrade Pro Rp149rb." },
        { status: 402 }
      );
    }

    const productsRes = await query<{
      id: string;
      name: string;
      sell_price: string;
      stock_qty: number;
    }>(
      "SELECT id, name, sell_price, stock_qty FROM products WHERE store_id = $1 AND is_active = TRUE ORDER BY stock_qty DESC LIMIT 8",
      [session.storeId]
    );
    const products = productsRes.rows;

    const systemPrompt = `Kamu adalah AI Autopilot Pemasaran UMKM Indonesia (SADEWO).
Buatkan jadwal konten promosi 7 hari penuh (Senin sampai Minggu) agar pemilik toko tidak perlu pusing mikir ide iklan.
WAJIB balas JSON valid:
{"plan":[{"day":"Senin","platform":"instagram|tiktok|whatsapp","post_time":"11:30 WIB","product_name":"...","headline":"...","caption":"...","hashtags":"..."}]}`;

    const prodList = products
      .map((p) => `${p.name} (Rp${Number(p.sell_price).toLocaleString("id-ID")}, stok ${p.stock_qty})`)
      .join(", ");

    const raw = await callGroqChat(
      systemPrompt,
      `Toko: ${store.name} (${store.category}). Produk tersedia: ${prodList || "Produk Unggulan Toko"}. Buat 7 hari bervariasi antara Instagram, TikTok, dan WhatsApp.`,
      true
    );

    let plan: DayPlan[] = [];
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.plan) && parsed.plan.length > 0) {
          plan = parsed.plan.slice(0, 7);
        }
      } catch {
        // fallback below
      }
    }

    if (plan.length === 0) {
      const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
      const platforms: ("instagram" | "tiktok" | "whatsapp")[] = [
        "instagram",
        "whatsapp",
        "tiktok",
        "instagram",
        "whatsapp",
        "tiktok",
        "instagram",
      ];
      const times = ["11:00 WIB", "15:00 WIB", "18:30 WIB", "11:30 WIB", "13:00 WIB", "10:00 WIB", "16:00 WIB"];
      const angles = [
        "Semangat Awal Minggu",
        "Promo Khusus Pelanggan WA",
        "Video Singkat Proses Pembuatan",
        "Tebak Menu Favorit",
        "Jumat Berkah Bundling Hemat",
        "Spesial Akhir Pekan",
        "Santai Sore Bareng Keluarga",
      ];

      plan = days.map((day, idx) => {
        const p = products[idx % Math.max(products.length, 1)];
        const pName = p?.name || "Menu Andalan";
        const priceStr = p ? `Rp${Number(p.sell_price).toLocaleString("id-ID")}` : "Harga Spesial";
        return {
          day,
          platform: platforms[idx],
          post_time: times[idx],
          product_name: pName,
          headline: `${angles[idx]}: ${pName}`,
          caption: `Halo pelanggan ${store.name}! Spesial hari ${day}, yuk nikmati ${pName} (${priceStr}). ${angles[idx]} cocok banget buat nemenin aktivitas kamu hari ini. Langsung klik pesan via WA ya!`,
          hashtags: `#${store.name.replace(/\s+/g, "")} #Promo${day} #UMKMIndonesia #SadewoAI`,
        };
      });
    }

    // Simpan ke ai_contents & potong 1 token untuk 1 paket jadwal 7 hari
    for (let i = 0; i < plan.length; i++) {
      const item = plan[i];
      await query(
        `INSERT INTO ai_contents (
           store_id, platform, content_type, prompt_input,
           generated_caption, generated_hashtags, poster_headline,
           poster_subheadline, poster_cta, status, scheduled_at, tokens_used
         )
         VALUES ($1, $2, 'jadwal', $3, $4, $5, $6, $7, 'Pesan via WhatsApp', 'scheduled', NOW() + ($8 || ' days')::INTERVAL, $9)`,
        [
          session.storeId,
          ["instagram", "tiktok", "whatsapp"].includes(item.platform) ? item.platform : "instagram",
          `AI Autopilot ${item.day} (${item.post_time})`,
          item.caption,
          item.hashtags,
          item.headline,
          `${item.day} • ${item.post_time} • ${item.product_name}`,
          String(i + 1),
          i === 0 ? 1 : 0,
        ]
      );
    }

    const updatedStore = await query<{ ai_token_balance: number }>(
      "UPDATE stores SET ai_token_balance = GREATEST(0, ai_token_balance - 1), updated_at = NOW() WHERE id = $1 RETURNING ai_token_balance",
      [session.storeId]
    );

    return NextResponse.json({
      plan,
      remainingTokens: updatedStore.rows[0]?.ai_token_balance ?? 0,
      message: "Jadwal promosi 7 hari penuh berhasil dibuat otomatis oleh AI!",
    });
  } catch (err) {
    console.error("ai-autopilot error:", err);
    return NextResponse.json({ error: "Gagal membuat jadwal autopilot 7 hari" }, { status: 500 });
  }
}
