"use client";

import { useState } from "react";
import Link from "next/link";
import SadewoLogo from "@/components/SadewoLogo";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, Eye, EyeOff, ShieldCheck, Store } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loginMode, setLoginMode] = useState<"umkm" | "owner">("umkm");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk");
      } else {
        if (loginMode === "owner") {
          if (data?.user?.isOwnerAdmin) {
            router.push("/admin");
          } else {
            setError("Akun ini bukan Pemilik Project (Owner Admin). Masuk ke Dasbor UMKM atau gunakan email ADMIN_EMAIL.");
            setLoading(false);
            return;
          }
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      }
    } catch {
      setError("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError("");
    setDemoLoading(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal masuk akun demo");
      else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Gagal terhubung ke database");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8] px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex items-center">
          <SadewoLogo size="md" />
        </Link>

        {/* Mode Switcher: Pemilik UMKM vs Pemilik Project (Founder) */}
        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F4F6F8] p-1 border border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => {
              setLoginMode("umkm");
              setError("");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
              loginMode === "umkm"
                ? "bg-white text-[#111827] shadow-xs"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            <Store className="h-3.5 w-3.5 text-[#00B14F]" />
            Pemilik UMKM
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginMode("owner");
              setError("");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
              loginMode === "owner"
                ? "bg-[#00B14F] text-white shadow-xs"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            <ShieldCheck className={`h-3.5 w-3.5 ${loginMode === "owner" ? "text-[#FEF08A]" : "text-[#00B14F]"}`} />
            Pemilik Project
          </button>
        </div>

        <h1 className="font-editorial mt-5 text-3xl text-[#111827] leading-tight">
          {loginMode === "owner" ? "Masuk Panel Founder" : "Masuk ke Dasbor Toko"}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
          {loginMode === "owner"
            ? "Khusus Owner Admin SADEWO untuk memantau semua UMKM, omzet langganan, dan konfirmasi pembayaran."
            : "Kelola poster AI, prediksi stok, dan pelanggan WA dari HP & laptop."}
        </p>

        {loginMode === "umkm" && (
          <>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00B14F] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#009944] disabled:opacity-60 cursor-pointer"
            >
              {demoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-[#FEF08A]" />}
              Coba Akun Demo Instan
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-[#6B7280]">
              <div className="h-px flex-1 bg-[#E5E7EB]" />
              <span>atau masuk dengan akun kamu</span>
              <div className="h-px flex-1 bg-[#E5E7EB]" />
            </div>
          </>
        )}

        {error && (
          <div className="mt-4 mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className={`space-y-4 ${loginMode === "owner" ? "mt-5" : ""}`}>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">
              {loginMode === "owner" ? "Email Owner Admin" : "Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={loginMode === "owner" ? "Email terdaftar di ADMIN_EMAIL" : "nama@toko.id"}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3 text-sm outline-none focus:border-[#00B14F] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#374151]">Kata Sandi</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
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
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition disabled:opacity-60 cursor-pointer ${
              loginMode === "owner"
                ? "bg-[#00B14F] hover:bg-[#009944]"
                : "bg-[#111827] hover:bg-[#1F2937]"
            }`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loginMode === "owner" ? "Masuk ke Panel Founder (/admin)" : "Masuk"}
          </button>
        </form>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <a href="/api/auth/oauth/google" className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] py-2.5 text-center text-xs font-bold text-[#374151] hover:bg-[#F1F5F9] transition">
            Google
          </a>
          <a href="/api/auth/oauth/github" className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] py-2.5 text-center text-xs font-bold text-[#374151] hover:bg-[#F1F5F9] transition">
            GitHub
          </a>
          <a href="/api/auth/oauth/facebook" className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] py-2.5 text-center text-xs font-bold text-[#374151] hover:bg-[#F1F5F9] transition">
            Facebook
          </a>
        </div>

        {loginMode === "owner" && (
          <p className="mt-3 text-center text-[11px] text-[#6B7280]">
            Login via <strong>Google</strong> dengan email Owner juga otomatis membuka tombol <strong>Panel Founder</strong> di dalam aplikasi.
          </p>
        )}

        <p className="mt-6 text-center text-xs text-[#6B7280]">
          Belum punya toko di SADEWO?{" "}
          <Link href="/register" className="font-bold text-[#00B14F] hover:underline">
            Daftar Gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
