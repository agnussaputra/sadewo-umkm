export const maxDuration = 60;

import { NextResponse } from "next/server";
import { callGroqChatWithMeta, isGroqConfigured } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const businessType = String(body.businessType || "Kedai Kopi").trim();
    const product = String(body.product || "Es Kopi Susu").trim();
    const goal = String(body.goal || "Naikkan penjualan harian").trim();

    const systemPrompt = `Kamu adalah SADEWO AI, asisten bisnis cerdas untuk UMKM Indonesia.
Berikan strategi instan yang sangat konkret dalam bahasa Indonesia sehari-hari.
WAJIB balas JSON valid dengan key persis:
{"promoIdea":"...","whatsappCaption":"...","stockTip":"...","bestTime":"..."}`;

    const userPrompt = `Jenis Usaha UMKM: ${businessType}
Produk Utama: ${product}
Target Pemilik: ${goal}`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(systemPrompt, userPrompt, true);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return NextResponse.json({
          result: {
            promoIdea: String(parsed.promoIdea || ""),
            whatsappCaption: String(parsed.whatsappCaption || ""),
            stockTip: String(parsed.stockTip || ""),
            bestTime: String(parsed.bestTime || "11:30 WIB & 18:30 WIB"),
          },
          groqActive: true,
          aiEngine: `Groq AI (${modelUsed})`,
        });
      } catch {
        // fallback below
      }
    }

    return NextResponse.json({
      result: {
        promoIdea: `Paket Hemat ${product}: Beli 2 lebih hemat 15% khusus pemesanan hari ini untuk menarik pembeli baru di sekitar lokasi ${businessType}.`,
        whatsappCaption: `Halo Kak! Spesial hari ini di ${businessType} kami, ${product} lagi ada promo hemat nih. Stok terbatas hari ini, yuk langsung balas chat ini buat pesan!`,
        stockTip: `Catat penjualan ${product} di kasir & marketplace tiap malam agar SADEWO otomatis menghitung kebutuhan bahan baku 7 hari ke depan.`,
        bestTime: "11:00 WIB (jelang istirahat) & 18:30 WIB (jam santai)",
      },
      groqActive: isGroqConfigured(),
      aiEngine: isGroqConfigured() ? "Groq AI" : "Mode Simulasi (Isi GROQ_API_KEY di Vercel untuk AI Live)",
    });
  } catch (err) {
    console.error("public-ai-demo error:", err);
    return NextResponse.json({ error: "Gagal menjalankan demo AI" }, { status: 500 });
  }
}
