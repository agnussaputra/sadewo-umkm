import { query } from "./db";

let schemaEnsured = false;

/**
 * Idempotent auto-migration for SADEWO v23.0 - v24.0 Commercial features:
 * - Order status, fulfillment (pickup/delivery), address, notes, promo code, cash/change on sales_transactions
 * - Product image_url on products
 * - store_vouchers table for UMKM promo codes
 * - system_announcements table for Founder global broadcast to all UMKM
 */
export async function ensureCommerceSchema(): Promise<void> {
  if (schemaEnsured) return;
  try {
    await query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS order_status TEXT DEFAULT 'MENUNGGU'`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS fulfillment_type TEXT DEFAULT 'pickup'`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS delivery_address TEXT`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS order_notes TEXT`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS promo_code TEXT`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS discount_amount NUMERIC DEFAULT 0`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS cash_received NUMERIC DEFAULT 0`);
    await query(`ALTER TABLE sales_transactions ADD COLUMN IF NOT EXISTS change_amount NUMERIC DEFAULT 0`);

    await query(`
      CREATE TABLE IF NOT EXISTS store_vouchers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
        code TEXT NOT NULL,
        discount_percent INT NOT NULL DEFAULT 10,
        max_discount NUMERIC NOT NULL DEFAULT 25000,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (store_id, code)
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS system_announcements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    schemaEnsured = true;
  } catch (err) {
    console.error("ensureCommerceSchema warning:", err);
  }
}
