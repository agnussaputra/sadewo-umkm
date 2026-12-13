"use client";

import { useState } from "react";
import Link from "next/link";
import SadewoLogo from "@/components/SadewoLogo";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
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
      if (!res.ok) setError(data.error || "Gagal masuk");
      else {
        router.push("/dashboard");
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
    <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#E6E3DC] bg-white p-7 shadow-sm sm:p-8">
        <Link href="/" className="inline-flex items-center">
          <SadewoLogo size="md" />
        </Link>

        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Masuk ke Dasbor Toko</h1>
        <p className="mt-1 text-sm text-slate-500">Kelola poster AI, prediksi stok, dan pelanggan WA dari HP & laptop.</p>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={demoLoading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#143326] disabled:opacity-60"
        >
          {demoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Coba Akun Demo Instan
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          <span>atau masuk dengan akun kamu</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@toko.id"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Kata Sandi</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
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
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Masuk
          </button>
        </form>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <a href="/api/auth/oauth/google" className="rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50">
            Google
          </a>
          <a href="/api/auth/oauth/github" className="rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50">
            GitHub
          </a>
          <a href="/api/auth/oauth/facebook" className="rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50">
            Facebook
          </a>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Belum punya toko di SADEWO?{" "}
          <Link href="/register" className="font-bold text-emerald-700 hover:underline">
            Daftar Gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
