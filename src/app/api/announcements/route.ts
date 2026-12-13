import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { ensureCommerceSchema } from "@/lib/commerce-schema";

export async function GET() {
  await ensureCommerceSchema();
  try {
    const res = await query<{ id: string; title: string; message: string; created_at: string }>(
      `SELECT id, title, message, created_at
       FROM system_announcements
       WHERE is_active = TRUE
       ORDER BY created_at DESC
       LIMIT 1`
    );
    return NextResponse.json({ announcement: res.rows[0] || null });
  } catch (err) {
    console.error("announcements GET error:", err);
    return NextResponse.json({ announcement: null });
  }
}
