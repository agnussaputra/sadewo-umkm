import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { callGroqChat } from "@/lib/groq";
import { normalizeWaNumber } from "@/lib/format";
import { ensureStoreFonnteColumn } from "@/lib/wa-store";

export const maxDuration = 60;

// GET: Verifikasi Webhook Resmi untuk Meta WhatsApp Cloud API
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || "sadewo_wa_verify_2026";
  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ status: "SADEWO WhatsApp Webhook Active" });
}

async function sendReplyBack(provider: "fonnte" | "meta_cloud", toPhone: string, text: string, storeFonnteToken?: string | null) {
  const fonnteToken = (storeFonnteToken || "").trim() || (process.env.FONNTE_TOKEN || "").trim();
  if (provider === "fonnte" && fonnteToken) {
    await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: fonnteToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ target: toPhone, message: text, countryCode: "62" }),
    });
  } else if (provider === "meta_cloud" && process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: toPhone,
        type: "text",
        text: { body: text },
      }),
    });
  }
}

// POST: Menerima chat WhatsApp masuk dari pembeli (mendukung Fonnte & Meta WhatsApp Cloud API)
export async function POST(req: Request) {
  try {
    const payload = await req.json();

    let senderPhone = "";
    let senderName = "Pelanggan WA";
    let incomingText = "";
    let receiverDevice = "";
    let provider: "fonnte" | "meta_cloud" = "fonnte";

    // 1. Deteksi format Meta WhatsApp Cloud API
    const metaMsg = payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (metaMsg) {
      provider = "meta_cloud";
      senderPhone = normalizeWaNumber(String(metaMsg.from || ""));
      senderName = String(payload?.entry?.[0]?.changes?.[0]?.value?.contacts?.[0]?.profile?.name || "Pelanggan WA");
      incomingText = String(metaMsg?.text?.body || "").trim();
    } else {
      // 2. Deteksi format Fonnte Webhook ({ sender, message, name, device })
      provider = "fonnte";
      senderPhone = normalizeWaNumber(String(payload?.sender || payload?.pengirim || ""));
      senderName = String(payload?.name || payload?.pushname || "Pelanggan WA").trim();
      incomingText = String(payload?.message || payload?.pesan || "").trim();
      receiverDevice = normalizeWaNumber(String(payload?.device || ""));
    }

    if (!senderPhone || !incomingText) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    await ensureStoreFonnteColumn();
    // Cari toko yang cocok dengan nomor WA device penerima (Multi-Tenant per UMKM!)
    let storeRes = receiverDevice
      ? await query<{ id: string; name: string; slug: string; fonnte_token: string | null; wa_auto_reply_enabled: boolean }>(
          `SELECT id, name, slug, fonnte_token, wa_auto_reply_enabled FROM stores WHERE whatsapp_number LIKE $1 LIMIT 1`,
          [`%${receiverDevice.slice(-9)}%`]
        )
      : { rows: [] as { id: string; name: string; slug: string; fonnte_token: string | null; wa_auto_reply_enabled: boolean }[] };

    if (!storeRes.rows[0]) {
      storeRes = await query<{ id: string; name: string; slug: string; fonnte_token: string | null; wa_auto_reply_enabled: boolean }>(
        `SELECT id, name, slug, fonnte_token, wa_auto_reply_enabled FROM stores ORDER BY created_at DESC LIMIT 1`
      );
    }

    const store = storeRes.rows[0];
    if (!store) {
      return NextResponse.json({ ok: true, ignored: "No store found" });
    }
    if (store.wa_auto_reply_enabled === false) {
      return NextResponse.json({ ok: true, ignored: "Auto-reply paused by store owner" });
    }

    // Auto-capture pembeli ke database CRM customers!
    await query(
      `INSERT INTO customers (store_id, name, whatsapp_number, segment, notes)
       VALUES ($1, $2, $3, 'baru', 'Tercatat otomatis dari chat WhatsApp masuk')
       ON CONFLICT (store_id, whatsapp_number)
       DO UPDATE SET updated_at = NOW()`,
      [store.id, senderName.slice(0, 110), senderPhone]
    );

    // Ambil katalog stok real dari PostgreSQL
    const productsRes = await query<{ name: string; sell_price: string; stock_qty: number; unit: string }>(
      `SELECT name, sell_price, stock_qty, unit FROM products WHERE store_id = $1 AND is_active = TRUE ORDER BY stock_qty DESC LIMIT 40`,
      [store.id]
    );

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://sadewo-umkm.vercel.app").replace(/\/$/, "");
    const etalaseUrl = store.slug ? `${appUrl}/toko/${store.slug}` : appUrl;

    const catalogText = productsRes.rows
      .map((p) => `- ${p.name}: Rp${Number(p.sell_price).toLocaleString("id-ID")} (Stok: ${p.stock_qty} ${p.unit})`)
      .join("\n");

    const systemPrompt = `Kamu adalah admin WhatsApp otomatis 24 jam milik "${store.name}".
Jawab pesan pembeli dengan bahasa Indonesia yang ramah, natural, singkat (maks 3 kalimat), dan akurat berdasarkan STOK ASLI berikut:
${catalogText || "Belum ada daftar produk."}
Link katalog & pesan cepat: ${etalaseUrl}
Jika stok tersedia, sebutkan harga dan tawarkan langsung pesan. Jangan mengarang barang yang tidak ada.`;

    let replyText = await callGroqChat(systemPrompt, incomingText, false);
    if (!replyText) {
      replyText = `Halo Kak ${senderName}! Terima kasih sudah menghubungi ${store.name}. Kakak bisa lihat katalog & stok terbaru kami langsung di ${etalaseUrl}, atau balas pesan ini dengan barang yang dicari ya!`;
    }

    // Kirim balasan otomatis kembali ke WhatsApp pembeli!
    await sendReplyBack(provider, senderPhone, replyText, store.fonnte_token);

    return NextResponse.json({
      ok: true,
      store: store.name,
      repliedTo: senderPhone,
      reply: replyText,
    });
  } catch (err) {
    console.error("whatsapp webhook error:", err);
    return NextResponse.json({ ok: false, error: "Webhook processing error" }, { status: 500 });
  }
}
