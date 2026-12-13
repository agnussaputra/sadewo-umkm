import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { sendOtpEmail } from "@/lib/brevo";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body.action || "request");
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Format email tidak valid" }, { status: 400 });
    }

    const userRes = await query<{ id: string; name: string }>(
      "SELECT id, name FROM users WHERE email = $1 LIMIT 1",
      [email]
    );
    const user = userRes.rows[0];
    if (!user) {
      return NextResponse.json({ error: "Email tersebut belum terdaftar di SADEWO." }, { status: 404 });
    }

    if (action === "request") {
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      await query(
        `INSERT INTO email_otps (email, otp_code, purpose, expires_at)
         VALUES ($1, $2, 'reset_password', NOW() + INTERVAL '15 minutes')`,
        [email, otpCode]
      );

      const mailRes = await sendOtpEmail(email, otpCode, user.name);
      return NextResponse.json({
        ok: true,
        message: mailRes.devFallback
          ? "Kode OTP reset password dibuat (mode dev aktif — lihat kode di bawah)."
          : "Kode OTP 6 digit telah dikirim ke email kamu. Berlaku 15 menit.",
        devOtp: mailRes.devFallback ? otpCode : undefined,
      });
    }

    if (action === "confirm") {
      const otpCode = String(body.otpCode || "").trim();
      const newPassword = String(body.newPassword || "");

      if (otpCode.length !== 6) {
        return NextResponse.json({ error: "Kode OTP harus 6 digit." }, { status: 400 });
      }
      if (newPassword.length < 6) {
        return NextResponse.json({ error: "Password baru minimal 6 karakter." }, { status: 400 });
      }

      const otpRes = await query<{ id: string }>(
        `SELECT id FROM email_otps
         WHERE email = $1 AND otp_code = $2 AND purpose = 'reset_password' AND expires_at > NOW()
         ORDER BY created_at DESC
         LIMIT 1`,
        [email, otpCode]
      );

      if (otpRes.rows.length === 0) {
        return NextResponse.json({ error: "Kode OTP salah atau sudah kedaluwarsa." }, { status: 400 });
      }

      const hash = await bcrypt.hash(newPassword, 10);
      await query("UPDATE users SET password_hash = $1 WHERE id = $2", [hash, user.id]);
      await query("DELETE FROM email_otps WHERE email = $1 AND purpose = 'reset_password'", [email]);

      return NextResponse.json({
        ok: true,
        message: "Password berhasil diubah! Silakan masuk dengan password baru kamu.",
      });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali" }, { status: 400 });
  } catch (err) {
    console.error("reset-password error:", err);
    return NextResponse.json({ error: "Gagal memproses reset password" }, { status: 500 });
  }
}
