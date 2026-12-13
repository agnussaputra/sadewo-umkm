import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { callGroqWhisper, isGroqConfigured } from "@/lib/groq";

export const maxDuration = 60;

async function transcribeWithGemini(audioBuffer: Buffer, mimeType: string): Promise<{ text: string | null; engine: string }> {
  const geminiKey = process.env.GEMINI_API_KEY || "";
  if (!geminiKey || geminiKey.length < 10) {
    return { text: null, engine: "none" };
  }

  const base64Audio = audioBuffer.toString("base64");
  const normalizedMime = mimeType && mimeType.startsWith("audio/") ? mimeType.split(";")[0] : "audio/webm";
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
                  {
                    text: "Transkripkan rekaman suara bahasa Indonesia berikut menjadi teks persis seperti yang diucapkan (untuk perintah kasir/stok/promo UMKM). Balas HANYA teks transkripnya tanpa tanda kutip, tanpa penjelasan tambahan. Jika tidak ada suara yang jelas, balas string kosong.",
                  },
                  {
                    inlineData: {
                      mimeType: normalizedMime,
                      data: base64Audio,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
        if (text) {
          return { text, engine: `Google Gemini Audio (${model})` };
        }
      }
    } catch (err) {
      console.error(`Gemini audio transcription error (${model}):`, err);
    }
  }

  return { text: null, engine: "none" };
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("audio") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Rekaman suara tidak ditemukan" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length < 200) {
      return NextResponse.json(
        { error: "Rekaman terlalu pendek. Tekan tombol mic lalu bicara 2–5 detik." },
        { status: 400 }
      );
    }

    // 1. Coba Groq Whisper jika GROQ_API_KEY aktif (kirim ArrayBuffer asli)
    if (isGroqConfigured()) {
      const groqText = await callGroqWhisper(arrayBuffer, file.name || "voice.webm", file.type || "audio/webm");
      if (groqText) {
        return NextResponse.json({
          text: groqText,
          poweredBy: "Groq Whisper Large v3 Turbo",
        });
      }
    }

    // 2. Fallback otomatis ke Google Gemini 2.5 Flash Native Audio (cukup pakai GEMINI_API_KEY!)
    const gemini = await transcribeWithGemini(buffer, file.type || "audio/webm");
    if (gemini.text) {
      return NextResponse.json({
        text: gemini.text,
        poweredBy: gemini.engine,
      });
    }

    return NextResponse.json(
      {
        error:
          "Suara belum tertangkap jelas atau API key AI belum aktif. Pastikan GEMINI_API_KEY sudah diisi di Vercel lalu coba bicara lebih dekat ke mikrofon.",
      },
      { status: 422 }
    );
  } catch (err) {
    console.error("ai-voice error:", err);
    return NextResponse.json({ error: "Gagal memproses suara" }, { status: 500 });
  }
}
