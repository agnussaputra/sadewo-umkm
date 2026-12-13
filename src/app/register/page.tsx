"use client";

import { useState } from "react";
import Link from "next/link";
import SadewoLogo from "@/components/SadewoLogo";
import { useRouter } from "next/navigation";
import { Loader2, MailCheck, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    storeName: "",
    category: "kuliner",
    whatsappNumber: "",
    otpCode: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const passStrength =
    form.password.length === 0
      ? 0
      : form.password.length < 6
        ? 1
        : /[A-Z]/.test(form.password) && /[0-9]/.test(form.password) && form.password.length >= 8
          ? 3
          : 2;

  const passwordsMatch =
    form.confirmPassword.length > 0 && form.password === form.confirmPassword;
  const passwordsMismatch =
    form.confirmPassword.length > 0 && form.password !== form.confirmPassword;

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

    if (form.password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Konfirmasi kata sandi tidak sama dengan kata sandi.");
      return;
    }

    setSubmitting(true);
    try {
      const { confirmPassword: _ignore, ...payload } = form;
      void _ignore;
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8] px-4 py-8">
      <div className="w-full max-w-lg rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex items-center">
          <SadewoLogo size="md" />
        </Link>

        <h1 className="font-editorial mt-5 text-3xl text-[#111827] leading-tight">
          Buka Akun UMKM Gratis
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
          Siap pakai dari HP dalam 30 detik. Langsung dapat <strong>10 kuota AI gratis</strong> setiap bulan.
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}
        {info && (
          <div className="mt-4 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] px-4 py-3 text-xs font-semibold text-[#00B14F]">
            {info}
            {devOtpHint && (
              <span className="ml-2 inline-block rounded-lg bg-[#111827] px-2 py-0.5 font-mono text-white">
                OTP: {devOtpHint}
              </span>
            )}
          </div>
        )}

        {/* Daftar Instan 1-Klik Google & GitHub (Tanpa Isi Form) */}
        <div className="mt-5 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href="/api/auth/oauth/google"
              className="flex items-center justify-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] hover:border-[#00B14F] px-4 py-3 text-xs sm:text-sm font-bold text-[#111827] shadow-xs transition active:scale-[0.98]"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              Daftar via Google
            </a>
            <a
              href="/api/auth/oauth/github"
              className="flex items-center justify-center gap-2.5 rounded-xl bg-[#111827] hover:bg-[#1F2937] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition active:scale-[0.98]"
            >
              <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              Daftar via GitHub
            </a>
          </div>
          <p className="text-center text-[11px] text-[#6B7280]">
            Langsung masuk &amp; toko otomatis dibuat tanpa perlu isi formulir.
          </p>
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-[#6B7280]">
          <div className="h-px flex-1 bg-[#E5E7EB]" />
          <span>atau daftar manual pakai email</span>
          <div className="h-px flex-1 bg-[#E5E7EB]" />
        </div>

        <form onSubmit={handleRegister} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">Nama Pemilik</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama lengkap kamu"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">Nama Toko / UMKM</label>
              <input
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder="Mis: Warung Berkah"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
              />
            </div>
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
                <option value="ritel">Ritel / Warung / Toko</option>
                <option value="fesyen">Fesyen / Pakaian</option>
                <option value="jasa">Jasa / Laundry / Bengkel</option>
                <option value="lainnya">UMKM Lainnya</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">Nomor WhatsApp Toko</label>
              <input
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">Email (Verifikasi OTP 6-Digit)</label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="owner@tokokamu.id"
                className="min-w-0 flex-1 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#00B14F] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#009944] disabled:opacity-60 cursor-pointer"
              >
                {sendingOtp ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MailCheck className="h-3.5 w-3.5" />}
                Kirim OTP
              </button>
            </div>
          </div>

          {/* Kata Sandi + Konfirmasi Kata Sandi dengan Ikon Mata */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">Kata Sandi</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-3.5 pr-10 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passStrength > 0 && (
                <div className="mt-1.5 flex items-center gap-1.5">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1 flex-1 rounded-full transition ${
                          passStrength >= lvl
                            ? passStrength === 1
                              ? "bg-red-400"
                              : passStrength === 2
                                ? "bg-amber-400"
                                : "bg-[#00B14F]"
                            : "bg-[#E5E7EB]"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold text-[#6B7280]">
                    {passStrength === 1 ? "Lemah" : passStrength === 2 ? "Cukup" : "Kuat"}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#374151]">Konfirmasi Kata Sandi</label>
              <div className="relative">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Ulangi kata sandi"
                  className={`w-full rounded-xl border bg-[#F8FAFC] pl-3.5 pr-10 py-3 text-sm outline-none focus:bg-white ${
                    passwordsMismatch
                      ? "border-red-400 focus:border-red-500"
                      : passwordsMatch
                        ? "border-[#00B14F]"
                        : "border-[#E5E7EB] focus:border-[#00B14F]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((v) => !v)}
                  aria-label={showConfirmPass ? "Sembunyikan konfirmasi sandi" : "Tampilkan konfirmasi sandi"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordsMatch && (
                <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#00B14F]">
                  <CheckCircle2 className="h-3 w-3" /> Kata sandi cocok
                </p>
              )}
              {passwordsMismatch && (
                <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-red-600">
                  <AlertCircle className="h-3 w-3" /> Kata sandi belum sama
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">Kode OTP 6-Digit dari Email</label>
            <input
              required
              maxLength={6}
              inputMode="numeric"
              value={form.otpCode}
              onChange={(e) => setForm({ ...form, otpCode: e.target.value })}
              placeholder={otpSent ? "Masukkan 6 digit kode OTP" : "Klik tombol Kirim OTP di atas terlebih dahulu"}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 font-mono text-sm tracking-widest outline-none focus:border-[#00B14F] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || passwordsMismatch}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00B14F] py-3.5 text-sm font-bold text-white hover:bg-[#009944] disabled:opacity-60 transition cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Buat Akun &amp; Masuk Dasbor
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#6B7280]">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-bold text-[#00B14F] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
