import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { billingSchema } from "@/lib/validators";
import { COMMERCIAL_PLANS } from "@/lib/billing-plans";

export const maxDuration = 60;

function canUseDemoUpgrade(email?: string | null): boolean {
  if (process.env.ALLOW_DEMO_UPGRADE === "true") return true;
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAIL || "bastukagnus@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase());
  return admins.includes(email.trim().toLowerCase());
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [store, historyRes] = await Promise.all([
    getActiveStore(session.storeId),
    query(
      "SELECT id, plan_code, amount_idr, tokens_added, payment_status, valid_until, created_at FROM subscriptions WHERE store_id = $1 ORDER BY created_at DESC LIMIT 10",
      [session.storeId]
    ),
  ]);

  return NextResponse.json({
    store,
    history: historyRes.rows,
    canDemoUpgrade: canUseDemoUpgrade(session.email),
  });
}

// POST: Aktivasi instan khusus Mode Demo Presentasi atau Owner Admin (bukan untuk pembeli biasa!)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!canUseDemoUpgrade(session.email)) {
    return NextResponse.json(
      { error: "Aktivasi instan hanya tersedia untuk Owner/Demo. Silakan gunakan tombol Bayar & Aktifkan Sekarang." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = billingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Paket tidak valid" }, { status: 400 });
    }

    const planInfo = COMMERCIAL_PLANS[parsed.data.plan_code];

    await query(
      `INSERT INTO subscriptions (store_id, plan_code, amount_idr, tokens_added, payment_status, valid_until)
       VALUES ($1, $2, $3, $4, 'paid', NOW() + INTERVAL '30 days')`,
      [session.storeId, parsed.data.plan_code, planInfo.amount, planInfo.tokens]
    );

    const updated = await query<{ subscription_plan: "free" | "pro" | "b2b"; ai_token_balance: number }>(
      `UPDATE stores
       SET
         subscription_plan = COALESCE($2, subscription_plan),
         ai_token_balance = ai_token_balance + $3,
         monthly_ai_quota = CASE WHEN $2 IS NOT NULL THEN $3 ELSE monthly_ai_quota END,
         updated_at = NOW()
       WHERE id = $1
       RETURNING subscription_plan, ai_token_balance`,
      [session.storeId, planInfo.plan, planInfo.tokens]
    );

    return NextResponse.json({
      message: `${planInfo.label} berhasil diaktifkan!`,
      store: updated.rows[0],
    });
  } catch (err) {
    console.error("billing POST error:", err);
    return NextResponse.json({ error: "Gagal memproses paket langganan" }, { status: 500 });
  }
}
