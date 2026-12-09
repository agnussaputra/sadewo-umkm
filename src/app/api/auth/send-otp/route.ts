import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { sendOtpEmail } from "@/lib/brevo";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "Pemilik UMKM").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Format email tidak valid" }, { status: 400 });
    }

    const existing = await query("SELECT id FROM users WHERE email = $1 LIMIT 1", [email]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: "Email sudah terdaftar. Silakan masuk." }, { status: 409 });
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    await query(
      `INSERT INTO email_otps (email, otp_code, purpose, expires_at)
       VALUES ($1, $2, 'register', NOW() + INTERVAL '10 minutes')`,
      [email, otpCode]
    );

    const mailRes = await sendOtpEmail(email, otpCode, name);
    if (!mailRes.sent) {
      return NextResponse.json({ error: "Gagal mengirim email OTP via Brevo" }, { status: 500 });
    }

    return NextResponse.json({
      message: mailRes.devFallback
        ? "Mode dev aktif: BREVO_API_KEY belum diisi, gunakan kode OTP di bawah."
        : "Kode OTP 6 digit telah dikirim ke email kamu.",
      devOtp: mailRes.devFallback ? otpCode : undefined,
    });
  } catch (err) {
    console.error("send-otp error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan saat mengirim OTP" }, { status: 500 });
  }
}
