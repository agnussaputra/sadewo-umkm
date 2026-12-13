import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { callGroqWhisper } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const auth = await getAuthUser();
    if (!auth) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("audio") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Rekaman suara tidak ditemukan" }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const { transcript, modelUsed } = await callGroqWhisper(
      buffer,
      file.name || "voice.webm",
      file.type || "audio/webm"
    );

    if (!transcript) {
      return NextResponse.json(
        { error: "Suara tidak terdengar jelas atau GROQ_API_KEY belum aktif di Vercel." },
        { status: 422 }
      );
    }

    return NextResponse.json({
      transcript,
      aiEngine: `Groq Whisper (${modelUsed})`,
    });
  } catch (err) {
    console.error("Voice AI error:", err);
    return NextResponse.json({ error: "Gagal memproses perintah suara AI" }, { status: 500 });
  }
}
