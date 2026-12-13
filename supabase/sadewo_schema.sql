-- ============================================================================
-- SADEWO — AI untuk UMKM: Solusi Pemasaran & Analisis Penjualan
-- Skema Database PostgreSQL (Supabase) v1.0
-- Kelompok 6 | Prodi Sistem Informasi, FILKOM, Universitas Pamulang (05SIFK003)
-- Pola Arsitektur: Multi-Tenant SaaS (adaptasi dari PNP Urban Co. v25)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. USERS (Auth Lokal bcryptjs + Social OAuth 2.0 Google/GitHub/Facebook)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(120) NOT NULL,
  email           VARCHAR(180) NOT NULL UNIQUE,
  password_hash   TEXT,
  role            VARCHAR(20) NOT NULL DEFAULT 'owner'
                    CHECK (role IN ('owner', 'staff', 'admin')),
  auth_provider   VARCHAR(30) NOT NULL DEFAULT 'local'
                    CHECK (auth_provider IN ('local', 'google', 'github', 'facebook')),
  provider_id     VARCHAR(180),
  avatar_url      TEXT,
  email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
  is_blocked      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. EMAIL_OTPS (Verifikasi 6-Digit OTP via Brevo Transactional API)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_otps (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(180) NOT NULL,
  otp_code        VARCHAR(6) NOT NULL,
  purpose         VARCHAR(30) NOT NULL DEFAULT 'register'
                    CHECK (purpose IN ('register', 'reset_password', 'login')),
  expires_at      TIMESTAMPTZ NOT NULL,
  used_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_otps_email ON email_otps (email, created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. STORES (Multi-Tenant Toko / Cabang UMKM + Paket Langganan & Kuota AI)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stores (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name                   VARCHAR(150) NOT NULL,
  slug                   VARCHAR(160) NOT NULL UNIQUE,
  category               VARCHAR(40) NOT NULL DEFAULT 'kuliner'
                           CHECK (category IN ('kuliner', 'ritel', 'fesyen', 'jasa', 'lainnya')),
  whatsapp_number        VARCHAR(25),
  city                   VARCHAR(100) DEFAULT 'Tangerang Selatan',
  address                TEXT,
  subscription_plan      VARCHAR(20) NOT NULL DEFAULT 'free'
                           CHECK (subscription_plan IN ('free', 'pro', 'b2b')),
  ai_token_balance       INTEGER NOT NULL DEFAULT 10,
  monthly_ai_quota       INTEGER NOT NULL DEFAULT 10,
  wa_auto_reply_enabled  BOOLEAN NOT NULL DEFAULT TRUE,
  fonnte_token           TEXT,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stores_owner ON stores (owner_id);

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS (Katalog Barang, Harga Modal/Jual, & Batas Peringatan Stok)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id         UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  sku              VARCHAR(60) NOT NULL,
  name             VARCHAR(160) NOT NULL,
  category         VARCHAR(80) NOT NULL DEFAULT 'Umum',
  cost_price       NUMERIC(12, 2) NOT NULL DEFAULT 0,
  sell_price       NUMERIC(12, 2) NOT NULL DEFAULT 0,
  stock_qty        INTEGER NOT NULL DEFAULT 0,
  min_stock_alert  INTEGER NOT NULL DEFAULT 5,
  unit             VARCHAR(30) NOT NULL DEFAULT 'pcs',
  image_url        TEXT,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, sku)
);

CREATE INDEX IF NOT EXISTS idx_products_store ON products (store_id, is_active);

-- ----------------------------------------------------------------------------
-- 5. CUSTOMERS (Pelanggan & Segmentasi Otomatis untuk Promo WhatsApp)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id         UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name             VARCHAR(120) NOT NULL,
  whatsapp_number  VARCHAR(25) NOT NULL,
  segment          VARCHAR(30) NOT NULL DEFAULT 'baru'
                     CHECK (segment IN ('baru', 'langganan', 'tidak_aktif', 'vip')),
  total_orders     INTEGER NOT NULL DEFAULT 0,
  total_spent      NUMERIC(14, 2) NOT NULL DEFAULT 0,
  last_order_at    TIMESTAMPTZ,
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, whatsapp_number)
);

