import { NextResponse } from "next/server";
import { getActiveStore, getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChat, callGroqChatWithMeta } from "@/lib/groq";
import { normalizeWaNumber } from "@/lib/format";

export const maxDuration = 60;

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  cost_price: string;
  sell_price: string;
  stock_qty: number;
  unit: string;
}

interface CustomerRow {
  id: string;
  name: string;
  whatsapp_number: string;
  segment: string;
  total_orders: number;
  total_spent: string;
}

interface ActionResult {
  type: "record_sale" | "restock_product" | "create_poster" | "send_wa_promo" | "add_customer" | "navigate";
  title: string;
  summary: string;
  href?: string;
  ctaLabel?: string;
  waLinks?: { name: string; phone: string; waUrl: string }[];
}

async function buildStoreContext(storeId: string) {
  const [store, productsRes, forecastRes, kpiRes, customersRes] = await Promise.all([
    getActiveStore(storeId),
    query<ProductRow>(
      `SELECT id, sku, name, category, cost_price, sell_price, stock_qty, unit
       FROM products WHERE store_id = $1 AND is_active = TRUE ORDER BY created_at DESC LIMIT 60`,
      [storeId]
    ),
    query<{
      product_name: string;
      stock_qty: number;
      unit: string;
      sold_last_14_days: number;
      forecast_next_7d: number;
      recommended_restock_qty: number;
      stock_status: string;
    }>(
      `SELECT product_name, stock_qty, unit, sold_last_14_days, forecast_next_7d, recommended_restock_qty, stock_status
       FROM v_store_stock_forecast WHERE store_id = $1`,
      [storeId]
    ),
    query<{ revenue_30d: string; profit_30d: string; tx_count: string }>(
      `SELECT COALESCE(SUM(total_amount),0) AS revenue_30d,
              COALESCE(SUM(total_profit),0) AS profit_30d,
              COUNT(*) AS tx_count
       FROM sales_transactions WHERE store_id = $1 AND transaction_date >= NOW() - INTERVAL '30 days'`,
      [storeId]
    ),
    query<CustomerRow>(
      `SELECT id, name, whatsapp_number, segment, total_orders, total_spent
       FROM customers WHERE store_id = $1 ORDER BY total_spent DESC, created_at DESC LIMIT 30`,
      [storeId]
    ),
  ]);

  const inactiveCustomers = customersRes.rows.filter((c) => c.segment === "tidak_aktif");

  return {
    store,
    products: productsRes.rows,
    forecast: forecastRes.rows,
    customers: customersRes.rows,
    inactiveCustomers,
    kpi: {
      revenue30d: Number(kpiRes.rows[0]?.revenue_30d || 0),
      profit30d: Number(kpiRes.rows[0]?.profit_30d || 0),
      txCount: Number(kpiRes.rows[0]?.tx_count || 0),
    },
  };
}

function findMatchingProduct(products: ProductRow[], queryName: string): ProductRow | undefined {
  const q = queryName.trim().toLowerCase();
  if (!q) return undefined;
  const exact = products.find((p) => p.name.toLowerCase() === q);
  if (exact) return exact;
  const contains = products.find((p) => p.name.toLowerCase().includes(q) || q.includes(p.name.toLowerCase()));
  if (contains) return contains;
  const words = q.split(/\s+/).filter((w) => w.length >= 3);
  if (words.length === 0) return undefined;
  return products.find((p) => {
    const nameLower = p.name.toLowerCase();
    return words.some((w) => nameLower.includes(w));
  });
}

