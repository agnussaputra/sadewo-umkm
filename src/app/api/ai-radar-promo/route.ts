export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta } from "@/lib/groq";

export async function POST() {
  try {
    const auth = await getSession();
    if (!auth) return NextResponse.json({ error: "Belum masuk" }, { status: 401 });

    const [storeRes, prodRes] = await Promise.all([
      query<{ name: string; category: string; city: string | null }>(
        "SELECT name, category, city FROM stores WHERE id = $1",
        [auth.storeId]
      ),
      query<{ name: string; sell_price: string; stock_qty: number }>(
        "SELECT name, sell_price, stock_qty FROM products WHERE store_id = $1 AND is_active = true ORDER BY stock_qty DESC LIMIT 8",
        [auth.storeId]
      ),
    ]);

    const store = storeRes.rows[0] || { name: "Toko UMKM", category: "UMKM", city: "Indonesia" };
    const now = new Date();
    const wibHour = (now.getUTCHours() + 7) % 24;
    const dayOfMonth = now.getUTCDate();
    const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const dayName = dayNames[now.getUTCDay()];

    const timeSlot =
      wibHour < 11 ? "Pagi (Sarapan / Mulai Aktivitas)" :
      wibHour < 15 ? "Siang (Jam Makan Siang)" :
      wibHour < 18 ? "Sore (Pulang Kerja / Santai)" :
      "Malam (Jam Santai / Makan Malam)";
    const paydayContext =
      dayOfMonth >= 25 || dayOfMonth <= 5
        ? "Tanggal Muda / Momen Gajian (daya beli tinggi, cocok bundling premium)"
        : "Pertengahan / Tanggal Tua (pembeli sensitif harga, cocok paket hemat)";

    const catalogStr = prodRes.rows
      .map((p) => `- ${p.name} (Rp${Number(p.sell_price).toLocaleString("id-ID")}, stok ${p.stock_qty})`)
      .join("\n");

    const sysPrompt = `Kamu adalah Radar Promo AI "Anti-Sepi" untuk UMKM Indonesia.
Berdasarkan hari, jam WIB, fase tanggal muda/tua, dan stok produk toko, buatkan 1 strategi promo INSTAN yang paling ampuh menarik pembeli SAAT INI JUGA.
WAJIB balas JSON valid dengan key:
- momentLabel: label singkat momen saat ini
- promoTitle: nama promo singkat menarik (maks 6 kata)
- strategyReason: 1-2 kalimat kenapa promo ini cocok dengan jam & tanggal sekarang
- shareText: teks promo siap kirim ke WA Status / Grup / Instagram (ramah, ada ajakan order)`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(
      sysPrompt,
      `Toko: ${store.name} (${store.category}, ${store.city || "Indonesia"})
Hari & Jam WIB: ${dayName}, ${wibHour}:00 WIB (${timeSlot})
Fase Tanggal: Tanggal ${dayOfMonth} — ${paydayContext}
Produk Tersedia:
${catalogStr || "- Produk unggulan toko"}`,
      true
    );

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return NextResponse.json({
          radar: {
            momentLabel: String(parsed.momentLabel || `${dayName} • ${timeSlot}`),
            promoTitle: String(parsed.promoTitle || "Paket Anti-Sepi Spesial Jam Ini"),
            strategyReason: String(parsed.strategyReason || `Cocok untuk momen ${timeSlot} dan fase ${paydayContext}.`),
            shareText: String(parsed.shareText || ""),
          },
          aiEngine: `Groq Radar AI (${modelUsed})`,
        });
      } catch {
        // fallback below
      }
    }

    const topProd = prodRes.rows[0]?.name || "Produk Favorit";
    return NextResponse.json({
      radar: {
        momentLabel: `${dayName} • ${timeSlot}`,
        promoTitle: `Flash Promo ${topProd} Spesial ${dayName}`,
        strategyReason: `Memanfaatkan momen ${timeSlot} (${paydayContext}) untuk mendorong pesanan cepat lewat WA & Etalase Toko.`,
        shareText: `Halo! Spesial ${dayName} jam ini di ${store.name}, nikmati ${topProd} lebih hemat kalau pesan berdua. Stok terbatas hari ini, yuk langsung order sekarang!`,
      },
      aiEngine: "Radar Pintar SADEWO",
    });
  } catch (err) {
    console.error("ai-radar-promo error:", err);
    return NextResponse.json({ error: "Gagal memuat Radar Promo AI" }, { status: 500 });
  }
}
