import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { billingSchema } from "@/lib/validators";
import { normalizeWaNumber } from "@/lib/format";

export const maxDuration = 60;

export const COMMERCIAL_PLANS = {
  token_25k: {
    amount: 25000,
    tokens: 50,
    plan: null as null | "pro" | "b2b",
    label: "Top-Up Token Hemat (+50 Kuota AI)",
  },
  pro_149k: {
    amount: 149000,
    tokens: 300,
    plan: "pro" as const,
    label: "Langganan SADEWO Pro UMKM (30 Hari)",
  },
  b2b_499k: {
    amount: 499000,
    tokens: 1500,
    plan: "b2b" as const,
    label: "Lisensi SADEWO Bisnis & Multi-Cabang (30 Hari)",
  },
};

function isMidtransConfigured(): boolean {
  const key = (process.env.MIDTRANS_SERVER_KEY || "").trim();
  return Boolean(key && key.length > 10 && !key.includes("isi_midtrans"));
}

// GET: Status Payment Gateway & Informasi Rekening Komersial SADEWO
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const midtransActive = isMidtransConfigured();
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://sadewo-umkm.vercel.app").replace(/\/$/, "");

  return NextResponse.json({
    gatewayMode: midtransActive ? "midtrans" : "manual_qris_wa",
    gatewayLabel: midtransActive
      ? isProduction
        ? "Midtrans Live (QRIS, GoPay, OVO, DANA, Transfer VA)"
        : "Midtrans Sandbox (QRIS, E-Wallet & VA)"
      : "Pembayaran Langsung (Transfer Bank / QRIS + Konfirmasi WA Admin)",
    isProduction,
    midtransClientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "",
    webhookUrl: `${appUrl}/api/billing/webhook`,
    bankInfo: {
      bankName: process.env.SADEWO_PAYMENT_BANK || "Bank BCA / QRIS SADEWO",
      accountNumber: process.env.SADEWO_PAYMENT_ACCOUNT || "Atur di Vercel Env: SADEWO_PAYMENT_ACCOUNT",
      accountHolder: process.env.SADEWO_PAYMENT_HOLDER || "SADEWO Teknologi UMKM",
      adminWa: normalizeWaNumber(process.env.SADEWO_ADMIN_WA || "0895320505123"),
    },
  });
}

// POST: Buat Invoice Langganan Nyata (Midtrans Snap atau Invoice Manual + WA Konfirmasi)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = billingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pilihan paket tidak valid" }, { status: 400 });
    }

    const planCode = parsed.data.plan_code;
    const planInfo = COMMERCIAL_PLANS[planCode];
    const store = await getActiveStore(session.storeId);

    // 1. Buat tagihan PENDING di database subscriptions
    const subRes = await query<{ id: string }>(
      `INSERT INTO subscriptions (store_id, plan_code, amount_idr, tokens_added, payment_status, valid_until)
       VALUES ($1, $2, $3, $4, 'pending', NOW() + INTERVAL '30 days')
       RETURNING id`,
      [session.storeId, planCode, planInfo.amount, planInfo.tokens]
    );

    const subscriptionId = subRes.rows[0].id;
    const orderId = `SADEWO-${subscriptionId}`;
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://sadewo-umkm.vercel.app").replace(/\/$/, "");

    // 2. Jika MIDTRANS_SERVER_KEY aktif, buat transaksi Midtrans Snap asli (QRIS, VA, E-Wallet)
    if (isMidtransConfigured()) {
      const serverKey = process.env.MIDTRANS_SERVER_KEY!;
      const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
      const snapBase = isProd
        ? "https://app.midtrans.com/snap/v1/transactions"
        : "https://app.sandbox.midtrans.com/snap/v1/transactions";

      const authHeader = "Basic " + Buffer.from(`${serverKey}:`).toString("base64");
      const snapRes = await fetch(snapBase, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: orderId,
            gross_amount: planInfo.amount,
          },
          item_details: [
            {
              id: planCode,
              price: planInfo.amount,
              quantity: 1,
              name: planInfo.label.slice(0, 50),
            },
          ],
          customer_details: {
            first_name: store?.name || session.name || "Pemilik UMKM",
            email: session.email,
            phone: store?.whatsapp_number || "",
          },
          callbacks: {
            finish: `${appUrl}/langganan?payment=finish&order_id=${orderId}`,
          },
        }),
      });

      const snapData = await snapRes.json().catch(() => ({}));
      if (snapRes.ok && snapData?.redirect_url) {
        return NextResponse.json({
          mode: "midtrans",
          orderId,
          subscriptionId,
          amount: planInfo.amount,
          planLabel: planInfo.label,
          snapToken: snapData.token,
          redirectUrl: snapData.redirect_url,
        });
      }

      console.error("Midtrans Snap error:", snapData);
    }

    // 3. Mode Pembayaran Langsung (Transfer / QRIS + Konfirmasi WA Admin SADEWO)
    const adminWa = normalizeWaNumber(process.env.SADEWO_ADMIN_WA || "0895320505123");
    const bankName = process.env.SADEWO_PAYMENT_BANK || "Bank BCA / QRIS SADEWO";
    const accountNumber = process.env.SADEWO_PAYMENT_ACCOUNT || "Hubungi Admin WA untuk QRIS";
    const accountHolder = process.env.SADEWO_PAYMENT_HOLDER || "SADEWO Teknologi UMKM";

    const waConfirmText = [
      `Halo Admin SADEWO, saya ingin konfirmasi pembayaran langganan:`,
      `• Invoice: ${orderId.slice(0, 15).toUpperCase()}`,
      `• Nama Toko: ${store?.name || "-"}`,
      `• Email Akun: ${session.email}`,
      `• Paket: ${planInfo.label}`,
      `• Nominal: Rp${planInfo.amount.toLocaleString("id-ID")}`,
      `Berikut saya lampirkan bukti transfernya ya.`,
    ].join("\n");

    return NextResponse.json({
      mode: "manual_qris_wa",
      orderId,
      subscriptionId,
      amount: planInfo.amount,
      planLabel: planInfo.label,
      bankInfo: {
        bankName,
        accountNumber,
        accountHolder,
        adminWa,
      },
      confirmWaUrl: `https://wa.me/${adminWa}?text=${encodeURIComponent(waConfirmText)}`,
    });
  } catch (err) {
    console.error("billing checkout error:", err);
    return NextResponse.json({ error: "Gagal membuat tagihan pembayaran" }, { status: 500 });
  }
}
