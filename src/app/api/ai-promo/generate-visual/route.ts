export const maxDuration = 60;

import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { callGroqChatWithMeta } from "@/lib/groq";
import { generateFullPosterAI } from "@/lib/ai-image";
import { formatRupiah } from "@/lib/format";

const STYLE_MAP: Record<string, string> = {
  cafe_editorial:
    "warm Indonesian artisan cafe advertising poster, golden hour rim lighting, rich espresso & cream palette, editorial magazine typography, appetizing hero product shot, modern Indonesian F&B brand look",
  flash_sale_bold:
    "high-converting vibrant promotional flash sale poster, bold energetic crimson-orange and bright yellow accents, explosive dynamic lighting, eye-catching oversized discount badge, crisp commercial photography",
  luxury_minimal:
    "high-end luxury minimalist brand campaign poster, matte obsidian slate backdrop with subtle gold accents, dramatic studio rim light, refined serif and clean geometric sans-serif typography",
  street_food_vibrant:
    "mouth-watering Indonesian culinary advertising poster, lively emerald and warm spice tones, rising steam/splash motion freeze, appetizing studio food photography, punchy legible promo typography",
  pastel_aesthetic:
    "trendy Gen-Z Instagrammable pastel editorial poster, soft dreamy studio gradients, clean floating aesthetic props, playful modern typography, boutique lifestyle commercial look",
};

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: "Belum masuk" }, { status: 401 });

    const body = await req.json();
    const productName = String(body.productName || "").trim();
    const headline = String(body.headline || "").trim();
    const promoBadge = String(body.promoBadge || "PROMO SPESIAL HARI INI").trim();
    const promoNote = String(body.promoNote || "").trim();
    const priceNum = Number(body.price || 0);
    const priceLabel = priceNum > 0 ? formatRupiah(priceNum) : "";
    const styleKey = String(body.style || "cafe_editorial");
    const aspectRatio = (
      body.aspectRatio === "9:16" || body.aspectRatio === "1:1" ? body.aspectRatio : "4:5"
    ) as "4:5" | "9:16" | "1:1";
    const customInstruction = String(body.customInstruction || "").trim();
    const referenceImageDataUrl = String(body.referenceImageDataUrl || "").trim();

    if (!productName && !customInstruction) {
      return NextResponse.json(
        { error: "Isi nama produk atau perintah poster AI terlebih dahulu." },
        { status: 400 }
      );
    }

    const storeRes = await query<{ name: string; category: string; whatsapp_number: string | null }>(
      "SELECT name, category, whatsapp_number FROM stores WHERE id = $1",
      [auth.storeId]
    );
    const store = storeRes.rows[0] || {
      name: "Toko UMKM",
      category: "UMKM",
      whatsapp_number: null,
    };

    const styleDesc = STYLE_MAP[styleKey] || STYLE_MAP.cafe_editorial;
    const parsedRef = referenceImageDataUrl ? parseDataUrl(referenceImageDataUrl) : null;
    const finalHeadline = headline || productName || "Promo Spesial Hari Ini";
    const ctaText = store.whatsapp_number
      ? `Pesan via WA: ${store.whatsapp_number}`
      : `Pesan Sekarang di ${store.name}`;

    // Step 1: Groq Creative Director writes a complete Nano Banana Full-Poster prompt
    const sysPrompt = `You are a top Indonesian advertising agency Creative Director crafting a prompt for Google Gemini Nano Banana (native image generation with accurate text rendering).
Create ONE detailed, cohesive English prompt that instructs the image model to generate a COMPLETE, FINISHED, READY-TO-POST commercial advertising poster (NOT a blank background!).
MANDATORY RULES:
1. The model MUST render the ENTIRE finished graphic design poster directly inside the image: hero product visual, lighting, graphic shapes, color palette, AND crisp, legible, accurately spelled Indonesian typography.
2. Include these EXACT verbatim Indonesian text elements in quotation marks inside the prompt so Nano Banana renders them cleanly:
   - Brand header at top: "${store.name.toUpperCase()}"
   - Promo badge/ribbon: "${promoBadge}"
   - Main bold headline: "${finalHeadline}"
   ${priceLabel ? `- Prominent price tag: "${priceLabel}"` : ""}
   ${promoNote ? `- Short subheadline: "${promoNote.slice(0, 65)}"` : ""}
   - Bottom CTA strip: "${ctaText}"
3. ${parsedRef ? "CRITICAL: A real reference photo of the user's product is attached. Preserve the exact product appearance, packaging, and identity from the reference image, enhance its lighting to commercial studio quality, and design the entire finished poster around it." : "Generate an ultra-appetizing, photorealistic commercial hero visual of the product as the focal centerpiece."}
4. Maintain clean visual hierarchy, generous breathing room, zero misspelled words, no gibberish text, no watermarks, and no human faces unless explicitly asked.
5. Output ONLY the final prompt text (max 145 words).`;

    const usrPrompt = `Store: ${store.name} (${store.category})
Product: ${productName || "Sesuai instruksi"}
Poster Ratio: ${aspectRatio}
Visual Style: ${styleDesc}
Extra Owner Direction: ${customInstruction || "Buat desain poster iklan UMKM modern kelas agensi yang langsung siap upload ke Instagram/WhatsApp"}`;

    const { text: aiPrompt, modelUsed } = await callGroqChatWithMeta(sysPrompt, usrPrompt, false);
    const finalPrompt =
      aiPrompt?.replace(/^["']|["']$/g, "").trim() ||
      `A complete, agency-grade commercial advertising poster (${aspectRatio}) for Indonesian brand "${store.name.toUpperCase()}" featuring ${productName || "featured product"}, ${styleDesc}. ${parsedRef ? "Use and preserve the exact product from the attached reference photo as the hero centerpiece." : ""} Render crisp, legible Indonesian typography directly in the poster design: small brand header "${store.name.toUpperCase()}", eye-catching badge "${promoBadge}", bold main headline "${finalHeadline}", ${priceLabel ? `prominent price badge "${priceLabel}",` : ""} ${promoNote ? `clean subtext "${promoNote.slice(0, 60)}",` : ""} and bottom call-to-action "${ctaText}". Balanced modern graphic layout, high contrast, studio lighting, zero typos, ready to post.`;

    const cleanBackdropPrompt = `Commercial studio product photography of ${productName || "Indonesian retail product"}, ${styleDesc}. Centered appetizing hero product in the middle of the frame, clean uncluttered negative space at the top and bottom for graphic overlay, cinematic lighting, ultra sharp 8k photo. STRICTLY NO TEXT, NO WORDS, NO LETTERS, NO NUMBERS, NO TYPOGRAPHY, NO SIGNS, NO LABELS, NO WATERMARKS.`;

    // Step 2: Generate complete finished poster via Nano Banana / Multi-AI Image Engine
    const visual = await generateFullPosterAI({
      prompt: finalPrompt,
      cleanBackdropPrompt,
      aspectRatio,
      styleKey,
      referenceImageBase64: parsedRef?.base64,
      referenceMimeType: parsedRef?.mimeType,
      fallbackMeta: {
        storeName: store.name,
        productName: productName || "Produk UMKM",
        headline: finalHeadline,
        priceLabel: priceLabel || "PROMO",
        promoBadge,
        ctaText,
      },
    });

    return NextResponse.json({
      imageDataUrl: visual.imageDataUrl,
      artDirectionPrompt: finalPrompt,
      imageEngine: visual.engine,
      directorEngine: modelUsed ? `Groq Creative Director (${modelUsed})` : "Creative Director SADEWO",
      isPhotorealistic: visual.isPhotorealistic,
      isCompletePoster: visual.isCompletePoster,
      usedReferencePhoto: Boolean(parsedRef),
      setupHint: visual.setupHint || null,
      posterMeta: {
        storeName: store.name,
        productName: productName || "Produk UMKM",
        headline: finalHeadline,
        priceLabel: priceLabel || "",
        promoBadge,
        promoNote: promoNote.slice(0, 70),
        ctaText,
        styleKey,
        aspectRatio,
      },
    });
  } catch (err) {
    console.error("Generate Nano Banana poster error:", err);
    return NextResponse.json({ error: "Gagal membuat poster jadi dengan AI" }, { status: 500 });
  }
}