function safeParseJson(raw: string): Record<string, unknown> | null {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

// GET: 3 Nasihat Bisnis Harian Otomatis untuk Dashboard
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const ctx = await buildStoreContext(session.storeId);
    const kritis = ctx.forecast.filter((f) => f.stock_status === "KRITIS" || f.stock_status === "SEGERA_RESTOK");
    const sepi = ctx.forecast.filter((f) => f.stock_status === "KURANG_LAKU");

    const systemPrompt = `Kamu adalah SADEWO AI, asisten bisnis pribadi untuk pemilik UMKM Indonesia.
Berikan tepat 3 saran tindakan harian yang singkat, praktis, bahasa Indonesia sehari-hari (tanpa istilah teknis rumit).
WAJIB balas JSON valid: {"tips":[{"title":"...","detail":"...","actionLabel":"...","actionHref":"/studio-iklan|/stok-prediksi|/whatsapp"}]}`;

    const userPrompt = `Nama Toko: ${ctx.store?.name}
Omzet 30 hari: Rp${ctx.kpi.revenue30d.toLocaleString("id-ID")} | Untung: Rp${ctx.kpi.profit30d.toLocaleString("id-ID")}
Stok kritis/segera restok: ${kritis.map((k) => `${k.product_name} (sisa ${k.stock_qty}, saran beli +${k.recommended_restock_qty})`).join(", ") || "Aman semua"}
Produk kurang laku: ${sepi.map((s) => s.product_name).join(", ") || "Tidak ada"}
Pelanggan lama tidak belanja: ${ctx.inactiveCustomers.map((c) => c.name).join(", ") || "Tidak ada"}`;

    const raw = await callGroqChat(systemPrompt, userPrompt, true);
    if (raw) {
      const parsed = safeParseJson(raw);
      if (parsed && Array.isArray(parsed.tips) && parsed.tips.length > 0) {
        return NextResponse.json({ tips: parsed.tips.slice(0, 3), poweredBy: "SADEWO AI" });
      }
    }

    const fallbackTips = [
      {
        title: kritis[0] ? `Segera Beli Stok ${kritis[0].product_name}` : "Stok Utama Masih Aman",
        detail: kritis[0]
          ? `Sisa stok tinggal ${kritis[0].stock_qty} ${kritis[0].unit}, padahal perkiraan minggu depan butuh ${kritis[0].forecast_next_7d} ${kritis[0].unit}. Segera belanja tambah +${Math.max(kritis[0].recommended_restock_qty, 5)} ${kritis[0].unit}.`
          : "Semua barang utama masih cukup untuk 7 hari ke depan. Cek laporan berkala agar tidak kehabisan.",
        actionLabel: "Cek Prediksi Stok",
        actionHref: "/stok-prediksi",
      },
      {
        title: sepi[0] ? `Dorong Penjualan ${sepi[0].product_name} dengan Promo` : "Buat Poster Promo AI Hari Ini",
        detail: sepi[0]
          ? `${sepi[0].product_name} belum banyak bergerak 14 hari terakhir. Biarkan AI buatkan poster promo bundling hari ini.`
          : "Biar promosi konsisten tiap hari tanpa repot mikir ide, buat poster profesional 1 klik di Studio Iklan.",
        actionLabel: "Buka Studio Iklan",
        actionHref: "/studio-iklan",
      },
      {
        title: ctx.inactiveCustomers[0]
          ? `Sapa ${ctx.inactiveCustomers.length} Pelanggan yang Lama Tidak Belanja`
          : "Jaga Pelanggan Tetap Balik Lagi",
        detail: ctx.inactiveCustomers[0]
          ? `Contoh: ${ctx.inactiveCustomers[0].name} sudah lama tidak mampir. Kirim pesan sapaan + diskon kecil lewat WhatsApp sekarang.`
          : "Kirim pesan promo spesial ke pelanggan langganan supaya omzet minggu ini naik.",
        actionLabel: "Kirim Promo WA",
        actionHref: "/whatsapp",
      },
    ];

    return NextResponse.json({ tips: fallbackTips, poweredBy: "SADEWO Smart Advisor" });
  } catch (err) {
    console.error("ai-copilot GET error:", err);
    return NextResponse.json({ error: "Gagal memuat nasihat AI" }, { status: 500 });
  }
}

