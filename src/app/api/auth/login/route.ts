import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { loginSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth";
import { isOwnerAdminEmail } from "@/lib/admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Input tidak valid" }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const userRes = await query<{
      id: string;
      name: string;
      email: string;
      password_hash: string | null;
      role: string;
      is_blocked: boolean;
    }>(
      "SELECT id, name, email, password_hash, role, is_blocked FROM users WHERE email = $1 LIMIT 1",
      [email]
    );

    const user = userRes.rows[0];
    if (!user || !user.password_hash) {
      return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
    }
    if (user.is_blocked) {
      return NextResponse.json({ error: "Akun ini sedang dinonaktifkan" }, { status: 403 });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
    }

    const storeRes = await query<{ id: string }>(
      "SELECT id FROM stores WHERE owner_id = $1 ORDER BY created_at ASC LIMIT 1",
      [user.id]
    );
    if (!storeRes.rows[0]) {
      return NextResponse.json({ error: "Toko untuk akun ini tidak ditemukan" }, { status: 404 });
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      storeId: storeRes.rows[0].id,
    });

    return NextResponse.json({
      message: "Berhasil masuk",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isOwnerAdmin: isOwnerAdminEmail(user.email),
      },
    });
  } catch (err) {
    console.error("login error:", err);
    return NextResponse.json({ error: "Gagal masuk ke akun" }, { status: 500 });
  }
}
