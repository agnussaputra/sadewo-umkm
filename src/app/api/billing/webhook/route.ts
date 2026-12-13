import crypto from "crypto";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { COMMERCIAL_PLANS } from "@/app/api/billing/checkout/route";

export const maxDuration = 60;

// POST: Webhook Resmi Midtrans untuk Aktivasi Paket UMKM Otomatis Setelah Pembayaran Lunas
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderId = String(body.order_id || "");
    const statusCode = String(body.status_code || "");
    const grossAmount = String(body.gross_amount || "");
    const signatureKey = String(body.signature_key || "");
    const transactionStatus = String(body.transaction_status || "");
    const fraudStatus = String(body.fraud_status || "accept");

    const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
    if (serverKey) {
      const expected = crypto
        .createHash("sha512")
        .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
        .digest("hex");

      if (expected !== signatureKey) {
        return NextResponse.json({ error: "Invalid Midtrans signature" }, { status: 403 });
      }
    }

    if (!orderId.startsWith("SADEWO-")) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const subscriptionId = orderId.replace(/^SADEWO-/, "");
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
      return NextResponse.json({ error: "Subscription invoice not found" }, { status: 404 });
    }

    const isPaid =
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && fraudStatus === "accept");
    const isExpired = ["expire", "cancel", "deny"].includes(transactionStatus);

    if (isPaid && sub.payment_status !== "paid") {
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
    } else if (isExpired && sub.payment_status === "pending") {
      await query(`UPDATE subscriptions SET payment_status = 'expired' WHERE id = $1`, [sub.id]);
    }

    return NextResponse.json({ ok: true, orderId, status: transactionStatus });
  } catch (err) {
    console.error("Midtrans billing webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