// POST: SADEWO Actionable Voice & Chat Agent (Bisa langsung eksekusi database, poster, & WhatsApp!)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const question = String(body.question || "").trim();
    if (!question) {
      return NextResponse.json({ error: "Tulis atau ucapkan perintah untuk SADEWO AI dulu" }, { status: 400 });
    }

    const ctx = await buildStoreContext(session.storeId);
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://sadewo-umkm.vercel.app").replace(/\/$/, "");
    const storeUrl = ctx.store?.slug ? `${appUrl}/toko/${ctx.store.slug}` : appUrl;

    const productListText = ctx.products
      .slice(0, 30)
      .map(
        (p) =>
          `- ${p.name} | stok: ${p.stock_qty} ${p.unit} | harga jual: Rp${Number(p.sell_price).toLocaleString("id-ID")} | modal: Rp${Number(p.cost_price).toLocaleString("id-ID")}`
      )
      .join("\n");

    const customerListText = ctx.customers
      .slice(0, 15)
      .map((c) => `- ${c.name} (${c.whatsapp_number}, segmen: ${c.segment})`)
      .join("\n");

    const systemPrompt = `Kamu adalah SADEWO AI Agent — manajer toko otomatis yang BISA MENGEKSEKUSI AKSI NYATA untuk toko "${ctx.store?.name || "Toko UMKM"}".
Analisis perintah suara/teks dari pemilik toko, lalu pilih SATU intent aksi paling tepat dan balas WAJIB JSON valid tanpa teks di luar JSON.

DATA TOKO SAAT INI:
- Omzet 30 hari: Rp${ctx.kpi.revenue30d.toLocaleString("id-ID")} | Untung: Rp${ctx.kpi.profit30d.toLocaleString("id-ID")} (${ctx.kpi.txCount} transaksi)
- Link Etalase Online: ${storeUrl}
- Daftar Produk:
${productListText || "Belum ada produk."}
- Daftar Pelanggan:
${customerListText || "Belum ada pelanggan."}

PILIHAN INTENT YANG BISA DIEKSEKUSI:
1. "record_sale": Jika user menyuruh mencatat penjualan / barang laku / terjual (contoh: "catat penjualan minyak goreng 2 botol", "tadi laku beras 3 karung qris").
   params: { "product_name": string, "qty": number, "unit_price"?: number, "payment_method"?: "tunai"|"qris"|"transfer" }
2. "restock_product": Jika user menyuruh menambah stok, restok, atau menambah produk baru (contoh: "tambah stok gula 10 pack", "masukin produk baru indomie goreng harga 3500 modal 2900 stok 40").
   params: { "product_name": string, "qty": number, "sell_price"?: number, "cost_price"?: number, "unit"?: string }
3. "create_poster": Jika user menyuruh membuat poster, iklan, banner, promo gambar, atau konten promosi (contoh: "buatin poster promo minyak goreng 34 ribu", "bikin iklan diskon beras").
   params: { "product_name": string, "price"?: number, "headline"?: string, "promo_note"?: string }
4. "send_wa_promo": Jika user menyuruh kirim promo WhatsApp, broadcast WA, atau sapa pelanggan lewat WA (contoh: "kirim promo wa ke pelanggan lama", "buat pesan wa promo akhir pekan").
   params: { "segment": "semua"|"baru"|"langganan"|"tidak_aktif"|"vip", "message": string, "title"?: string }
5. "add_customer": Jika user menyuruh simpan / catat pelanggan baru beserta nomor WA (contoh: "simpan pelanggan baru Bu Siti nomor 08123456789").
   params: { "name": string, "whatsapp_number": string, "segment"?: "baru"|"langganan"|"vip", "notes"?: string }
6. "navigate": Jika user minta membuka halaman tertentu (scan nota -> "/stok-prediksi", whatsapp -> "/whatsapp", poster -> "/studio-iklan", etalase -> "${ctx.store?.slug ? `/toko/${ctx.store.slug}` : "/pengaturan"}").
   params: { "href": string, "label": string }
7. "chat": Jika hanya bertanya laporan, saran bisnis, atau informasi tanpa eksekusi aksi.
   params: {}

FORMAT JSON WAJIB:
{
  "intent": "record_sale" | "restock_product" | "create_poster" | "send_wa_promo" | "add_customer" | "navigate" | "chat",
  "params": { ... },
  "reply": "Jawaban bahasa Indonesia sehari-hari yang hangat, singkat, dan langsung mengonfirmasi apa yang dikerjakan (maks 3 kalimat)."
}`;

    const { text: raw, modelUsed } = await callGroqChatWithMeta(systemPrompt, question, true);
    const parsed = raw ? safeParseJson(raw) : null;

    let intent = String(parsed?.intent || "chat");
    let params = (parsed?.params && typeof parsed.params === "object" ? parsed.params : {}) as Record<string, unknown>;
    let reply = String(parsed?.reply || "").trim();

    // Deterministic fallback parser jika AI tidak mengembalikan JSON
    if (!parsed) {
      const qLower = question.toLowerCase();
      if (qLower.includes("poster") || qLower.includes("iklan") || qLower.includes("banner")) {
        intent = "create_poster";
        const matched = ctx.products.find((p) => qLower.includes(p.name.toLowerCase()));
        params = {
          product_name: matched?.name || ctx.products[0]?.name || "Produk Unggulan",
          price: matched ? Number(matched.sell_price) : 25000,
          promo_note: question,
        };
      } else if (qLower.includes("kirim wa") || qLower.includes("promo wa") || qLower.includes("whatsapp") || qLower.includes("sapa pelanggan")) {
        intent = "send_wa_promo";
        params = {
          segment: qLower.includes("lama") ? "tidak_aktif" : "semua",
          message: `Halo {nama}! Ada promo spesial hari ini di ${ctx.store?.name || "toko kami"}. Cek stok & pesan cepat langsung di ${storeUrl}`,
        };
      } else if (qLower.includes("catat penjualan") || qLower.includes("laku") || qLower.includes("terjual")) {
        const qtyMatch = qLower.match(/(\d+)/);
        const matched = ctx.products.find((p) => qLower.includes(p.name.toLowerCase().split(" ")[0]));
        if (matched) {
          intent = "record_sale";
          params = { product_name: matched.name, qty: qtyMatch ? Number(qtyMatch[1]) : 1 };
        }
      } else if (qLower.includes("tambah stok") || qLower.includes("restok")) {
        const qtyMatch = qLower.match(/(\d+)/);
        const matched = ctx.products.find((p) => qLower.includes(p.name.toLowerCase().split(" ")[0]));
        if (matched) {
          intent = "restock_product";
          params = { product_name: matched.name, qty: qtyMatch ? Number(qtyMatch[1]) : 10 };
        }
      }
    }

    let actionResult: ActionResult | null = null;

    // ==================== EKSEKUSI AKSI NYATA ====================
    if (intent === "record_sale") {
      const productName = String(params.product_name || "").trim();
      const qty = Math.max(1, parseInt(String(params.qty || "1"), 10) || 1);
      const paymentMethodRaw = String(params.payment_method || "tunai").toLowerCase();
      const paymentMethod = ["tunai", "qris", "transfer", "marketplace"].includes(paymentMethodRaw)
        ? paymentMethodRaw
        : "tunai";

      const matched = findMatchingProduct(ctx.products, productName);
      if (matched) {
        const unitPrice = Number(params.unit_price) > 0 ? Number(params.unit_price) : Number(matched.sell_price);
        const unitCost = Number(matched.cost_price);
        const totalAmount = unitPrice * qty;
        const totalProfit = Math.max(0, (unitPrice - unitCost) * qty);
        const invoiceCode = `INV-V${Date.now().toString().slice(-6)}`;

        const txRes = await query<{ id: string }>(
          `INSERT INTO sales_transactions (store_id, channel, invoice_code, total_amount, total_profit, payment_method, source_type)
           VALUES ($1, 'kasir', $2, $3, $4, $5, 'manual') RETURNING id`,
          [session.storeId, invoiceCode, totalAmount, totalProfit, paymentMethod]
        );

        await query(
          `INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [txRes.rows[0].id, matched.id, matched.name, qty, unitPrice, unitCost, totalAmount]
        );

        const upd = await query<{ stock_qty: number }>(
          `UPDATE products SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = NOW()
           WHERE id = $2 AND store_id = $3 RETURNING stock_qty`,
          [qty, matched.id, session.storeId]
        );

        const remaining = upd.rows[0]?.stock_qty ?? Math.max(0, matched.stock_qty - qty);
        reply = `Berhasil! Penjualan ${matched.name} sebanyak ${qty} ${matched.unit} (Rp${totalAmount.toLocaleString("id-ID")}, ${paymentMethod.toUpperCase()}) sudah dicatat. Sisa stok sekarang ${remaining} ${matched.unit}.`;
        actionResult = {
          type: "record_sale",
          title: `Penjualan Tercatat • ${invoiceCode}`,
          summary: `${matched.name} × ${qty} • Total Rp${totalAmount.toLocaleString("id-ID")} • Untung Rp${totalProfit.toLocaleString("id-ID")} • Sisa stok ${remaining} ${matched.unit}`,
          href: "/stok-prediksi",
          ctaLabel: "Lihat Riwayat & Stok",
        };
      } else {
        reply = `Produk "${productName || "tersebut"}" belum ada di daftar stok ${ctx.store?.name || "toko kamu"}. Mau saya tambahkan dulu? Contoh ucapkan: "Tambah produk baru ${productName || "Minyak Goreng"} harga 34000 stok 20".`;
      }
    } else if (intent === "restock_product") {
      const productName = String(params.product_name || "").trim();
      const qty = Math.max(1, parseInt(String(params.qty || "10"), 10) || 10);
      const matched = findMatchingProduct(ctx.products, productName);

      if (matched) {
        const upd = await query<{ stock_qty: number }>(
          `UPDATE products SET stock_qty = stock_qty + $1, updated_at = NOW()
           WHERE id = $2 AND store_id = $3 RETURNING stock_qty`,
          [qty, matched.id, session.storeId]
        );
        const newStock = upd.rows[0]?.stock_qty ?? matched.stock_qty + qty;
        reply = `Siap! Stok ${matched.name} sudah ditambah +${qty} ${matched.unit}. Total stok sekarang menjadi ${newStock} ${matched.unit}.`;
        actionResult = {
          type: "restock_product",
          title: `Stok Bertambah +${qty} ${matched.unit}`,
          summary: `${matched.name} sekarang tersedia ${newStock} ${matched.unit} di gudang & Etalase Online.`,
          href: "/stok-prediksi",
          ctaLabel: "Buka Halaman Stok",
        };
      } else if (productName) {
        const sellPrice = Math.max(0, Number(params.sell_price) || 15000);
        const costPrice = Math.max(0, Number(params.cost_price) || Math.round(sellPrice * 0.78));
        const unit = String(params.unit || "pcs").slice(0, 20);
        const sku = `AI-${Date.now().toString().slice(-5)}`;
        await query(
          `INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 5, $8)`,
          [session.storeId, sku, productName, ctx.store?.category || "umum", costPrice, sellPrice, qty, unit]
        );
        reply = `Produk baru "${productName}" sudah saya tambahkan ke stok sebanyak ${qty} ${unit} dengan harga jual Rp${sellPrice.toLocaleString("id-ID")}.`;
        actionResult = {
          type: "restock_product",
          title: `Produk Baru Ditambahkan`,
          summary: `${productName} • Stok ${qty} ${unit} • Harga Rp${sellPrice.toLocaleString("id-ID")}`,
          href: "/stok-prediksi",
          ctaLabel: "Cek Daftar Produk",
        };
      }
    } else if (intent === "create_poster") {
      const productName = String(params.product_name || ctx.products[0]?.name || "Produk Unggulan").trim();
      const matched = findMatchingProduct(ctx.products, productName);
      const price = Number(params.price) > 0 ? Number(params.price) : matched ? Number(matched.sell_price) : 25000;
      const headline = String(params.headline || `Promo Spesial ${matched?.name || productName}!`).trim();
      const promoNote = String(params.promo_note || `Pesan sekarang di ${ctx.store?.name || "toko kami"}`).trim();

      const qs = new URLSearchParams({
        auto: "1",
        product: matched?.name || productName,
        price: String(price),
        headline,
        promo: promoNote,
      });

      reply = `Siap! Detail poster promo untuk ${matched?.name || productName} (Rp${price.toLocaleString("id-ID")}) sudah saya siapkan. Klik tombol di bawah untuk langsung generate poster Nano Banana AI.`;
      actionResult = {
        type: "create_poster",
        title: `Siap Buat Poster • ${matched?.name || productName}`,
        summary: `${headline} • Harga Rp${price.toLocaleString("id-ID")}`,
        href: `/studio-iklan?${qs.toString()}`,
        ctaLabel: "Generate Poster Sekarang",
      };
    } else if (intent === "send_wa_promo") {
      const segRaw = String(params.segment || "semua").toLowerCase();
      const segment = ["semua", "baru", "langganan", "tidak_aktif", "vip"].includes(segRaw) ? segRaw : "semua";
      const message =
        String(params.message || "").trim() ||
        `Halo {nama}! Ada promo spesial dari ${ctx.store?.name || "toko kami"} hari ini. Cek katalog & pesan cepat di ${storeUrl}`;

      const targets =
        segment === "semua" ? ctx.customers : ctx.customers.filter((c) => c.segment === segment);
      const effectiveTargets = targets.length > 0 ? targets.slice(0, 5) : ctx.customers.slice(0, 5);

      await query(
        `INSERT INTO wa_campaigns (store_id, title, target_segment, message_template, recipient_count, status)
         VALUES ($1, $2, $3, $4, $5, 'ready')`,
        [
          session.storeId,
          String(params.title || "Promo WA dari Perintah Suara"),
          segment,
          message,
          effectiveTargets.length,
        ]
      );

      const waLinks = effectiveTargets.map((c) => {
        const cleanPhone = normalizeWaNumber(c.whatsapp_number);
        const personalized = message.replace(/\{nama\}/gi, c.name);
        return {
          name: c.name,
          phone: cleanPhone,
          waUrl: `https://wa.me/${cleanPhone}?text=${encodeURIComponent(personalized)}`,
        };
      });

      reply =
        waLinks.length > 0
          ? `Pesan promo WhatsApp untuk ${waLinks.length} pelanggan sudah saya siapkan dan simpan di CRM! Klik tombol WhatsApp di bawah untuk langsung kirim sekarang.`
          : `Pesan promo WhatsApp sudah saya siapkan! Tambahkan nomor pelanggan dulu di halaman WhatsApp CRM agar bisa langsung dikirim 1 klik.`;

      actionResult = {
        type: "send_wa_promo",
        title: `Siap Kirim Promo WA (${waLinks.length} Pelanggan)`,
        summary: message.slice(0, 110) + (message.length > 110 ? "..." : ""),
        href: "/whatsapp",
        ctaLabel: "Buka WhatsApp CRM",
        waLinks,
      };
    } else if (intent === "add_customer") {
      const name = String(params.name || "").trim();
      const rawPhone = String(params.whatsapp_number || "").trim();
      if (name && rawPhone.replace(/\D/g, "").length >= 9) {
        const wa = normalizeWaNumber(rawPhone);
        const segRaw = String(params.segment || "baru").toLowerCase();
        const segment = ["baru", "langganan", "tidak_aktif", "vip"].includes(segRaw) ? segRaw : "baru";
        await query(
          `INSERT INTO customers (store_id, name, whatsapp_number, segment, notes)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (store_id, whatsapp_number)
           DO UPDATE SET name = EXCLUDED.name, segment = EXCLUDED.segment`,
          [session.storeId, name, wa, segment, String(params.notes || "Ditambahkan via Voice AI")]
        );
        reply = `Pelanggan ${name} (${wa}) sudah tersimpan di daftar WhatsApp CRM! Kamu bisa langsung kirim pesan atau promo ke mereka.`;
        actionResult = {
          type: "add_customer",
          title: `Pelanggan Tersimpan • ${name}`,
          summary: `WA: +${wa} • Segmen: ${segment}`,
          href: "/whatsapp",
          ctaLabel: "Lihat di WhatsApp CRM",
          waLinks: [
            {
              name,
              phone: wa,
              waUrl: `https://wa.me/${wa}?text=${encodeURIComponent(`Halo Kak ${name}, terima kasih sudah berbelanja di ${ctx.store?.name || "toko kami"}! Cek katalog kami di ${storeUrl}`)}`,
            },
          ],
        };
      } else {
        reply = `Untuk menyimpan pelanggan baru, sebutkan nama dan nomor WhatsApp-nya ya. Contoh: "Simpan pelanggan Bu Siti nomor 081234567890".`;
      }
    } else if (intent === "navigate") {
      const href = String(params.href || "/dashboard");
      const label = String(params.label || "Buka Halaman");
      actionResult = {
        type: "navigate",
        title: label,
        summary: `Menuju ${href}`,
        href,
        ctaLabel: label,
      };
    }

    if (!reply) {
      const kritis = ctx.forecast.filter((f) => f.stock_status === "KRITIS" || f.stock_status === "SEGERA_RESTOK");
      reply = `Ringkasan ${ctx.store?.name}: Omzet 30 hari Rp${ctx.kpi.revenue30d.toLocaleString("id-ID")} (untung Rp${ctx.kpi.profit30d.toLocaleString("id-ID")}). Ada ${kritis.length} barang perlu restok. Ucapkan perintah seperti "Catat penjualan...", "Tambah stok...", "Buatin poster...", atau "Kirim promo WA".`;
    }

    return NextResponse.json({
      reply,
      intent,
      actionResult,
      poweredBy: modelUsed || "SADEWO Action Agent",
    });
  } catch (err) {
    console.error("ai-copilot POST error:", err);
    return NextResponse.json({ error: "Gagal menjalankan perintah SADEWO AI" }, { status: 500 });
  }
}
