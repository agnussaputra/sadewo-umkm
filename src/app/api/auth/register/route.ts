import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth";
import { normalizeWaNumber, slugify } from "@/lib/format";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran belum lengkap" },
        { status: 400 }
      );
    }

    const { name, password, storeName, category, whatsappNumber, otpCode } = parsed.data;
    const email = parsed.data.email.trim().toLowerCase();

    // Verifikasi OTP
    const otpRes = await query<{ id: string }>(
      `SELECT id FROM email_otps
       WHERE email = $1 AND otp_code = $2 AND purpose = 'register'
         AND used_at IS NULL AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [email, otpCode]
    );

    if (otpRes.rows.length === 0) {
      return NextResponse.json({ error: "Kode OTP salah atau sudah kedaluwarsa" }, { status: 400 });
    }

    const exists = await query("SELECT id FROM users WHERE email = $1 LIMIT 1", [email]);
    if (exists.rows.length > 0) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userRes = await query<{ id: string; name: string; email: string; role: string }>(
      `INSERT INTO users (name, email, password_hash, role, auth_provider, email_verified)
       VALUES ($1, $2, $3, 'owner', 'local', TRUE)
       RETURNING id, name, email, role`,
      [name, email, passwordHash]
    );
    const user = userRes.rows[0];

    const storeRes = await query<{ id: string }>(
      `INSERT INTO stores (owner_id, name, slug, category, whatsapp_number, subscription_plan, ai_token_balance, monthly_ai_quota)
       VALUES ($1, $2, $3, $4, $5, 'free', 10, 10)
       RETURNING id`,
      [user.id, storeName, slugify(storeName), category, whatsappNumber ? normalizeWaNumber(whatsappNumber) : null]
    );
    const storeId = storeRes.rows[0].id;

    await query("UPDATE email_otps SET used_at = NOW() WHERE id = $1", [otpRes.rows[0].id]);

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      storeId,
    });

    return NextResponse.json({ message: "Pendaftaran berhasil!", storeId }, { status: 201 });
  } catch (err) {
    console.error("register error:", err);
    return NextResponse.json({ error: "Gagal mendaftarkan akun" }, { status: 500 });
  }
}
