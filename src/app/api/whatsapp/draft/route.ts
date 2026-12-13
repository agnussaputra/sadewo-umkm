export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChat } from "@/lib/groq";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const segment = String(body.segment || "semua");
    const promoGoal = String(body.promoGoal || "").trim();

    const [store, productsRes] = await Promise.all([
      getActiveStore(session.storeId),
      query<{ name: string; sell_price: string }>(
        "SELECT name, sell_price FROM products WHERE store_id = $1 AND is_active = TRUE ORDER BY stock_qty DESC LIMIT 3",
        [session.storeId]
      ),
    ]);

    const featured = productsRes.rows[0]?.name || "produk andalan kami";
    const segLabel: Record<string, string> = {
      semua: "semua pelanggan",
      baru: "pembeli baru agar belanja kedua kalinya",
      langganan: "pelanggan setia sebagai ucapan terima kasih",
      tidak_aktif: "pelanggan yang sudah lama tidak belanja agar kangen dan mampir lagi",
      vip: "pelanggan VIP dengan penawaran eksklusif",
    };

    const systemPrompt = `Kamu adalah asisten pemasaran WhatsApp untuk UMKM Indonesia.
Tulis 1 pesan promo WhatsApp yang hangat, sopan, singkat (maksimal 3 kalimat), menggunakan placeholder {nama} untuk nama pembeli. Jangan pakai tanda kutip di luar pesan.`;

    const aiMsg = await callGroqChat(
      systemPrompt,
      `Toko: ${store?.name || "Toko Kami"}. Target: ${segLabel[segment] || "semua pelanggan"}. Produk unggulan: ${featured}.${promoGoal ? ` Tujuan / promo khusus: ${promoGoal}.` : ""}`,
      false
    );

    if (aiMsg) {
      return NextResponse.json({ message: aiMsg.replace(/^"|"$/g, "") });
    }

    const fallbacks: Record<string, string> = {
      baru: `Halo Kak {nama}! Terima kasih sudah belanja pertama kali di ${store?.name || "toko kami"}. Khusus untuk pesanan berikutnya hari ini, ada potongan spesial buat ${featured}. Yuk balas chat ini untuk pesan cepat!`,
      langganan: `Halo Kak {nama}, pelanggan setia ${store?.name || "kami"}! Sebagai tanda terima kasih, hari ini kami siapkan promo bundling spesial untuk ${featured}. Mau kami sisihkan sekarang Kak?`,
      tidak_aktif: `Halo Kak {nama}, lama nggak mampir nih! Di ${store?.name || "toko kami"} sekarang ${featured} lagi fresh banget dan ada diskon kangen khusus hari ini. Balas chat ini ya kalau mau pesan!`,
      vip: `Halo Kak {nama}! Khusus pelanggan VIP ${store?.name || "kami"}, Kakak dapat akses prioritas & bonus spesial untuk pemesanan ${featured} hari ini. Langsung balas pesan ini ya Kak!`,
      semua: `Halo Kak {nama}! Spesial hari ini di ${store?.name || "toko kami"}, ${featured} lagi ready dan ada penawaran hemat. Yuk pesan lewat WhatsApp sekarang sebelum kehabisan!`,
    };

    const baseFallback = fallbacks[segment] || fallbacks.semua;
    const finalFallback = promoGoal ? `${baseFallback} (${promoGoal})` : baseFallback;
    return NextResponse.json({ message: finalFallback });
  } catch (err) {
    console.error("whatsapp draft error:", err);
    return NextResponse.json({ error: "Gagal membuat draf promo WA" }, { status: 500 });
  }
}
