import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");

    if (newPassword.length < 6) {
      return NextResponse.json({ error: "Password baru minimal 6 karakter." }, { status: 400 });
    }

    const userRes = await query<{ password_hash: string | null }>(
      "SELECT password_hash FROM users WHERE id = $1 LIMIT 1",
      [session.userId]
    );
    const currentHash = userRes.rows[0]?.password_hash;

    if (currentHash) {
      const ok = await bcrypt.compare(currentPassword, currentHash);
      if (!ok) {
        return NextResponse.json({ error: "Password lama tidak sesuai." }, { status: 400 });
      }
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await query("UPDATE users SET password_hash = $1 WHERE id = $2", [newHash, session.userId]);

    return NextResponse.json({ ok: true, message: "Password akun berhasil diperbarui!" });
  } catch (err) {
    console.error("change-password error:", err);
    return NextResponse.json({ error: "Gagal mengubah password" }, { status: 500 });
  }
}
