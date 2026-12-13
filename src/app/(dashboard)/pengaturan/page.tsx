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
  QrCode,
  Tablet,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";

export default function PengaturanPage() {
  const { user, store, setSessionData } = useSadewoStore();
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
  const [copiedStoreUrl, setCopiedStoreUrl] = useState(false);
  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [passSaving, setPassSaving] = useState(false);
  const [passMsg, setPassMsg] = useState("");

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPassSaving(true);
    setPassMsg("");
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: curPass, newPassword: newPass }),
      });
      const d = await res.json();
      setPassMsg(d.message || d.error || "");
      if (res.ok) {
        setCurPass("");
        setNewPass("");
      }
    } finally {
      setPassSaving(false);
    }
  }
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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 text-white shadow-lg shadow-[#00B14F]/15 animate-fade-up">
        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#B8F135]/25 blur-2xl animate-float" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-white/95">
            Pengaturan Toko &amp; Nomor WA Sendiri
          </span>
          <h1 className="mt-2 text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Profil Toko &amp; Bot WhatsApp
          </h1>
          <p className="text-xs sm:text-sm text-white/85 mt-1">
            Atur identitas usaha dan hubungkan nomor WhatsApp tokomu sendiri agar bot AI membalas pembeli 24 jam pakai stok asli.
          </p>
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#ECFDF3] border border-[#BBF7D0] px-4 py-3 text-xs font-bold text-[#00B14F]">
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
        <div className="space-y-4 rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#111827]">
            <Store className="h-4 w-4 text-[#00B14F]" /> Identitas Usaha
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">Nama Toko / UMKM</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Warung Sembako Berkah / Kedai Kopi SADEWO"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">Bidang Usaha</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
              >
                <option value="kuliner">Kuliner / Kedai / Katering</option>
                <option value="ritel">Ritel / Warung / Kelontong</option>
                <option value="fesyen">Fesyen / Pakaian / Konveksi</option>
                <option value="jasa">Jasa / Laundry / Bengkel</option>
                <option value="lainnya">UMKM Lainnya</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">Kota / Daerah</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Contoh: Tangerang Selatan"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">
              Nomor WhatsApp Usaha *(harus sama dengan nomor yang discan di Fonnte)*
            </label>
            <input
              type="tel"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              placeholder="0812xxxxxxxx"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] p-4 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-[#111827]">Aktifkan Bot Balas Chat WA 24 Jam</p>
              <p className="text-xs text-[#4B5563] mt-0.5">
                AI otomatis menjawab pertanyaan harga, stok, dan mengirim link Etalase Online.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.wa_auto_reply_enabled}
              onChange={(e) => setForm({ ...form, wa_auto_reply_enabled: e.target.checked })}
              className="h-5 w-5 shrink-0 accent-[#00B14F]"
            />
          </label>
        </div>

        {/* Integrasi Bot WhatsApp Nomor Sendiri (Multi-Tenant Fonnte per UMKM) */}
        <div className="space-y-4 rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#111827]">
              <MessageCircle className="h-4 w-4 text-[#00B14F]" />
              Bot WhatsApp Nomor Sendiri (Fonnte)
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                hasOwnToken
                  ? "bg-[#ECFDF3] text-[#00B14F]"
                  : "bg-[#F1F5F9] text-[#6B7280]"
              }`}
            >
              {hasOwnToken ? "Token Toko Terpasang" : "Belum Diisi (Opsional)"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#4B5563]">
            Ingin broadcast promo &amp; bot balas chat 24 jam memakai <strong>nomor WhatsApp tokomu sendiri</strong>? Tempel Token Device Fonnte milik tokomu di bawah ini.
          </p>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">Token Device Fonnte Toko</label>
            <div className="relative">
              <input
                type={showToken ? "text" : "password"}
                value={form.fonnte_token}
                onChange={(e) => setForm({ ...form, fonnte_token: e.target.value })}
                placeholder="Tempel token dari dashboard fonnte.com..."
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-3.5 pr-10 py-3 font-mono text-xs sm:text-sm outline-none focus:border-[#00B14F] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowToken((v) => !v)}
                aria-label={showToken ? "Sembunyikan token" : "Tampilkan token"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Webhook URL Siap Salin 1-Klik */}
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] p-3.5 space-y-2">
            <p className="text-[11px] font-bold text-[#374151]">Webhook URL (Tempel ke Dashboard Fonnte):</p>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-white border border-[#E5E7EB] px-2.5 py-2 text-[11px] font-mono text-[#00B14F]">
                {webhookUrl}
              </code>
              <button
                type="button"
                onClick={handleCopyWebhook}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#00B14F] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#009944] cursor-pointer"
              >
                {copiedWebhook ? <Check className="h-3.5 w-3.5 text-[#FEF08A]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedWebhook ? "Disalin" : "Salin"}
              </button>
            </div>
          </div>

          {/* Panduan 4 Langkah Super Mudah untuk Pemilik UMKM */}
          <div className="rounded-2xl bg-[#ECFDF3] border border-[#BBF7D0] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#00B14F]">
                <Sparkles className="h-3.5 w-3.5" /> Cara Hubungkan WA Sendiri (3 Menit)
              </p>
              <a
                href="https://fonnte.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00B14F] underline"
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
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#00B14F] py-3.5 text-sm font-extrabold text-white hover:bg-[#009944] disabled:opacity-60 shadow-xs transition cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Simpan Pengaturan Toko
        </button>
      </form>

      {/* Keamanan Akun — Ganti Kata Sandi */}
      <form
        onSubmit={handleChangePassword}
        className="space-y-3.5 rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6"
      >
        <h2 className="text-sm font-extrabold text-[#111827]">Keamanan Akun • Ganti Kata Sandi</h2>
        {passMsg && (
          <div className="rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] px-3 py-2 text-xs font-semibold text-[#00883D]">
            {passMsg}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">Kata Sandi Lama</label>
            <input
              type="password"
              required
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">Kata Sandi Baru (min. 6)</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={passSaving}
          className="inline-flex items-center justify-center rounded-xl bg-[#111827] hover:bg-[#1F2937] px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
        >
          {passSaving ? "Menyimpan..." : "Perbarui Kata Sandi"}
        </button>
      </form>
    </div>
  );
}
