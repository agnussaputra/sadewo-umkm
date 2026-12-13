export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqVisionWithMeta } from "@/lib/groq";

interface ScannedItem {
  name: string;
  category: string;
  cost_price: number;
  sell_price: number;
  stock_qty: number;
  unit: string;
  action?: "update" | "create";
  existingProductId?: string | null;
  existingProductName?: string | null;
  previousStock?: number;
  newStock?: number;
}

interface ExistingProduct {
  id: string;
  name: string;
  stock_qty: number;
  cost_price: string;
  sell_price: string;
  unit: string;
}

function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findMatchingProduct(itemName: string, existing: ExistingProduct[]): ExistingProduct | null {
  const norm = normalizeName(itemName);
  if (!norm) return null;
  // Exact or substring match first
  for (const p of existing) {
    const pn = normalizeName(p.name);
    if (pn === norm || pn.includes(norm) || norm.includes(pn)) return p;
  }
  // Token overlap (>= 2 shared meaningful words or >= 60% overlap)
  const tokens = new Set(norm.split(" ").filter((w) => w.length >= 3));
  if (tokens.size === 0) return null;
  let best: ExistingProduct | null = null;
  let bestScore = 0;
  for (const p of existing) {
    const pTokens = normalizeName(p.name).split(" ").filter((w) => w.length >= 3);
    if (pTokens.length === 0) continue;
    let overlap = 0;
    for (const t of pTokens) {
      if (tokens.has(t)) overlap++;
    }
    const ratio = overlap / Math.max(tokens.size, pTokens.length);
    if ((overlap >= 2 || ratio >= 0.6) && ratio > bestScore) {
      bestScore = ratio;
      best = p;
    }
  }
  return best;
}

async function callGeminiVisionReceipt(
  sysPrompt: string,
  imageDataUrl: string
): Promise<{ text: string | null; modelUsed: string }> {
  const geminiKey = process.env.GEMINI_API_KEY || "";
  if (!geminiKey) return { text: null, modelUsed: "" };

  const m = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!m) return { text: null, modelUsed: "" };
  const [, mimeType, base64Data] = m;

  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { inlineData: { mimeType, data: base64Data } },
                  {
                    text: `${sysPrompt}\n\nBaca foto nota/struk belanja ini dan balas HANYA JSON murni tanpa markdown.`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              responseMimeType: "application/json",
            },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
        if (txt) return { text: txt, modelUsed: `Google Gemini Vision (${model})` };
      }
    } catch (err) {
      console.error(`Gemini Vision (${model}) error:`, err);
    }
  }
  return { text: null, modelUsed: "" };
}

