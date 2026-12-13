import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Belum masuk" }, { status: 401 });

    const body = await req.json();
    const productId = String(body.productId || "");
    const discountPercent = Math.min(80, Math.max(0, Number(body.discountPercent) || 0));
    const platformFeePercent = Math.min(50, Math.max(0, Number(body.platformFeePercent) || 0));

    const prodRes = await query<{ name: string; cost_price: string; sell_price: string; unit: string }>(
      "SELECT name, cost_price, sell_price, unit FROM products WHERE id = $1 AND store_id = $2",
      [productId, auth.storeId]
    );

    const prod = prodRes.rows[0];
    if (!prod) {
      return NextResponse.json({ error: "Pilih produk terlebih dahulu" }, { status: 400 });
    }

    const cost = Number(prod.cost_price);
    const sell = Number(prod.sell_price);
    const priceAfterDiscount = Math.round(sell * (1 - discountPercent / 100));
    const platformFee = Math.round(priceAfterDiscount * (platformFeePercent / 100));
    const netReceived = priceAfterDiscount - platformFee;
    const netProfit = netReceived - cost;
    const normalProfit = sell - cost;
    const marginPercent = priceAfterDiscount > 0 ? Math.round((netProfit / priceAfterDiscount) * 100) : 0;

    const status = netProfit <= 0 ? "BAHAYA_RUGI" : marginPercent < 18 ? "TIPIS_RAWAN" : "AMAN_UNTUNG";

    const sysPrompt = `Kamu adalah konsultan keuangan UMKM Indonesia spesialis mencegah "bocor halus" akibat promo diskon & potongan marketplace.
Berikan analisis singkat 2-3 kalimat bahasa Indonesia yang langsung pada inti + 1 saran skema promo alternatif yang lebih menguntungkan (misal bundling atau minimal belanja).`;

    const usrPrompt = `Produk: ${prod.name}
Modal (HPP): Rp${cost.toLocaleString("id-ID")}
Harga Jual Normal: Rp${sell.toLocaleString("id-ID")} (Untung normal Rp${normalProfit.toLocaleString("id-ID")})
Rencana Diskon: ${discountPercent}%
Potongan Aplikasi (GoFood/Shopee/Grab): ${platformFeePercent}%
Harga Setelah Diskon: Rp${priceAfterDiscount.toLocaleString("id-ID")}
Untung Bersih Setelah Potongan: Rp${netProfit.toLocaleString("id-ID")} (Margin ${marginPercent}%)
Status: ${status}`;

    const { text: advice, modelUsed } = await callGroqChatWithMeta(sysPrompt, usrPrompt, false);

    return NextResponse.json({
      metrics: {
        productName: prod.name,
        cost,
        sell,
        priceAfterDiscount,
        platformFee,
        netProfit,
        normalProfit,
        marginPercent,
        status,
      },
      advice:
        advice ||
        (netProfit <= 0
          ? `Waspada! Dengan diskon ${discountPercent}% + potongan ${platformFeePercent}%, kamu justru rugi Rp${Math.abs(netProfit).toLocaleString("id-ID")} per ${prod.unit}. Ganti diskon langsung menjadi paket Beli 2 Lebih Hemat agar margin tetap aman di atas 25%.`
          : `Margin bersih tersisa ${marginPercent}% (Rp${netProfit.toLocaleString("id-ID")}/${prod.unit}). Pertimbangkan menaikkan harga jual khusus di aplikasi pesan-antar sekitar ${platformFeePercent}% agar keuntungan bersih tetap stabil.`),
      aiEngine: modelUsed ? `Groq AI (${modelUsed})` : "Kalkulator Pintar SADEWO",
    });
  } catch (err) {
    console.error("Margin guard error:", err);
    return NextResponse.json({ error: "Gagal menghitung simulasi margin" }, { status: 500 });
  }
}
