import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  storeName: z.string().min(2, "Nama toko minimal 2 karakter"),
  category: z.enum(["kuliner", "ritel", "fesyen", "jasa", "lainnya"]).default("kuliner"),
  whatsappNumber: z.string().min(8, "Nomor WhatsApp tidak valid").optional().or(z.literal("")),
  otpCode: z.string().length(6, "Kode OTP harus 6 digit"),
});

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const productSchema = z.object({
  sku: z.string().optional().default(""),
  name: z.string().min(2, "Nama produk wajib diisi"),
  category: z.string().default("Umum"),
  cost_price: z.coerce.number().min(0),
  sell_price: z.coerce.number().min(0),
  stock_qty: z.coerce.number().int().min(0),
  min_stock_alert: z.coerce.number().int().min(0).default(5),
  unit: z.string().default("pcs"),
  image_url: z.string().optional().nullable(),
});

export const transactionSchema = z.object({
  product_id: z.string().uuid("Pilih produk yang valid"),
  qty: z.coerce.number().int().min(1, "Jumlah minimal 1"),
  channel: z.enum(["kasir", "shopee", "tokopedia", "whatsapp", "grabfood", "gofood"]).default("kasir"),
  payment_method: z.enum(["tunai", "qris", "transfer", "marketplace"]).default("qris"),
  customer_name: z.string().optional(),
  customer_wa: z.string().optional(),
});

export const aiPromoSchema = z.object({
  product_id: z.string().uuid().optional().nullable(),
  product_name: z.string().min(2, "Nama produk wajib diisi"),
  price: z.coerce.number().min(0),
  platform: z.enum(["instagram", "tiktok", "whatsapp"]).default("instagram"),
  promo_note: z.string().max(300).optional().default(""),
  tone: z.string().default("Santai & ramah"),
  poster_theme: z.enum(["forest_minimal", "terracotta_promo", "cream_aesthetic"]).default("forest_minimal"),
});

export const customerSchema = z.object({
  name: z.string().min(2, "Nama pelanggan wajib diisi"),
  whatsapp_number: z.string().min(8, "Nomor WA minimal 8 digit"),
  segment: z.enum(["baru", "langganan", "tidak_aktif", "vip"]).default("baru"),
  notes: z.string().optional().default(""),
});

export const billingSchema = z.object({
  plan_code: z.enum(["token_25k", "pro_149k", "b2b_499k"]),
});
