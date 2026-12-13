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
    <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-4 py-8">
      <div className="w-full max-w-lg rounded-3xl border border-[#E6E3DC] bg-white p-6 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex items-center">
          <SadewoLogo size="md" />
        </Link>

        <h1 className="font-editorial mt-5 text-3xl text-[#141413] leading-tight">
          Buka Akun UMKM Gratis
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5C5B57]">
          Siap pakai dari HP dalam 30 detik. Langsung dapat <strong>10 kuota AI gratis</strong> setiap bulan.
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}
        {info && (
          <div className="mt-4 rounded-xl bg-[#E9F5EE] border border-[#B7E4C7] px-4 py-3 text-xs font-semibold text-[#1B4332]">
            {info}
            {devOtpHint && (
              <span className="ml-2 inline-block rounded-lg bg-[#141413] px-2 py-0.5 font-mono text-white">
                OTP: {devOtpHint}
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Nama Pemilik</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama lengkap kamu"
                className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Nama Toko / UMKM</label>
              <input
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder="Mis: Warung Berkah"
                className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
              />
            </div>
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
                <option value="ritel">Ritel / Warung / Toko</option>
                <option value="fesyen">Fesyen / Pakaian</option>
                <option value="jasa">Jasa / Laundry / Bengkel</option>
                <option value="lainnya">UMKM Lainnya</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Nomor WhatsApp Toko</label>
              <input
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Email (Verifikasi OTP 6-Digit)</label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="owner@tokokamu.id"
                className="min-w-0 flex-1 rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1B4332] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#143326] disabled:opacity-60 cursor-pointer"
              >
                {sendingOtp ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MailCheck className="h-3.5 w-3.5" />}
                Kirim OTP
              </button>
            </div>
          </div>

          {/* Kata Sandi + Konfirmasi Kata Sandi dengan Ikon Mata */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Kata Sandi</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] pl-3.5 pr-10 py-3 text-sm outline-none focus:border-[#1B4332] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B6860] hover:text-[#141413] cursor-pointer"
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
                                : "bg-[#1B4332]"
                            : "bg-[#E6E3DC]"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold text-[#6B6860]">
                    {passStrength === 1 ? "Lemah" : passStrength === 2 ? "Cukup" : "Kuat"}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Konfirmasi Kata Sandi</label>
              <div className="relative">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Ulangi kata sandi"
                  className={`w-full rounded-xl border bg-[#FAF9F6] pl-3.5 pr-10 py-3 text-sm outline-none focus:bg-white ${
                    passwordsMismatch
                      ? "border-red-400 focus:border-red-500"
                      : passwordsMatch
                        ? "border-[#1B4332]"
                        : "border-[#E6E3DC] focus:border-[#1B4332]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((v) => !v)}
                  aria-label={showConfirmPass ? "Sembunyikan konfirmasi sandi" : "Tampilkan konfirmasi sandi"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B6860] hover:text-[#141413] cursor-pointer"
                >
                  {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordsMatch && (
                <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#1B4332]">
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
            <label className="mb-1 block text-xs font-bold text-[#3F3D38]">Kode OTP 6-Digit dari Email</label>
            <input
              required
              maxLength={6}
              inputMode="numeric"
              value={form.otpCode}
              onChange={(e) => setForm({ ...form, otpCode: e.target.value })}
              placeholder={otpSent ? "Masukkan 6 digit kode OTP" : "Klik tombol Kirim OTP di atas terlebih dahulu"}
              className="w-full rounded-xl border border-[#E6E3DC] bg-[#FAF9F6] px-3.5 py-3 font-mono text-sm tracking-widest outline-none focus:border-[#1B4332] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || passwordsMismatch}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] py-3.5 text-sm font-bold text-white hover:bg-[#143326] disabled:opacity-60 transition cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Buat Akun &amp; Masuk Dasbor
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#6B6860]">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-bold text-[#1B4332] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
