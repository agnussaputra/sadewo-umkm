import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { normalizeWaNumber } from "@/lib/format";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const store = await getActiveStore(session.storeId);
  return NextResponse.json({ store });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "kuliner").trim();
    const city = String(body.city || "").trim();
    const whatsapp = body.whatsapp_number ? normalizeWaNumber(String(body.whatsapp_number)) : null;
    const waEnabled = typeof body.wa_auto_reply_enabled === "boolean" ? body.wa_auto_reply_enabled : true;

    const validCategories = ["kuliner", "ritel", "fesyen", "jasa", "lainnya"];
    const safeCat = validCategories.includes(category) ? category : "lainnya";

    if (name.length < 2) {
      return NextResponse.json({ error: "Nama toko minimal 2 karakter" }, { status: 400 });
    }

    const res = await query(
      `UPDATE stores
       SET name = $1, category = $2, city = $3, whatsapp_number = $4, wa_auto_reply_enabled = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING id, name, slug, category, whatsapp_number, city, subscription_plan, ai_token_balance, monthly_ai_quota, wa_auto_reply_enabled`,
      [name, safeCat, city, whatsapp, waEnabled, session.storeId]
    );

    return NextResponse.json({ message: "Profil toko berhasil diperbarui!", store: res.rows[0] });
  } catch (err) {
    console.error("store PATCH error:", err);
    return NextResponse.json({ error: "Gagal memperbarui profil toko" }, { status: 500 });
  }
}
