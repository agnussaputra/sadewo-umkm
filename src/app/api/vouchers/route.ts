import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();
  try {
    const res = await query<{
      id: string;
      code: string;
      discount_percent: number;
      max_discount: string;
      is_active: boolean;
      created_at: string;
    }>(
      `SELECT id, code, discount_percent, max_discount, is_active, created_at
       FROM store_vouchers
       WHERE store_id = $1
       ORDER BY created_at DESC`,
      [session.storeId]
    );
    return NextResponse.json({
      vouchers: res.rows.map((v) => ({
        id: v.id,
        code: v.code,
        discountPercent: v.discount_percent,
        maxDiscount: Number(v.max_discount),
        isActive: v.is_active,
      })),
    });
  } catch (err) {
    console.error("vouchers GET error:", err);
    return NextResponse.json({ error: "Gagal memuat voucher" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const discountPercent = Math.min(80, Math.max(1, Math.round(Number(body.discountPercent) || 10)));
    const maxDiscount = Math.max(1000, Math.round(Number(body.maxDiscount) || 25000));

    if (code.length < 3) {
      return NextResponse.json({ error: "Kode voucher minimal 3 huruf/angka (contoh: NGOPI10)" }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO store_vouchers (store_id, code, discount_percent, max_discount, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       ON CONFLICT (store_id, code)
       DO UPDATE SET discount_percent = EXCLUDED.discount_percent, max_discount = EXCLUDED.max_discount, is_active = TRUE
       RETURNING id, code, discount_percent, max_discount, is_active`,
      [session.storeId, code, discountPercent, maxDiscount]
    );

    return NextResponse.json({ ok: true, voucher: res.rows[0], message: `Voucher ${code} (${discountPercent}%) aktif!` });
  } catch (err) {
    console.error("vouchers POST error:", err);
    return NextResponse.json({ error: "Gagal menyimpan voucher" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureCommerceSchema();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID voucher diperlukan" }, { status: 400 });

  try {
    await query("DELETE FROM store_vouchers WHERE id = $1 AND store_id = $2", [id, session.storeId]);
    return NextResponse.json({ ok: true, message: "Voucher dihapus." });
  } catch (err) {
    console.error("vouchers DELETE error:", err);
    return NextResponse.json({ error: "Gagal menghapus voucher" }, { status: 500 });
  }
}
