"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      if (!res.ok) {
        setError(data.error || "Gagal masuk akun demo");
      } else {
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
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#1E2723]/10 bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#2D4036]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E2723] text-white">S</span>
          SADEWO UMKM
        </Link>

        <h1 className="mt-5 text-2xl font-extrabold text-[#1E2723]">Masuk ke Toko Kamu</h1>
        <p className="mt-1 text-sm text-[#1E2723]/70">Kelola iklan AI, stok, dan pelanggan WhatsApp di satu tempat.</p>

        {/* Tombol Demo Instan */}
        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={demoLoading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#A85534] px-4 py-3 text-sm font-bold text-white hover:bg-[#91472A] disabled:opacity-60"
        >
          {demoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Masuk Demo Instan (Kedai Kopi Sadewo)
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-neutral-400">
          <div className="h-px flex-1 bg-neutral-200" />
          <span>atau masuk dengan akun kamu</span>
          <div className="h-px flex-1 bg-neutral-200" />
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1E2723]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@toko.id"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E2723]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1E2723]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E2723]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E2723] px-4 py-3 text-sm font-bold text-white hover:bg-[#2D4036] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Masuk
          </button>
        </form>

        {/* Social OAuth 2.0 */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <a
            href="/api/auth/oauth/google"
            className="rounded-xl border border-neutral-200 py-2 text-center text-xs font-semibold hover:bg-neutral-50"
          >
            Google
          </a>
          <a
            href="/api/auth/oauth/github"
            className="rounded-xl border border-neutral-200 py-2 text-center text-xs font-semibold hover:bg-neutral-50"
          >
            GitHub
          </a>
          <a
            href="/api/auth/oauth/facebook"
            className="rounded-xl border border-neutral-200 py-2 text-center text-xs font-semibold hover:bg-neutral-50"
          >
            Facebook
          </a>
        </div>

        <p className="mt-6 text-center text-xs text-neutral-600">
          Belum punya akun?{" "}
          <Link href="/register" className="font-bold text-[#A85534] hover:underline">
            Daftar Toko Gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
