"use client";

import { useEffect, useState } from "react";
import {
  Store,
  Save,
  Loader2,
  CheckCircle2,
  MessageCircle,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";

export default function PengaturanPage() {
  const { user, setSessionData } = useSadewoStore();
  const [form, setForm] = useState({
    name: "",
    category: "kuliner",
    city: "",
    whatsapp_number: "",
    wa_auto_reply_enabled: true,
    fonnte_token: "",
  });
  const [webhookUrl, setWebhookUrl] = useState("https://sadewo-umkm.vercel.app/api/whatsapp/webhook");
  const [showToken, setShowToken] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/store")
      .then((r) => r.json())
      .then((d) => {
        if (d.webhookUrl) setWebhookUrl(d.webhookUrl);
        if (d.store) {
          setForm({
            name: d.store.name || "",
            category: d.store.category || "kuliner",
            city: d.store.city || "",
            whatsapp_number: d.store.whatsapp_number || "",
            wa_auto_reply_enabled: Boolean(d.store.wa_auto_reply_enabled),
            fonnte_token: d.store.fonnte_token || "",
          });
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setError("");
    try {
      const res = await fetch("/api/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal menyimpan profil");
      else {
        setMsg(data.message);
        if (data.store && user) setSessionData(user, data.store);
      }
    } finally {
      setSaving(false);
    }
  }

  function handleCopyWebhook() {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 1800);
  }

  const hasOwnToken = form.fonnte_token.trim().length > 6;

  return (
    <div className="max-w-2xl space-y-5 w-full overflow-x-hidden">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">Pengaturan Usaha UMKM</p>
        <h1 className="font-editorial mt-1 text-3xl text-[#141413]">Profil Toko &amp; Bot WhatsApp Sendiri</h1>
        <p className="text-xs text-[#5C5B57] sm:text-sm mt-1">
          Atur identitas usaha dan hubungkan nomor WhatsApp tokomu sendiri agar bot AI membalas pembeli 24 jam pakai stok asli.
        </p>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#E9F5EE] border border-[#B7E4C7] px-4 py-3 text-xs font-bold text-[#1B4332]">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {msg}
        </div>
      )}
      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Identitas Usaha */}
        <div className="space-y-4 rounded-3xl border border-[#E6E3DC] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#141413]">
            <Store className="h-4 w-4 text-[#1B4332]" /> Identitas Usaha
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Nama Toko / UMKM</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Warung Sembako Berkah / Kedai Kopi SADEWO"
              className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Bidang Usaha</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
              >
                <option value="kuliner">Kuliner / Kedai / Katering</option>
                <option value="ritel">Ritel / Warung / Kelontong</option>
                <option value="fesyen">Fesyen / Pakaian / Konveksi</option>
                <option value="jasa">Jasa / Laundry / Bengkel</option>
                <option value="lainnya">UMKM Lainnya</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Kota / Daerah</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Contoh: Tangerang Selatan"
                className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3F3D38]">
              Nomor WhatsApp Usaha *(harus sama dengan nomor yang discan di Fonnte)*
            </label>
            <input
              type="tel"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              placeholder="0812xxxxxxxx"
              className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF9F6] border border-[#E6E3DC] p-4 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-[#141413]">Aktifkan Bot Balas Chat WA 24 Jam</p>
              <p className="text-xs text-[#5C5B57] mt-0.5">
                AI otomatis menjawab pertanyaan harga, stok, dan mengirim link Etalase Online.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.wa_auto_reply_enabled}
              onChange={(e) => setForm({ ...form, wa_auto_reply_enabled: e.target.checked })}
              className="h-5 w-5 shrink-0 accent-[#1B4332]"
            />
          </label>
        </div>

        {/* Integrasi Bot WhatsApp Nomor Sendiri (Multi-Tenant Fonnte per UMKM) */}
        <div className="space-y-4 rounded-3xl border border-[#E6E3DC] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#141413]">
              <MessageCircle className="h-4 w-4 text-[#1B4332]" />
              Bot WhatsApp Nomor Sendiri (Fonnte)
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                hasOwnToken
                  ? "bg-[#E9F5EE] text-[#1B4332]"
                  : "bg-[#F2F0EA] text-[#6B6860]"
              }`}
            >
              {hasOwnToken ? "Token Toko Terpasang" : "Belum Diisi (Opsional)"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#5C5B57]">
            Ingin broadcast promo &amp; bot balas chat 24 jam memakai <strong>nomor WhatsApp tokomu sendiri</strong>? Tempel Token Device Fonnte milik tokomu di bawah ini.
          </p>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Token Device Fonnte Toko</label>
            <div className="relative">
              <input
                type={showToken ? "text" : "password"}
                value={form.fonnte_token}
                onChange={(e) => setForm({ ...form, fonnte_token: e.target.value })}
                placeholder="Tempel token dari dashboard fonnte.com..."
                className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] pl-3.5 pr-10 py-3 font-mono text-xs sm:text-sm outline-none focus:border-[#1B4332] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowToken((v) => !v)}
                aria-label={showToken ? "Sembunyikan token" : "Tampilkan token"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B6860] hover:text-[#141413] cursor-pointer"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Webhook URL Siap Salin 1-Klik */}
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#E6E3DC] p-3.5 space-y-2">
            <p className="text-[11px] font-bold text-[#3F3D38]">Webhook URL (Tempel ke Dashboard Fonnte):</p>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-white border border-[#E6E3DC] px-2.5 py-2 text-[11px] font-mono text-[#1B4332]">
                {webhookUrl}
              </code>
              <button
                type="button"
                onClick={handleCopyWebhook}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1B4332] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#143326] cursor-pointer"
              >
                {copiedWebhook ? <Check className="h-3.5 w-3.5 text-[#E9C46A]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedWebhook ? "Disalin" : "Salin"}
              </button>
            </div>
          </div>

          {/* Panduan 4 Langkah Super Mudah untuk Pemilik UMKM */}
          <div className="rounded-2xl bg-[#F2F6F3] border border-[#D4E4D9] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1B4332]">
                <Sparkles className="h-3.5 w-3.5" /> Cara Hubungkan WA Sendiri (3 Menit)
              </p>
              <a
                href="https://fonnte.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4332] underline"
              >
                Buka fonnte.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <ol className="space-y-1.5 text-xs text-[#2D4A3A] list-decimal list-inside">
              <li>
                Daftar akun di <strong>fonnte.com</strong>, lalu klik menu <strong>Device → Add Device</strong> dan <strong>scan QR</strong> pakai WhatsApp toko kamu di HP.
              </li>
              <li>
                Di halaman Device Fonnte, klik <strong>Token</strong> lalu salin dan tempel ke kolom <strong>Token Device Fonnte Toko</strong> di atas.
              </li>
              <li>
                Klik <strong>Edit</strong> pada Device Fonnte, tempel <strong>Webhook URL</strong> di atas, pastikan <strong>Autoreply</strong> aktif, lalu simpan.
              </li>
              <li>
                Pastikan kolom <strong>Nomor WhatsApp Usaha</strong> di atas sama dengan nomor yang kamu scan di Fonnte, lalu klik <strong>Simpan Pengaturan Toko</strong>.
              </li>
            </ol>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1B4332] py-3.5 text-sm font-extrabold text-white hover:bg-[#143326] disabled:opacity-60 shadow-xs transition cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Simpan Pengaturan Toko
        </button>
      </form>
    </div>
  );
}
