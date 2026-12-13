export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { customerSchema } from "@/lib/validators";
import { normalizeWaNumber } from "@/lib/format";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [customersRes, campaignsRes] = await Promise.all([
    query(
      `SELECT id, name, whatsapp_number, segment, total_orders, total_spent, last_order_at, notes
       FROM customers WHERE store_id = $1 ORDER BY total_spent DESC, created_at DESC`,
      [session.storeId]
    ),
    query(
      `SELECT id, title, target_segment, message_template, recipient_count, status, created_at
       FROM wa_campaigns WHERE store_id = $1 ORDER BY created_at DESC LIMIT 10`,
      [session.storeId]
    ),
  ]);

  return NextResponse.json({
    customers: customersRes.rows,
    campaigns: campaignsRes.rows,
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

    if (body.action === "create_campaign") {
      const title = String(body.title || "Promo WhatsApp").trim();
      const targetSegment = String(body.target_segment || "semua");
      const messageTemplate = String(body.message_template || "").trim();
      const recipientCount = Number(body.recipient_count || 0);

      if (!messageTemplate) {
        return NextResponse.json({ error: "Isi pesan promo wajib diisi" }, { status: 400 });
      }

      const res = await query(
        `INSERT INTO wa_campaigns (store_id, title, target_segment, message_template, recipient_count, status)
         VALUES ($1, $2, $3, $4, $5, 'ready') RETURNING *`,
        [session.storeId, title, targetSegment, messageTemplate, recipientCount]
      );
      return NextResponse.json({ campaign: res.rows[0] }, { status: 201 });
    }

    const parsed = customerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data pelanggan tidak valid" }, { status: 400 });
    }

    const d = parsed.data;
    const wa = normalizeWaNumber(d.whatsapp_number);
    const res = await query(
      `INSERT INTO customers (store_id, name, whatsapp_number, segment, notes)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (store_id, whatsapp_number)
       DO UPDATE SET name = EXCLUDED.name, segment = EXCLUDED.segment, notes = EXCLUDED.notes
       RETURNING *`,
      [session.storeId, d.name, wa, d.segment, d.notes]
    );

    return NextResponse.json({ customer: res.rows[0] }, { status: 201 });
  } catch (err) {
    console.error("whatsapp POST error:", err);
    return NextResponse.json({ error: "Gagal menyimpan data WhatsApp" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    let customerId = String(searchParams.get("id") || "").trim();
    if (!customerId) {
      const body = await req.json().catch(() => ({}));
      customerId = String(body.id || body.customer_id || "").trim();
    }
    if (!customerId) {
      return NextResponse.json({ error: "ID pelanggan tidak valid" }, { status: 400 });
    }

    const res = await query(
      `DELETE FROM customers WHERE id = $1 AND store_id = $2 RETURNING id, name`,
      [customerId, session.storeId]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Kontak pelanggan tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({
      message: `Kontak "${res.rows[0].name}" dihapus dari CRM.`,
      deletedId: res.rows[0].id,
    });
  } catch (err) {
    console.error("whatsapp DELETE error:", err);
    return NextResponse.json({ error: "Gagal menghapus kontak pelanggan" }, { status: 500 });
  }
}
