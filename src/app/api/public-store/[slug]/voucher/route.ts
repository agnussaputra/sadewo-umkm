import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  await ensureCommerceSchema();
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(req.url);
    const code = String(searchParams.get("code") || "").trim().toUpperCase();
    const subtotal = Math.max(0, Number(searchParams.get("subtotal") || 0));

    if (!code) {
      return NextResponse.json({ error: "Masukkan kode voucher terlebih dahulu" }, { status: 400 });
    }

    const res = await query<{ code: string; discount_percent: number; max_discount: string }>(
      `SELECT v.code, v.discount_percent, v.max_discount
       FROM store_vouchers v
       JOIN stores s ON s.id = v.store_id
       WHERE s.slug = $1 AND v.code = $2 AND v.is_active = TRUE
       LIMIT 1`,
      [slug, code]
    );

    const v = res.rows[0];
    if (!v) {
      return NextResponse.json({ error: "Kode voucher tidak valid atau sudah tidak aktif." }, { status: 404 });
    }

    const rawDiscount = Math.round((subtotal * v.discount_percent) / 100);
    const discountAmount = Math.min(rawDiscount, Number(v.max_discount));

    return NextResponse.json({
      valid: true,
      code: v.code,
      discountPercent: v.discount_percent,
      maxDiscount: Number(v.max_discount),
      discountAmount,
    });
  } catch (err) {
    console.error("public voucher check error:", err);
    return NextResponse.json({ error: "Gagal memeriksa voucher" }, { status: 500 });
  }
}
