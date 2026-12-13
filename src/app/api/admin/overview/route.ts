import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { COMMERCIAL_PLANS } from "@/lib/billing-plans";

export const maxDuration = 60;

function isOwnerAdmin(email?: string | null): boolean {
  if (!email) return false;
  const adminEmails = (process.env.ADMIN_EMAIL || "bastukagnus@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(email.trim().toLowerCase());
}

// GET: Ringkasan SaaS Founder/Owner (Semua UMKM terdaftar, tagihan pending, total omzet langganan)
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isOwnerAdmin(session.email)) {
    return NextResponse.json({ error: "Khusus Owner Admin SADEWO" }, { status: 403 });
  }

  try {
    const [storesRes, subsRes, statsRes] = await Promise.all([
      query<{
        id: string;
        name: string;
        slug: string;
        category: string;
        whatsapp_number: string;
        subscription_plan: string;
        ai_token_balance: number;
        owner_name: string;
        owner_email: string;
        created_at: string;
      }>(
        `SELECT s.id, s.name, s.slug, s.category, s.whatsapp_number, s.subscription_plan,
                s.ai_token_balance, u.name AS owner_name, u.email AS owner_email, s.created_at
         FROM stores s
         JOIN users u ON u.id = s.owner_id
         ORDER BY s.created_at DESC
         LIMIT 100`
      ),
      query<{
        id: string;
        store_id: string;
        store_name: string;
        owner_email: string;
        whatsapp_number: string;
        plan_code: string;
        amount_idr: number;
        tokens_added: number;
        payment_status: string;
        created_at: string;
      }>(
        `SELECT sub.id, sub.store_id, s.name AS store_name, u.email AS owner_email,
                s.whatsapp_number, sub.plan_code, sub.amount_idr, sub.tokens_added,
                sub.payment_status, sub.created_at
         FROM subscriptions sub
         JOIN stores s ON s.id = sub.store_id
         JOIN users u ON u.id = s.owner_id
         ORDER BY CASE WHEN sub.payment_status = 'pending' THEN 0 ELSE 1 END, sub.created_at DESC
         LIMIT 50`
      ),
      query<{ total_paid: string; paid_count: string; pending_count: string }>(
        `SELECT
           COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN amount_idr ELSE 0 END), 0) AS total_paid,
           COUNT(*) FILTER (WHERE payment_status = 'paid') AS paid_count,
           COUNT(*) FILTER (WHERE payment_status = 'pending') AS pending_count
         FROM subscriptions`
      ),
    ]);

    return NextResponse.json({
      stats: {
        totalStores: storesRes.rows.length,
        proStores: storesRes.rows.filter((s) => s.subscription_plan === "pro" || s.subscription_plan === "b2b").length,
        totalRevenueIdr: Number(statsRes.rows[0]?.total_paid || 0),
        paidInvoices: Number(statsRes.rows[0]?.paid_count || 0),
        pendingInvoices: Number(statsRes.rows[0]?.pending_count || 0),
      },
      stores: storesRes.rows,
      subscriptions: subsRes.rows,
    });
  } catch (err) {
    console.error("admin overview GET error:", err);
    return NextResponse.json({ error: "Gagal memuat data owner admin" }, { status: 500 });
  }
}

// POST: 1-Klik Approve / Reject Tagihan Transfer Manual dari Pembeli UMKM
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isOwnerAdmin(session.email)) {
    return NextResponse.json({ error: "Khusus Owner Admin SADEWO" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const subscriptionId = String(body.subscriptionId || "").trim();
    const action = String(body.action || "approve");

    if (!subscriptionId) {
      return NextResponse.json({ error: "ID tagihan tidak valid" }, { status: 400 });
    }

    const subRes = await query<{
      id: string;
      store_id: string;
      plan_code: keyof typeof COMMERCIAL_PLANS;
      payment_status: string;
    }>(
      `SELECT id, store_id, plan_code, payment_status FROM subscriptions WHERE id = $1 LIMIT 1`,
      [subscriptionId]
    );

    const sub = subRes.rows[0];
    if (!sub) {
      return NextResponse.json({ error: "Tagihan tidak ditemukan" }, { status: 404 });
    }

    if (action === "reject") {
      await query(`UPDATE subscriptions SET payment_status = 'expired' WHERE id = $1`, [sub.id]);
      return NextResponse.json({ ok: true, message: "Tagihan ditandai kedaluwarsa." });
    }

    if (sub.payment_status === "paid") {
      return NextResponse.json({ ok: true, message: "Tagihan ini sudah lunas sebelumnya." });
    }

    const planInfo = COMMERCIAL_PLANS[sub.plan_code];
    await query(
      `UPDATE subscriptions SET payment_status = 'paid', valid_until = NOW() + INTERVAL '30 days' WHERE id = $1`,
      [sub.id]
    );

    if (planInfo) {
      await query(
        `UPDATE stores
         SET
           subscription_plan = COALESCE($2, subscription_plan),
           ai_token_balance = ai_token_balance + $3,
           monthly_ai_quota = CASE WHEN $2 IS NOT NULL THEN $3 ELSE monthly_ai_quota END,
           updated_at = NOW()
         WHERE id = $1`,
        [sub.store_id, planInfo.plan, planInfo.tokens]
      );
    }

    return NextResponse.json({
      ok: true,
      message: `Pembayaran dikonfirmasi! Paket ${planInfo?.label || sub.plan_code} langsung aktif di akun toko.`,
    });
  } catch (err) {
    console.error("admin overview POST error:", err);
    return NextResponse.json({ error: "Gagal memproses persetujuan tagihan" }, { status: 500 });
  }
}