function extractJson(raw: string): Record<string, unknown> | null {
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Belum masuk" }, { status: 401 });

    const body = await req.json();
    const saveNow = Boolean(body.saveNow);

    // Fetch existing store products for Smart Auto-Match (update existing stock vs create new)
    const existingRes = await query<ExistingProduct>(
      "SELECT id, name, stock_qty, cost_price, sell_price, unit FROM products WHERE store_id = $1",
      [auth.storeId]
    );
    const existingProducts = existingRes.rows;

    // MODE A: Direct Save of already-scanned & user-confirmed items
    if (saveNow && Array.isArray(body.items) && body.items.length > 0) {
      let updatedCount = 0;
      let createdCount = 0;

      for (const rawIt of body.items as Record<string, unknown>[]) {
        const name = String(rawIt.name || "").trim();
        if (!name) continue;
        const qty = Math.max(1, Math.round(Number(rawIt.stock_qty) || 1));
        const cost = Math.max(500, Math.round(Number(rawIt.cost_price) || 10000));
        const sell = Math.max(cost + 500, Math.round(Number(rawIt.sell_price) || Math.round((cost * 1.25) / 500) * 500));
        const unit = String(rawIt.unit || "pcs").trim();
        const category = String(rawIt.category || "Kulakan").trim();

        const matched =
          (rawIt.existingProductId
            ? existingProducts.find((p) => p.id === String(rawIt.existingProductId))
            : null) || findMatchingProduct(name, existingProducts);

        if (matched) {
          await query(
            `UPDATE products
             SET stock_qty = stock_qty + $1, cost_price = $2
             WHERE id = $3 AND store_id = $4`,
            [qty, cost, matched.id, auth.storeId]
          );
          updatedCount++;
        } else {
          const sku = `NTA-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`;
          await query(
            `INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [auth.storeId, sku, name, category, cost, sell, qty, 5, unit]
          );
          createdCount++;
        }
      }

      return NextResponse.json({
        savedCount: updatedCount + createdCount,
        updatedCount,
        createdCount,
        message: `Berhasil! ${updatedCount} stok barang lama ditambah otomatis & ${createdCount} barang baru masuk ke daftar toko.`,
      });
    }

    // MODE B: Scan Receipt Photo with Dual-Vision AI
    const imageDataUrl = String(body.imageDataUrl || "");
    if (!imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Silakan foto atau pilih gambar nota belanja terlebih dahulu." },
        { status: 400 }
      );
    }

    const sysPrompt = `Kamu adalah Vision AI asisten warung & UMKM Indonesia bernama SADEWO.
Tugasmu membaca foto nota belanja/struk warung/nota kulakan tulisan tangan maupun print kasir (seperti minyak goreng, beras, gula, telur, susu, kopi, bahan baku, baju, dll).
Ekstrak setiap barang menjadi JSON valid dengan key:
- summary: ringkasan singkat ramah dalam bahasa Indonesia (contoh: "Ditemukan 3 barang belanjaan dari nota warung.")
- items: array objek [{ "name": string (nama barang jelas), "category": string, "cost_price": number (harga beli satuan dalam rupiah, tanpa titik), "sell_price": number (saran harga jual +25% dibulatkan ke Rp500 terdekat), "stock_qty": number (jumlah beli), "unit": string ("pcs"|"botol"|"kg"|"liter"|"pack"|"dus"|"porsi"|"cup") }]`;

    // Try Gemini Vision first (most accurate for Indonesian handwritten & printed receipts), then fallback to Groq Vision
    let raw: string | null = null;
    let engineUsed = "";

    const gem = await callGeminiVisionReceipt(sysPrompt, imageDataUrl);
    if (gem.text) {
      raw = gem.text;
      engineUsed = gem.modelUsed;
    } else {
      const grq = await callGroqVisionWithMeta(
        sysPrompt,
        "Baca seluruh item barang, jumlah, dan harga beli satuan pada foto nota belanja ini.",
        imageDataUrl,
        true
      );
      raw = grq.text;
      engineUsed = grq.modelUsed ? `Groq Vision AI (${grq.modelUsed})` : "SADEWO Vision AI";
    }

    let items: ScannedItem[] = [];
    let summary = "Nota belanja berhasil dibaca oleh AI SADEWO.";

    if (raw) {
      const parsed = extractJson(raw);
      if (parsed) {
        if (parsed.summary) summary = String(parsed.summary);
        if (Array.isArray(parsed.items)) {
          items = parsed.items
            .map((it: Record<string, unknown>) => {
              const name = String(it.name || "").trim();
              const cost = Math.max(500, Math.round(Number(it.cost_price) || 10000));
              const sell = Math.max(
                cost + 500,
                Math.round(Number(it.sell_price) || Math.round((cost * 1.25) / 500) * 500)
              );
              const qty = Math.max(1, Math.round(Number(it.stock_qty) || 1));
              const unit = String(it.unit || "pcs").trim();
              const category = String(it.category || "Belanja Stok").trim();

              const matched = findMatchingProduct(name, existingProducts);
              return {
                name,
                category,
                cost_price: cost,
                sell_price: sell,
                stock_qty: qty,
                unit,
                action: matched ? ("update" as const) : ("create" as const),
                existingProductId: matched?.id || null,
                existingProductName: matched?.name || null,
                previousStock: matched ? Number(matched.stock_qty) : 0,
                newStock: matched ? Number(matched.stock_qty) + qty : qty,
              };
            })
            .filter((x: ScannedItem) => x.name.length > 0);
        }
      }
    }

    if (items.length === 0) {
      return NextResponse.json(
        {
          error:
            "Tulisan di foto nota kurang terbaca jelas. Coba foto ulang di tempat terang dan tegak lurus ke kertas nota.",
        },
        { status: 422 }
      );
    }

    let updatedCount = 0;
    let createdCount = 0;

    if (saveNow) {
      for (const it of items) {
        if (it.action === "update" && it.existingProductId) {
          await query(
            `UPDATE products SET stock_qty = stock_qty + $1, cost_price = $2 WHERE id = $3 AND store_id = $4`,
            [it.stock_qty, it.cost_price, it.existingProductId, auth.storeId]
          );
          updatedCount++;
        } else {
          const sku = `NTA-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`;
          await query(
            `INSERT INTO products (store_id, sku, name, category, cost_price, sell_price, stock_qty, min_stock_alert, unit)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [auth.storeId, sku, it.name, it.category, it.cost_price, it.sell_price, it.stock_qty, 5, it.unit]
          );
          createdCount++;
        }
      }
    }

    return NextResponse.json({
      summary,
      items,
      savedCount: updatedCount + createdCount,
      updatedCount,
      createdCount,
      aiEngine: engineUsed,
    });
  } catch (err) {
    console.error("Scan receipt error:", err);
    return NextResponse.json({ error: "Gagal memindai foto nota belanja" }, { status: 500 });
  }
}
