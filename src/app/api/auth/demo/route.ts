import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    const userRes = await query<{ id: string; name: string; email: string; role: string }>(
      "SELECT id, name, email, role FROM users WHERE email = 'demo@sadewo.id' LIMIT 1"
    );
    const user = userRes.rows[0];
    if (!user) {
      return NextResponse.json(
        { error: "Data demo belum ada. Jalankan supabase/sadewo_schema.sql di Supabase SQL Editor dulu." },
        { status: 404 }
      );
    }

    const storeRes = await query<{ id: string }>(
      "SELECT id FROM stores WHERE owner_id = $1 ORDER BY created_at ASC LIMIT 1",
      [user.id]
    );
    if (!storeRes.rows[0]) {
      return NextResponse.json({ error: "Toko demo tidak ditemukan" }, { status: 404 });
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      storeId: storeRes.rows[0].id,
    });

    return NextResponse.json({ message: "Masuk sebagai Kedai Kopi Sadewo (Demo)" });
  } catch (err) {
    console.error("demo login error:", err);
    return NextResponse.json({ error: "Gagal terhubung ke database Supabase" }, { status: 500 });
  }
}