CREATE INDEX IF NOT EXISTS idx_customers_store_segment ON customers (store_id, segment);

-- ----------------------------------------------------------------------------
-- 6. SALES_TRANSACTIONS (Catatan Kasir Toko + Marketplace Shopee/Tokopedia/WA)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales_transactions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id          UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  customer_id       UUID REFERENCES customers(id) ON DELETE SET NULL,
  channel           VARCHAR(30) NOT NULL DEFAULT 'kasir'
                      CHECK (channel IN ('kasir', 'shopee', 'tokopedia', 'whatsapp', 'grabfood', 'gofood')),
  invoice_code      VARCHAR(80) NOT NULL,
  total_amount      NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_profit      NUMERIC(14, 2) NOT NULL DEFAULT 0,
  payment_method    VARCHAR(30) NOT NULL DEFAULT 'tunai'
                      CHECK (payment_method IN ('tunai', 'qris', 'transfer', 'marketplace')),
  source_type       VARCHAR(20) NOT NULL DEFAULT 'manual'
                      CHECK (source_type IN ('manual', 'csv_import', 'api_sync')),
  transaction_date  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, invoice_code)
);

CREATE INDEX IF NOT EXISTS idx_sales_store_date ON sales_transactions (store_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_sales_channel ON sales_transactions (store_id, channel);

-- ----------------------------------------------------------------------------
-- 7. SALES_ITEMS (Detail Item per Transaksi untuk Analisis Barang Terlaris)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id  UUID NOT NULL REFERENCES sales_transactions(id) ON DELETE CASCADE,
  product_id      UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name    VARCHAR(160) NOT NULL,
  qty             INTEGER NOT NULL CHECK (qty > 0),
  unit_price      NUMERIC(12, 2) NOT NULL DEFAULT 0,
  unit_cost       NUMERIC(12, 2) NOT NULL DEFAULT 0,
  subtotal        NUMERIC(14, 2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_sales_items_tx ON sales_items (transaction_id);
CREATE INDEX IF NOT EXISTS idx_sales_items_product ON sales_items (product_id);

-- ----------------------------------------------------------------------------
-- 8. AI_CONTENTS (Modul 02: Pembuat Poster, Copywriting Iklan, & Jadwal Konten)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_contents (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id             UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id           UUID REFERENCES products(id) ON DELETE SET NULL,
  platform             VARCHAR(30) NOT NULL DEFAULT 'instagram'
                         CHECK (platform IN ('instagram', 'tiktok', 'whatsapp')),
  content_type         VARCHAR(30) NOT NULL DEFAULT 'poster'
                         CHECK (content_type IN ('poster', 'caption', 'jadwal')),
  prompt_input         TEXT,
  generated_caption    TEXT NOT NULL,
  generated_hashtags   TEXT,
  poster_headline      VARCHAR(160),
  poster_subheadline   VARCHAR(220),
  poster_cta           VARCHAR(80),
  poster_theme         VARCHAR(40) DEFAULT 'forest_minimal',
  scheduled_at         TIMESTAMPTZ,
  status               VARCHAR(20) NOT NULL DEFAULT 'draft'
                         CHECK (status IN ('draft', 'scheduled', 'published')),
  tokens_used          INTEGER NOT NULL DEFAULT 1,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_contents_store ON ai_contents (store_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 9. WA_CAMPAIGNS (Modul 04: Pengirim Promo & Kampanye WhatsApp per Segmen)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wa_campaigns (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id          UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  title             VARCHAR(160) NOT NULL,
  target_segment    VARCHAR(30) NOT NULL DEFAULT 'semua'
                      CHECK (target_segment IN ('semua', 'baru', 'langganan', 'tidak_aktif', 'vip')),
  message_template  TEXT NOT NULL,
  recipient_count   INTEGER NOT NULL DEFAULT 0,
  status            VARCHAR(20) NOT NULL DEFAULT 'draft'
                      CHECK (status IN ('draft', 'ready', 'sent')),
  scheduled_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wa_campaigns_store ON wa_campaigns (store_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 10. SUBSCRIPTIONS (Monetisasi: Freemium Rp0, Token Rp25rb, Pro Rp149rb, B2B Rp499rb)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscriptions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id        UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  plan_code       VARCHAR(30) NOT NULL
                    CHECK (plan_code IN ('free', 'token_25k', 'pro_149k', 'b2b_499k')),
  amount_idr      INTEGER NOT NULL DEFAULT 0,
  tokens_added    INTEGER NOT NULL DEFAULT 0,
  payment_status  VARCHAR(20) NOT NULL DEFAULT 'paid'
                    CHECK (payment_status IN ('pending', 'paid', 'expired')),
  valid_until     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_store ON subscriptions (store_id, created_at DESC);

-- ============================================================================
-- VIEW ANALITIK: Prediksi Kebutuhan Stok Minggu Depan (Modul 03)
-- Menghitung rata-rata penjualan 14 hari terakhir & rekomendasi restok 7 hari
-- ============================================================================
CREATE OR REPLACE VIEW v_store_stock_forecast AS
WITH sales_14d AS (
  SELECT
    st.store_id,
    si.product_id,
    COALESCE(SUM(si.qty), 0) AS sold_14d
  FROM sales_items si
  JOIN sales_transactions st ON st.id = si.transaction_id
  WHERE st.transaction_date >= NOW() - INTERVAL '14 days'
    AND si.product_id IS NOT NULL
  GROUP BY st.store_id, si.product_id
)
SELECT
  p.id AS product_id,
  p.store_id,
  p.sku,
  p.name AS product_name,
  p.category,
  p.stock_qty,
  p.min_stock_alert,
  p.unit,
  COALESCE(s.sold_14d, 0) AS sold_last_14_days,
  ROUND(COALESCE(s.sold_14d, 0)::NUMERIC / 14.0, 2) AS avg_daily_sales,
  CEIL((COALESCE(s.sold_14d, 0)::NUMERIC / 14.0) * 7.0)::INTEGER AS forecast_next_7d,
  GREATEST(
    0,
    CEIL((COALESCE(s.sold_14d, 0)::NUMERIC / 14.0) * 7.0)::INTEGER - p.stock_qty
  ) AS recommended_restock_qty,
  CASE
    WHEN p.stock_qty <= p.min_stock_alert THEN 'KRITIS'
    WHEN p.stock_qty < CEIL((COALESCE(s.sold_14d, 0)::NUMERIC / 14.0) * 7.0) THEN 'SEGERA_RESTOK'
    WHEN COALESCE(s.sold_14d, 0) = 0 THEN 'KURANG_LAKU'
    ELSE 'AMAN'
  END AS stock_status
FROM products p
LEFT JOIN sales_14d s ON s.product_id = p.id AND s.store_id = p.store_id
WHERE p.is_active = TRUE;

-- ============================================================================
-- SEED DATA DEMO: Kedai Kopi Sadewo (siap langsung tampil di Dashboard MVP)
-- ============================================================================
DO $$
DECLARE
  v_user_id   UUID;
  v_store_id  UUID;
  v_p1        UUID;
  v_p2        UUID;
  v_p3        UUID;
  v_p4        UUID;
  v_c1        UUID;
  v_c2        UUID;
  v_c3        UUID;
  v_tx1       UUID;
  v_tx2       UUID;
  v_tx3       UUID;
BEGIN
  -- 1. Demo Owner (password nanti di-set via register/bcryptjs app)
  INSERT INTO users (name, email, role, auth_provider, email_verified)
  VALUES ('Owner Demo Sadewo', 'demo@sadewo.id', 'owner', 'local', TRUE)
  ON CONFLICT (email) DO NOTHING;

  SELECT id INTO v_user_id FROM users WHERE email = 'demo@sadewo.id';

  -- 2. Demo Store
  INSERT INTO stores (owner_id, name, slug, category, whatsapp_number, city, subscription_plan, ai_token_balance, monthly_ai_quota)
  VALUES (v_user_id, 'Kedai Kopi Sadewo', 'kedai-kopi-sadewo', 'kuliner', '6281234567890', 'Tangerang Selatan', 'free', 8, 10)
  ON CONFLICT (slug) DO NOTHING;

  SELECT id INTO v_store_id FROM stores WHERE slug = 'kedai-kopi-sadewo';

  -- 3. Demo Products
  INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit)
  VALUES
    (v_store_id, 'SDW-001', 'Es Kopi Susu Gula Aren', 'Minuman', 9000, 22000, 6, 10, 'cup'),
    (v_store_id, 'SDW-002', 'Matcha Latte Creamy', 'Minuman', 11000, 25000, 18, 8, 'cup'),
    (v_store_id, 'SDW-003', 'Croissant Butter Fresh', 'Pastry', 10000, 24000, 4, 6, 'pcs'),
    (v_store_id, 'SDW-004', 'Kopi Literan 1L Aren', 'Botolan', 38000, 85000, 12, 5, 'botol')
  ON CONFLICT (store_id, sku) DO NOTHING;

  SELECT id INTO v_p1 FROM products WHERE store_id = v_store_id AND sku = 'SDW-001';
  SELECT id INTO v_p2 FROM products WHERE store_id = v_store_id AND sku = 'SDW-002';
  SELECT id INTO v_p3 FROM products WHERE store_id = v_store_id AND sku = 'SDW-003';
  SELECT id INTO v_p4 FROM products WHERE store_id = v_store_id AND sku = 'SDW-004';

  -- 4. Demo Customers
  INSERT INTO customers (store_id, name, whatsapp_number, segment, total_orders, total_spent, last_order_at)
  VALUES
    (v_store_id, 'Budi Santoso', '628111222333', 'langganan', 7, 340000, NOW() - INTERVAL '2 days'),
    (v_store_id, 'Siti Rahma', '628122333444', 'baru', 1, 47000, NOW() - INTERVAL '1 day'),
    (v_store_id, 'Raka Pratama', '628133444555', 'tidak_aktif', 3, 195000, NOW() - INTERVAL '35 days')
  ON CONFLICT (store_id, whatsapp_number) DO NOTHING;

  SELECT id INTO v_c1 FROM customers WHERE store_id = v_store_id AND whatsapp_number = '628111222333';
  SELECT id INTO v_c2 FROM customers WHERE store_id = v_store_id AND whatsapp_number = '628122333444';
  SELECT id INTO v_c3 FROM customers WHERE store_id = v_store_id AND whatsapp_number = '628133444555';

  -- 5. Demo Transactions (Kasir + Shopee + WhatsApp)
  INSERT INTO sales_transactions (store_id, customer_id, channel, invoice_code, total_amount, total_profit, payment_method, transaction_date)
  VALUES (v_store_id, v_c1, 'kasir', 'INV-SDW-001', 110000, 65000, 'qris', NOW() - INTERVAL '1 day')
  ON CONFLICT (store_id, invoice_code) DO NOTHING
  RETURNING id INTO v_tx1;

  IF v_tx1 IS NOT NULL THEN
    INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
    VALUES (v_tx1, v_p1, 'Es Kopi Susu Gula Aren', 5, 22000, 9000, 110000);
  END IF;

  INSERT INTO sales_transactions (store_id, customer_id, channel, invoice_code, total_amount, total_profit, payment_method, transaction_date)
  VALUES (v_store_id, v_c2, 'shopee', 'INV-SDW-002', 170000, 94000, 'marketplace', NOW() - INTERVAL '3 days')
  ON CONFLICT (store_id, invoice_code) DO NOTHING
  RETURNING id INTO v_tx2;

  IF v_tx2 IS NOT NULL THEN
    INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
    VALUES (v_tx2, v_p4, 'Kopi Literan 1L Aren', 2, 85000, 38000, 170000);
  END IF;

  INSERT INTO sales_transactions (store_id, customer_id, channel, invoice_code, total_amount, total_profit, payment_method, transaction_date)
  VALUES (v_store_id, v_c1, 'whatsapp', 'INV-SDW-003', 96000, 56000, 'transfer', NOW() - INTERVAL '5 days')
  ON CONFLICT (store_id, invoice_code) DO NOTHING
  RETURNING id INTO v_tx3;

  IF v_tx3 IS NOT NULL THEN
    INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
    VALUES (v_tx3, v_p3, 'Croissant Butter Fresh', 4, 24000, 10000, 96000);
  END IF;
END $$;
