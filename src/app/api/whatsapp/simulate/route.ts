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
    const customerMessage = String(body.message || "").trim();
    if (!customerMessage) {
      return NextResponse.json({ error: "Ketik pesan simulasi pembeli dulu" }, { status: 400 });
    }

    const [store, productsRes] = await Promise.all([
      getActiveStore(session.storeId),
      query<{ name: string; sell_price: string; stock_qty: number; unit: string }>(
        "SELECT name, sell_price, stock_qty, unit FROM products WHERE store_id = $1 AND is_active = TRUE",
        [session.storeId]
      ),
    ]);

    const catalogContext = productsRes.rows
      .map(
        (p) =>
          `- ${p.name}: Rp${Number(p.sell_price).toLocaleString("id-ID")} (Stok tersedia: ${p.stock_qty} ${p.unit})`
      )
      .join("\n");

    const systemPrompt = `Kamu adalah admin WhatsApp otomatis 24 jam milik toko "${store?.name || "Toko UMKM"}".
Jawab pertanyaan pembeli dengan sopan, ramah, singkat (maksimal 3 kalimat), dalam bahasa Indonesia sehari-hari.
Gunakan HANYA data katalog & stok asli berikut ini:
${catalogContext || "Belum ada produk terdaftar."}
Jika produk tersedia, sebutkan harga dan ajak langsung pesan.`;

    const aiReply = await callGroqChat(systemPrompt, customerMessage, false);

    if (aiReply) {
      return NextResponse.json({ reply: aiReply, poweredBy: "Groq AI" });
    }

    // Fallback cerdas membaca stok langsung jika GROQ_API_KEY belum diisi
    const lower = customerMessage.toLowerCase();
    const matched = productsRes.rows.find((p) =>
      lower.includes(p.name.toLowerCase().split(" ")[0]) || lower.includes(p.name.toLowerCase())
    );

    if (matched) {
      const harga = Number(matched.sell_price).toLocaleString("id-ID");
      const reply =
        matched.stock_qty > 0
          ? `Halo Kak! ${matched.name} masih ready ya, stok sisa ${matched.stock_qty} ${matched.unit}. Harganya Rp${harga}. Mau pesan berapa nih Kak?`
          : `Halo Kak, mohon maaf ${matched.name} saat ini sedang habis. Nanti kami kabari begitu restok ya!`;
      return NextResponse.json({ reply, poweredBy: "SADEWO Smart Fallback" });
    }

    return NextResponse.json({
      reply: `Halo Kak! Selamat datang di ${store?.name || "toko kami"}. Saat ini kami punya ${productsRes.rows.length} menu/produk ready. Kakak lagi cari produk apa nih?`,
      poweredBy: "SADEWO Smart Fallback",
    });
  } catch (err) {
    console.error("whatsapp simulate error:", err);
    return NextResponse.json({ error: "Gagal menjalankan simulator balas chat" }, { status: 500 });
  }
}
