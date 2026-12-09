"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, MailCheck } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    storeName: "",
    category: "kuliner",
    whatsappNumber: "",
    otpCode: "",
  });
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSendOtp() {
    if (!form.email) {
      setError("Isi email terlebih dahulu sebelum kirim OTP");
      return;
    }
    setError("");
    setInfo("");
    setSendingOtp(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, name: form.name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim OTP");
      } else {
        setOtpSent(true);
        setInfo(data.message || "Kode OTP 6 digit terkirim");
        if (data.devOtp) setDevOtpHint(data.devOtp);
      }
    } catch {
      setError("Gagal terhubung ke server");
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pendaftaran gagal");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Gagal terhubung ke server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-[#1E2723]/10 bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#2D4036]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E2723] text-white">S</span>
          SADEWO UMKM
        </Link>

        <h1 className="mt-5 text-2xl font-extrabold text-[#1E2723]">Daftar Toko Gratis</h1>
        <p className="mt-1 text-sm text-[#1E2723]/70">
          Langsung dapat kuota <strong>10 konten AI gratis</strong> + dasbor stok & pelanggan.
        </p>

        {error && <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</div>}
        {info && (
          <div className="mt-4 rounded-xl bg-[#E5EDE9] px-4 py-3 text-xs font-medium text-[#2D4036]">
            {info}
            {devOtpHint && (
              <span className="ml-2 inline-block rounded bg-[#1E2723] px-2 py-0.5 font-mono text-white">
                OTP: {devOtpHint}
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Nama Pemilik</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Agnus"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Nama Toko / Usaha</label>
              <input
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder="Contoh: Warung Kopi Jaya"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Kategori Usaha</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              >
                <option value="kuliner">Kuliner / Kedai Kopi</option>
                <option value="ritel">Ritel / Warung / Toko</option>
                <option value="fesyen">Fesyen / Baju</option>
                <option value="jasa">Jasa</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Nomor WhatsApp Toko</label>
              <input
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Email (untuk Verifikasi OTP 6-Digit)</label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="owner@tokokamu.id"
                className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2D4036] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E2723] disabled:opacity-60"
              >
                {sendingOtp ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MailCheck className="h-3.5 w-3.5" />}
                Kirim OTP
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Kode OTP 6-Digit</label>
              <input
                required
                maxLength={6}
                value={form.otpCode}
                onChange={(e) => setForm({ ...form, otpCode: e.target.value })}
                placeholder={otpSent ? "Masukkan 6 digit OTP" : "Klik Kirim OTP dulu"}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 font-mono text-sm tracking-widest"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E2723] py-3 text-sm font-bold text-white hover:bg-[#2D4036] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Buat Akun & Mulai Pakai SADEWO
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-neutral-600">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-bold text-[#A85534] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
