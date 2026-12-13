export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChat } from "@/lib/groq";

interface ParsedSaleItem {
  sku: string;
  qty: number;
  channel: string;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const rawNote = String(body.note || "").trim();
    if (!rawNote) {
      return NextResponse.json({ error: "Tulis atau tempel catatan jualan dulu" }, { status: 400 });
    }

    const productsRes = await query<{
      id: string;
      sku: string;
      name: string;
      cost_price: string;
      sell_price: string;
    }>(
      "SELECT id, sku, name, cost_price, sell_price FROM products WHERE store_id = $1 AND is_active = TRUE",
      [session.storeId]
    );
    const products = productsRes.rows;
    if (products.length === 0) {
      return NextResponse.json({ error: "Tambahkan minimal 1 produk di katalog dulu" }, { status: 400 });
    }

    const catalogText = products.map((p) => `${p.sku}: ${p.name}`).join("\n");
    const systemPrompt = `Kamu adalah AI pencatat transaksi UMKM.
Ekstrak daftar barang terjual dari catatan bebas pemilik toko, cocokkan dengan SKU katalog berikut:
${catalogText}
Channel yang valid: kasir, shopee, tokopedia, whatsapp, grabfood, gofood (default: kasir).
WAJIB balas JSON valid: {"items":[{"sku":"SDW-001","qty":3,"channel":"kasir"}]}`;

    const aiRaw = await callGroqChat(systemPrompt, rawNote, true);
    let parsedItems: ParsedSaleItem[] = [];

    if (aiRaw) {
      try {
        const parsed = JSON.parse(aiRaw);
        if (Array.isArray(parsed.items)) parsedItems = parsed.items;
      } catch {
        // fallback below
      }
    }

    // Fallback parser cerdas jika GROQ_API_KEY belum diisi
    if (parsedItems.length === 0) {
      const segments = rawNote.split(/[,\n;]+/);
      for (const seg of segments) {
        const lower = seg.toLowerCase();
        const qtyMatch = lower.match(/(\d+)/);
        const qty = qtyMatch ? Math.max(1, parseInt(qtyMatch[1], 10)) : 1;
        const channel = lower.includes("shopee")
          ? "shopee"
          : lower.includes("tokopedia") || lower.includes("tokped")
          ? "tokopedia"
          : lower.includes("wa") || lower.includes("whatsapp")
          ? "whatsapp"
          : "kasir";

        const found = products.find((p) => {
          const words = p.name.toLowerCase().split(" ").filter((w) => w.length >= 3);
          return lower.includes(p.sku.toLowerCase()) || words.some((w) => lower.includes(w));
        });

        if (found) {
          parsedItems.push({ sku: found.sku, qty, channel });
        }
      }
    }

    if (parsedItems.length === 0) {
      return NextResponse.json(
        { error: "AI belum menemukan nama produk yang cocok dengan katalog toko kamu. Sebutkan nama menu/produknya." },
        { status: 400 }
      );
    }

    const validChannels = ["kasir", "shopee", "tokopedia", "whatsapp", "grabfood", "gofood"];
    let savedCount = 0;
    let totalRevenue = 0;

    for (let i = 0; i < parsedItems.length; i++) {
      const item = parsedItems[i];
      const product = products.find((p) => p.sku.toUpperCase() === String(item.sku || "").toUpperCase());
      if (!product) continue;

      const qty = Math.max(1, Number(item.qty) || 1);
      const channel = validChannels.includes(String(item.channel || "").toLowerCase())
        ? String(item.channel).toLowerCase()
        : "kasir";
      const unitPrice = Number(product.sell_price);
      const unitCost = Number(product.cost_price);
      const amount = unitPrice * qty;
      const profit = (unitPrice - unitCost) * qty;
      const inv = `AI-${Date.now().toString().slice(-5)}-${i + 1}`;

      const txRes = await query<{ id: string }>(
        `INSERT INTO sales_transactions (store_id, channel, invoice_code, total_amount, total_profit, payment_method, source_type)
         VALUES ($1, $2, $3, $4, $5, $6, 'manual') RETURNING id`,
        [session.storeId, channel, inv, amount, profit, channel === "kasir" ? "qris" : "marketplace"]
      );

      await query(
        `INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [txRes.rows[0].id, product.id, product.name, qty, unitPrice, unitCost, amount]
      );

      await query(
        "UPDATE products SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = NOW() WHERE id = $2",
        [qty, product.id]
      );

      savedCount++;
      totalRevenue += amount;
    }

    return NextResponse.json({
      message: `AI berhasil merapikan ${savedCount} transaksi (Total Rp${totalRevenue.toLocaleString("id-ID")}) & memperbarui stok!`,
      savedCount,
      totalRevenue,
    });
  } catch (err) {
    console.error("ai-parse error:", err);
    return NextResponse.json({ error: "Gagal membaca catatan jualan" }, { status: 500 });
  }
}
