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
      if (!res.ok) setError(data.error || "Gagal mengirim OTP");
      else {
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
      if (!res.ok) setError(data.error || "Pendaftaran gagal");
      else {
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
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex items-center gap-2.5 text-sm font-extrabold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
            S
          </span>
          SADEWO AI
        </Link>

        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Buka Akun UMKM Gratis</h1>
        <p className="mt-1 text-sm text-slate-500">
          Cocok untuk semua jenis usaha. Langsung dapat <strong>10 token AI gratis</strong> setiap bulan.
        </p>

        {error && <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{error}</div>}
        {info && (
          <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {info}
            {devOtpHint && (
              <span className="ml-2 inline-block rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-white">
                OTP: {devOtpHint}
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Nama Pemilik</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama kamu"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Nama Toko / UMKM</label>
              <input
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder="Mis: Toko Baju Berkah"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Bidang Usaha</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
              >
                <option value="kuliner">Kuliner / Kedai / Katering</option>
                <option value="ritel">Ritel / Warung / Toko</option>
                <option value="fesyen">Fesyen / Pakaian</option>
                <option value="jasa">Jasa / Laundry / Bengkel</option>
                <option value="lainnya">UMKM Lainnya</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Nomor WhatsApp Toko</label>
              <input
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Email (Verifikasi OTP 6-Digit)</label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="owner@tokokamu.id"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {sendingOtp ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MailCheck className="h-3.5 w-3.5" />}
                Kirim OTP
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Kode OTP 6-Digit</label>
              <input
                required
                maxLength={6}
                value={form.otpCode}
                onChange={(e) => setForm({ ...form, otpCode: e.target.value })}
                placeholder={otpSent ? "6 digit OTP" : "Klik Kirim OTP"}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm tracking-widest outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Buat Akun & Masuk Dasbor
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-bold text-emerald-700 hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
