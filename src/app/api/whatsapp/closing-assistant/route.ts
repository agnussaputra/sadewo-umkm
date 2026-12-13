export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta, callGroqVisionWithMeta } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Belum masuk" }, { status: 401 });

    const body = await req.json();
    let buyerMessage = String(body.buyerMessage || body.chatText || "").trim();
    const screenshotDataUrl = String(body.screenshotDataUrl || body.imageBase64 || "");

    const [storeRes, prodRes] = await Promise.all([
      query<{ name: string; category: string }>("SELECT name, category FROM stores WHERE id = $1", [auth.storeId]),
      query<{ name: string; sell_price: string; stock_qty: number; unit: string }>(
        "SELECT name, sell_price, stock_qty, unit FROM products WHERE store_id = $1 AND is_active = true ORDER BY stock_qty DESC LIMIT 12",
        [auth.storeId]
      ),
    ]);

    const store = storeRes.rows[0] || { name: "Toko UMKM", category: "UMKM" };
    const catalogStr = prodRes.rows
      .map((p) => `- ${p.name}: Rp${Number(p.sell_price).toLocaleString("id-ID")} (stok ${p.stock_qty} ${p.unit})`)
      .join("\n");

    let visionUsed: string | null = null;
    if (screenshotDataUrl.startsWith("data:image/")) {
      const vis = await callGroqVisionWithMeta(
        "Kamu adalah pembaca screenshot chat WhatsApp pembeli. Ekstrak pertanyaan atau pesan terakhir dari pembeli dalam bahasa Indonesia singkat (maksimal 2 kalimat).",
        "Apa isi pesan terakhir dari calon pembeli pada screenshot chat WhatsApp ini?",
        screenshotDataUrl,
        false
      );
      if (vis.text) {
        buyerMessage = vis.text;
        visionUsed = vis.modelUsed;
      }
    }

    if (!buyerMessage) {
      return NextResponse.json(
        { error: "Tempel chat pembeli atau unggah screenshot chat WhatsApp terlebih dahulu." },
        { status: 400 }
      );
    }

    const sysPrompt = `Kamu adalah Master Sales Closing WhatsApp untuk UMKM Indonesia bernama SADEWO.
Berdasarkan data stok ASLI toko dan pesan calon pembeli, buat 3 opsi balasan siap kirim agar pembeli langsung jadi beli (closing) dan tidak kabur.
WAJIB balas JSON valid dengan key:
- diagnosis: parsed.detected_intent || "Analisis chat pembeli",
        detected_intent: analisis singkat niat/keberatan pembeli (contoh: "Pembeli ragu soal harga & ingin tahu stok")
- replies: array tepat 3 objek [{ "style": "Ramah & Cepat" | "Persuasif + Upsell Paket" | "Solusi Hemat / Alternatif", "text": "isi balasan WA siap kirim yang natural seperti manusia" }]`;

    const usrPrompt = `Toko: ${store.name} (${store.category})
Katalog & Stok Asli:
${catalogStr || "- Produk unggulan tersedia"}

Pesan Pembeli:
"${buyerMessage}"`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(sysPrompt, usrPrompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.replies)) {
          return NextResponse.json({
            extractedMessage: buyerMessage,
            detectedIntent: String(parsed.detected_intent || "Calon pembeli tertarik & butuh kepastian cepat"),
            replies: parsed.replies,
            aiEngine: visionUsed
              ? `Groq Vision (${visionUsed}) + LLM (${modelUsed})`
              : `Groq AI (${modelUsed})`,
          });
        }
      } catch {
        // fallback below
      }
    }

    const firstProd = prodRes.rows[0]?.name || "produk favorit kami";
    return NextResponse.json({
      extractedMessage: buyerMessage,
      detectedIntent: "Pembeli butuh kepastian cepat dan penawaran menarik",
      replies: [
        {
          style: "Ramah & Cepat",
          text: `Halo Kak! Terima kasih sudah chat ${store.name}. Untuk ${firstProd} hari ini masih ready ya Kak, fresh baru dibuat. Mau dipesankan berapa pcs Kak?`,
        },
        {
          style: "Persuasif + Upsell Paket",
          text: `Ready Kak! Kebetulan hari ini ada promo khusus kalau ambil 2 pcs lebih hemat dan langsung kami prioritaskan kirim sekarang. Mau sekalian saya catatkan pesanan Kakak?`,
        },
        {
          style: "Solusi Hemat / Alternatif",
          text: `Tenang Kak, di ${store.name} ada pilihan paket hemat yang ramah di kantong tapi porsinya tetap puas. Kalau Kakak mau coba dulu 1 paket, bisa langsung saya kirim info rinciannya ya!`,
        },
      ],
      aiEngine: "Mode Cadangan",
    });
  } catch (err) {
    console.error("Closing assistant error:", err);
    return NextResponse.json({ error: "Gagal membuat balasan closing AI" }, { status: 500 });
  }
}
