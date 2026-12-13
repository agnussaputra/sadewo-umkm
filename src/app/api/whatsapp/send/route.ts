import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { normalizeWaNumber } from "@/lib/format";
import { getStoreFonnteToken } from "@/lib/wa-store";

export const maxDuration = 60;

type WaProvider = "fonnte" | "meta_cloud" | "wa_me_direct";

function detectProvider(storeFonnteToken?: string): { provider: WaProvider; label: string; connected: boolean; activeFonnteToken: string } {
  const ownToken = (storeFonnteToken || "").trim();
  if (ownToken.length > 6 && !ownToken.includes("isi_token")) {
    return {
      provider: "fonnte",
      label: "Fonnte WhatsApp Toko Sendiri (Otomatis)",
      connected: true,
      activeFonnteToken: ownToken,
    };
  }
  const fonnteToken = (process.env.FONNTE_TOKEN || "").trim();
  if (fonnteToken && fonnteToken.length > 6 && !fonnteToken.includes("isi_token")) {
    return {
      provider: "fonnte",
      label: "Fonnte WhatsApp API (Otomatis)",
      connected: true,
      activeFonnteToken: fonnteToken,
    };
  }
  const metaToken = (process.env.WHATSAPP_ACCESS_TOKEN || "").trim();
  const metaPhoneId = (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();
  if (metaToken && metaPhoneId && metaToken.length > 10) {
    return {
      provider: "meta_cloud",
      label: "Meta WhatsApp Cloud API (Resmi)",
      connected: true,
      activeFonnteToken: "",
    };
  }
  return {
    provider: "wa_me_direct",
    label: "Direct WhatsApp 1-Klik (wa.me)",
    connected: false,
    activeFonnteToken: "",
  };
}

async function sendViaFonnte(phone: string, message: string, token: string): Promise<{ ok: boolean; detail: string }> {
  const res = await fetch("https://api.fonnte.com/send", {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      target: phone,
      message,
      countryCode: "62",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data?.status !== false) {
    return { ok: true, detail: data?.detail || "Terkirim via Fonnte" };
  }
  return { ok: false, detail: data?.reason || data?.detail || `HTTP ${res.status}` };
}

async function sendViaMetaCloud(phone: string, message: string): Promise<{ ok: boolean; detail: string }> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN!;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "text",
      text: { body: message },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data?.messages?.[0]?.id) {
    return { ok: true, detail: `Terkirim (ID: ${data.messages[0].id})` };
  }
  return { ok: false, detail: data?.error?.message || `HTTP ${res.status}` };
}

// GET: Cek status koneksi gateway WhatsApp & URL Webhook
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [store, storeToken] = await Promise.all([getActiveStore(session.storeId), getStoreFonnteToken(session.storeId)]);
  const status = detectProvider(storeToken);
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://sadewo-umkm.vercel.app").replace(/\/$/, "");

  return NextResponse.json({
    ...status,
    storeWhatsapp: store?.whatsapp_number || "",
    storeSlug: store?.slug || "",
    webhookUrl: `${appUrl}/api/whatsapp/webhook`,
  });
}

// POST: Kirim pesan WhatsApp nyata (1 nomor atau broadcast segmen)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const messageTemplate = String(body.message || "").trim();
    const title = String(body.title || "Pengiriman WhatsApp CRM").trim();
    const segment = String(body.segment || "semua");
    const singlePhone = String(body.phone || "").trim();
    const singleName = String(body.name || "Pelanggan").trim();

    if (!messageTemplate) {
      return NextResponse.json({ error: "Isi pesan WhatsApp wajib diisi" }, { status: 400 });
    }

    const storeToken = await getStoreFonnteToken(session.storeId);
    const status = detectProvider(storeToken);
    let recipients: { id?: string; name: string; phone: string }[] = [];

    if (singlePhone) {
      recipients = [{ name: singleName, phone: normalizeWaNumber(singlePhone) }];
    } else {
      const custRes = await query<{ id: string; name: string; whatsapp_number: string; segment: string }>(
        `SELECT id, name, whatsapp_number, segment FROM customers WHERE store_id = $1 ORDER BY total_spent DESC`,
        [session.storeId]
      );
      const filtered =
        segment === "semua" ? custRes.rows : custRes.rows.filter((c) => c.segment === segment);
      recipients = filtered.map((c) => ({
        id: c.id,
        name: c.name,
        phone: normalizeWaNumber(c.whatsapp_number),
      }));
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: "Belum ada nomor pelanggan pada segmen ini. Tambahkan minimal 1 pelanggan dulu." },
        { status: 400 }
      );
    }

    const results: {
      name: string;
      phone: string;
      status: "sent" | "failed" | "ready_wa_me";
      detail: string;
      waUrl: string;
    }[] = [];

    let sentCount = 0;

    for (const r of recipients) {
      const personalized = messageTemplate.replace(/\{nama\}/gi, r.name);
      const waUrl = `https://wa.me/${r.phone}?text=${encodeURIComponent(personalized)}`;

      if (status.provider === "fonnte") {
        const res = await sendViaFonnte(r.phone, personalized, status.activeFonnteToken);
        if (res.ok) sentCount++;
        results.push({
          name: r.name,
          phone: r.phone,
          status: res.ok ? "sent" : "failed",
          detail: res.detail,
          waUrl,
        });
      } else if (status.provider === "meta_cloud") {
        const res = await sendViaMetaCloud(r.phone, personalized);
        if (res.ok) sentCount++;
        results.push({
          name: r.name,
          phone: r.phone,
          status: res.ok ? "sent" : "failed",
          detail: res.detail,
          waUrl,
        });
      } else {
        results.push({
          name: r.name,
          phone: r.phone,
          status: "ready_wa_me",
          detail: "Siap dibuka di aplikasi WhatsApp",
          waUrl,
        });
      }
    }

    // Simpan riwayat kampanye ke database
    const validSeg = ["semua", "baru", "langganan", "tidak_aktif", "vip"].includes(segment) ? segment : "semua";
    const campaignStatus = sentCount > 0 ? "sent" : "ready";
    await query(
      `INSERT INTO wa_campaigns (store_id, title, target_segment, message_template, recipient_count, status)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [session.storeId, title, validSeg, messageTemplate, recipients.length, campaignStatus]
    );

    return NextResponse.json({
      provider: status.provider,
      providerLabel: status.label,
      connected: status.connected,
      totalRecipients: recipients.length,
      sentCount,
      results,
    });
  } catch (err) {
    console.error("whatsapp send error:", err);
    return NextResponse.json({ error: "Gagal memproses pengiriman WhatsApp" }, { status: 500 });
  }
}
