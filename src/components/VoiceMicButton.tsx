"use client";

import { useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";

interface VoiceMicButtonProps {
  onTranscript: (text: string) => void;
  onAutoSubmit?: (text: string) => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

type SpeechRecInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

export default function VoiceMicButton({
  onTranscript,
  onAutoSubmit,
  label = "Bicara",
  compact = false,
  className = "",
}: VoiceMicButtonProps) {
  const [status, setStatus] = useState<"idle" | "listening" | "processing">("idle");
  const [error, setError] = useState("");
  const [liveHint, setLiveHint] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecInstance | null>(null);
  const finalTranscriptRef = useRef<string>("");

  function deliverText(rawText: string) {
    const clean = rawText.trim();
    if (!clean) return;
    onTranscript(clean);
    if (onAutoSubmit) {
      onAutoSubmit(clean);
    }
  }

  async function startCloudAudioRecording() {
    setError("");
    setLiveHint("Merekam suara...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setStatus("processing");
        setLiveHint("AI menerjemahkan suara...");
        try {
          const blob = new Blob(chunksRef.current, { type: mimeType || "audio/webm" });
          const ext = (mimeType || "").includes("mp4") ? "m4a" : "webm";
          const fd = new FormData();
          fd.append("audio", blob, `perintah.${ext}`);

          const res = await fetch("/api/ai-voice", { method: "POST", body: fd });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || "Gagal memproses suara.");
          } else if (data.text) {
            deliverText(data.text);
          } else {
            setError("Suara tidak tertangkap. Coba bicara lebih jelas.");
          }
        } catch {
          setError("Koneksi terganggu saat mengirim suara.");
        } finally {
          setStatus("idle");
          setLiveHint("");
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setStatus("listening");
    } catch {
      setStatus("idle");
      setLiveHint("");
      setError("Izin mikrofon ditolak browser. Aktifkan izin mic di pengaturan browser HP.");
    }
  }

  function handleToggle() {
    setError("");

    if (status === "listening") {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    if (status === "processing") return;

    // Cek Web Speech API (instan di Chrome Android & Desktop)
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = "id-ID";
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;
        finalTranscriptRef.current = "";

        rec.onresult = (event) => {
          let combined = "";
          for (let i = 0; i < event.results.length; i++) {
            const item = event.results[i]?.[0]?.transcript;
            if (item) combined += item + " ";
          }
          const trimmed = combined.trim();
          if (trimmed) {
            finalTranscriptRef.current = trimmed;
            setLiveHint(trimmed);
            onTranscript(trimmed);
          }
        };

        rec.onerror = (ev) => {
          recognitionRef.current = null;
          setStatus("idle");
          setLiveHint("");
          // Fallback otomatis ke Gemini Cloud Audio jika Web Speech gagal (misal iOS/WebView/network)
          if (ev?.error !== "aborted") {
            startCloudAudioRecording();
          }
        };

        rec.onend = () => {
          recognitionRef.current = null;
          setStatus("idle");
          setLiveHint("");
          if (finalTranscriptRef.current) {
            const text = finalTranscriptRef.current;
            finalTranscriptRef.current = "";
            if (onAutoSubmit) {
              onAutoSubmit(text);
            }
          }
        };

        recognitionRef.current = rec;
        rec.start();
        setStatus("listening");
        setLiveHint("Mendengarkan...");
        return;
      } catch {
        // Fallback ke Cloud Audio
      }
    }

    startCloudAudioRecording();
  }

  return (
    <div className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={status === "processing"}
        title="Tekan untuk bicara perintah dalam bahasa Indonesia"
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
          compact ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-xs"
        } ${
          status === "listening"
            ? "bg-rose-600 text-white shadow-sm ring-4 ring-rose-500/20 animate-pulse"
            : status === "processing"
            ? "bg-[#ECEAE4] text-[#4B5563] cursor-wait"
            : "bg-[#00B14F] hover:bg-[#009944] text-white shadow-sm"
        }`}
      >
        {status === "processing" ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : status === "listening" ? (
          <Square className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Mic className="w-3.5 h-3.5" />
        )}
        <span>
          {status === "processing"
            ? "Memproses..."
            : status === "listening"
            ? "Stop"
            : label}
        </span>
      </button>
      {liveHint && (
        <span className="text-[11px] text-[#00B14F] font-medium max-w-[220px] truncate">
          “{liveHint}”
        </span>
      )}
      {error && <span className="text-[11px] text-rose-600 max-w-[240px] leading-snug">{error}</span>}
    </div>
  );
}
