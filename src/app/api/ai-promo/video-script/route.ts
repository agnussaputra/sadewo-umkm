export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Belum masuk" }, { status: 401 });

    const body = await req.json();
    const productName = String(body.productName || "Produk Unggulan").trim();
    const price = Number(body.price || 20000);
    const promoNote = String(body.promoNote || "Promo spesial hari ini").trim();

    const storeRes = await query<{ name: string; category: string }>(
      "SELECT name, category FROM stores WHERE id = $1",
      [auth.storeId]
    );
    const store = storeRes.rows[0] || { name: "Toko UMKM", category: "UMKM" };

    const sysPrompt = `Kamu adalah sutradara video pendek TikTok & Instagram Reels spesialis UMKM Indonesia.
Buat panduan rekam video 15 detik TANPA HARUS TAMPIL WAJAH (cukup rekam produk dari HP).
Balas WAJIB dalam JSON valid dengan key:
- hook_text: teks besar pembuka 3 detik pertama agar orang berhenti scroll
- backsound_tip: saran jenis musik/suara tren yang cocok
- scenes: array tepat 3 objek [{ "time": "0-3 detik", "shot": "cara rekam pakai HP", "overlay_text": "teks di layar", "voiceover": "kalimat yang dibaca" }]`;

    const usrPrompt = `Toko: ${store.name} (${store.category})
Produk: ${productName}
Harga: Rp${price.toLocaleString("id-ID")}
Promo: ${promoNote}`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(sysPrompt, usrPrompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.scenes)) {
          return NextResponse.json({
            script: parsed,
            aiEngine: `Groq AI (${modelUsed})`,
          });
        }
      } catch {
        // fallback below
      }
    }

    return NextResponse.json({
      script: {
        hook_text: `Cuma Rp${price.toLocaleString("id-ID")} dapat ${productName} seenak ini?!`,
        backsound_tip: "Gunakan audio akustik ceria / Lo-Fi upbeat volume 25% di bawah suara narasi.",
        scenes: [
          {
            time: "0-3 detik",
            shot: "Rekam close-up produk dari jarak dekat sambil digerakkan pelan di tempat terang.",
            overlay_text: `STOP SCROLL! ${productName} Lagi Promo!`,
            voiceover: `Yang lagi cari ${productName} mantap tapi ramah di kantong, wajib merapat!`,
          },
          {
            time: "4-10 detik",
            shot: "Tunjukkan detail tekstur/kemasan produk dari atas (top-down) dan saat disajikan.",
            overlay_text: `Cuma Rp${price.toLocaleString("id-ID")} • ${promoNote.slice(0, 35)}`,
            voiceover: `Di ${store.name}, semua dibuat fresh setiap hari dan lagi ada ${promoNote}.`,
          },
          {
            time: "11-15 detik",
            shot: "Rekam produk berdampingan dengan kemasan rapi, zoom out perlahan.",
            overlay_text: "Klik Link Bio / Pesan via WA Sekarang!",
            voiceover: `Stok hari ini terbatas banget, langsung klik link WA di bio sekarang ya!`,
          },
        ],
      },
      aiEngine: "Mode Cadangan",
    });
  } catch (err) {
    console.error("Video script error:", err);
    return NextResponse.json({ error: "Gagal membuat skrip video" }, { status: 500 });
  }
}
