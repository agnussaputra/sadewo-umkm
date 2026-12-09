import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const csvText = String(body.csvText || "").trim();
    if (!csvText) {
      return NextResponse.json({ error: "Isi CSV kosong" }, { status: 400 });
    }

    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      return NextResponse.json({ error: "CSV minimal harus punya header dan 1 baris data" }, { status: 400 });
    }

    // Format CSV: sku,channel,qty,payment_method
    let importedCount = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      if (cols.length < 3) continue;

      const [skuRaw, channelRaw, qtyRaw, payRaw] = cols;
      const sku = skuRaw.toUpperCase();
      const qty = Math.max(1, parseInt(qtyRaw, 10) || 1);
      const validChannels = ["kasir", "shopee", "tokopedia", "whatsapp", "grabfood", "gofood"];
      const channel = validChannels.includes(channelRaw.toLowerCase()) ? channelRaw.toLowerCase() : "kasir";
      const validPay = ["tunai", "qris", "transfer", "marketplace"];
      const payment = validPay.includes((payRaw || "").toLowerCase()) ? payRaw.toLowerCase() : "marketplace";

      const prodRes = await query<{ id: string; name: string; cost_price: string; sell_price: string }>(
        "SELECT id, name, cost_price, sell_price FROM products WHERE store_id = $1 AND sku = $2 LIMIT 1",
        [session.storeId, sku]
      );
      const product = prodRes.rows[0];
      if (!product) continue;

      const unitPrice = Number(product.sell_price);
      const unitCost = Number(product.cost_price);
      const totalAmount = unitPrice * qty;
      const totalProfit = (unitPrice - unitCost) * qty;
      const inv = `CSV-${Date.now().toString().slice(-5)}-${i}`;

      const txRes = await query<{ id: string }>(
        `INSERT INTO sales_transactions (store_id, channel, invoice_code, total_amount, total_profit, payment_method, source_type)
         VALUES ($1, $2, $3, $4, $5, $6, 'csv_import')
         RETURNING id`,
        [session.storeId, channel, inv, totalAmount, totalProfit, payment]
      );

      await query(
        `INSERT INTO sales_items (transaction_id, product_id, product_name, qty, unit_price, unit_cost, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [txRes.rows[0].id, product.id, product.name, qty, unitPrice, unitCost, totalAmount]
      );

      await query(
        "UPDATE products SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = NOW() WHERE id = $2",
        [qty, product.id]
      );
      importedCount++;
    }

    return NextResponse.json({
      message: `Berhasil mengimpor ${importedCount} transaksi dari CSV dan memperbarui stok!`,
      importedCount,
    });
  } catch (err) {
    console.error("import-csv error:", err);
    return NextResponse.json({ error: "Gagal memproses file CSV" }, { status: 500 });
  }
}
