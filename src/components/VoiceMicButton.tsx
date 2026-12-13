"use client";

import { useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";

interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  label?: string;
  compact?: boolean;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export default function VoiceMicButton({
  onTranscript,
  label = "Bicara",
  compact = false,
}: VoiceMicButtonProps) {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusTip, setStatusTip] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  async function toggleRecording() {
    if (processing) return;

    if (recording) {
      if (speechRef.current) {
        speechRef.current.stop();
        speechRef.current = null;
      }
      if (recorderRef.current) {
        recorderRef.current.stop();
      }
      setRecording(false);
      return;
    }

    setStatusTip("");

    // Mode 1: Instant Web Speech API (id-ID) on Android/Chrome
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechCtor) {
      try {
        const recognition = new SpeechCtor();
        recognition.lang = "id-ID";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognition.onresult = (ev) => {
          const text = ev.results?.[0]?.[0]?.transcript?.trim();
          if (text) {
            onTranscript(text);
            setStatusTip("Suara masuk!");
            setTimeout(() => setStatusTip(""), 2000);
          }
        };
        recognition.onerror = () => {
          setRecording(false);
          setStatusTip("Coba ucapkan lagi");
        };
        recognition.onend = () => {
          setRecording(false);
          speechRef.current = null;
        };
        speechRef.current = recognition;
        recognition.start();
        setRecording(true);
        return;
      } catch {
        // Fallback to Groq Whisper below
      }
    }

    // Mode 2: Groq Whisper Large v3 Turbo Server Fallback
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 500) {
          setStatusTip("Suara terlalu singkat");
          return;
        }
        setProcessing(true);
        try {
          const form = new FormData();
          form.append("audio", blob, mimeType.includes("mp4") ? "voice.mp4" : "voice.webm");
          const res = await fetch("/api/ai-voice", { method: "POST", body: form });
          const data = await res.json();
          if (res.ok && data.transcript) {
            onTranscript(data.transcript);
            setStatusTip("Suara masuk!");
            setTimeout(() => setStatusTip(""), 2000);
          } else {
            setStatusTip(data.error || "Gagal membaca suara");
          }
        } catch {
          setStatusTip("Gagal kirim audio");
        } finally {
          setProcessing(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setStatusTip("Izinkan mikrofon di browser");
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={toggleRecording}
        disabled={processing}
        title="Rekam perintah suara (Voice AI id-ID + Groq Whisper)"
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-extrabold transition ${
          compact ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-xs"
        } ${
          recording
            ? "animate-pulse bg-rose-600 text-white shadow-sm"
            : "border border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700"
        } disabled:opacity-60`}
      >
        {processing ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : recording ? (
          <Square className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Mic className="h-3.5 w-3.5 text-emerald-600" />
        )}
        <span>{processing ? "Memproses..." : recording ? "Stop" : label}</span>
      </button>
      {statusTip && <span className="text-[11px] font-semibold text-emerald-700">{statusTip}</span>}
    </div>
  );
}
