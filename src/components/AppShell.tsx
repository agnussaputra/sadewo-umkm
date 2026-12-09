"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  Package,
  MessageCircle,
  CreditCard,
  Settings,
  LogOut,
  Zap,
  Bot,
  ChevronRight,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import SadewoCopilot from "@/components/SadewoCopilot";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", fullLabel: "Beranda Toko", icon: LayoutDashboard },
  { href: "/ai-center", label: "Pusat AI", fullLabel: "Pusat AI SADEWO", icon: Bot },
  { href: "/studio-iklan", label: "Poster AI", fullLabel: "Studio Poster AI", icon: Sparkles },
  { href: "/stok-prediksi", label: "Stok", fullLabel: "Stok & Prediksi", icon: Package },
  { href: "/whatsapp", label: "WA Bot", fullLabel: "Promo & Bot WA", icon: MessageCircle },
  { href: "/langganan", label: "Paket", fullLabel: "Paket & Token", icon: CreditCard },
  { href: "/pengaturan", label: "Toko", fullLabel: "Pengaturan Toko", icon: Settings },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, store, setSessionData } = useSadewoStore();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (res.status === 401) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user && data?.store) {
          setSessionData(data.user, data.store);
        }
      })
      .catch(() => {});
  }, [router, setSessionData]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSessionData(null, null);
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 md:flex">
      {/* Sidebar Desktop — Clean White Elevated */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white p-4 md:flex">
        <div>
          <Link href="/dashboard" className="flex items-center gap-3 rounded-2xl px-2 py-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-base font-extrabold text-white shadow-sm">
              S
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-base font-extrabold tracking-tight text-slate-900">SADEWO</p>
                <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  AI
                </span>
              </div>
              <p className="truncate text-xs text-slate-500">{store?.name || "Memuat toko..."}</p>
            </div>
          </Link>

          <nav className="mt-6 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${active ? "text-emerald-400" : "text-slate-400 group-hover:text-slate-700"}`} />
                    {item.fullLabel}
                  </span>
                  {active && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-teal-50/50 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-emerald-800">
                Paket {store?.subscription_plan || "free"}
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-slate-900">
                <Zap className="h-3.5 w-3.5 text-emerald-600" />
                {store?.ai_token_balance ?? 0} Token
              </span>
            </div>
            <Link
              href="/langganan"
              className="mt-2.5 block rounded-xl bg-emerald-600 py-2 text-center text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
            >
              Upgrade / Isi Token
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" />
            <span className="truncate">Keluar ({user?.name || "Owner"})</span>
          </button>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div className="flex-1 pb-24 md:pb-10">
        {/* Sticky Mobile Header — Glassmorphic Clean White */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-sm font-extrabold text-white">
              S
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold leading-none text-slate-900">
                {store?.name || "SADEWO AI"}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                {store?.category || "UMKM"} • Paket {store?.subscription_plan || "free"}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/langganan"
              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 border border-emerald-200/60"
            >
              <Zap className="h-3 w-3" /> {store?.ai_token_balance ?? 0}
            </Link>
            <Link
              href="/pengaturan"
              className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600"
              aria-label="Pengaturan"
            >
              <Settings className="h-4 w-4" />
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-8">{children}</main>
      </div>

      {/* Bottom Tab Navigation khusus HP (5 menu inti) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/90 bg-white/95 px-2 py-1.5 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition ${
                  active ? "bg-slate-900 text-white" : "text-slate-500"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-emerald-400" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <SadewoCopilot />
    </div>
  );
}
