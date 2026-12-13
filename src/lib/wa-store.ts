import { query } from "@/lib/db";

let migrated = false;

export async function ensureStoreFonnteColumn(): Promise<void> {
  if (migrated) return;
  try {
    await query("ALTER TABLE stores ADD COLUMN IF NOT EXISTS fonnte_token TEXT");
    migrated = true;
  } catch {
    // ignore if already exists or read-only
  }
}

export async function getStoreFonnteToken(storeId: string): Promise<string> {
  await ensureStoreFonnteColumn();
  try {
    const res = await query<{ fonnte_token: string | null }>(
      "SELECT fonnte_token FROM stores WHERE id = $1 LIMIT 1",
      [storeId]
    );
    return (res.rows[0]?.fonnte_token || "").trim();
  } catch {
    return "";
  }
}
