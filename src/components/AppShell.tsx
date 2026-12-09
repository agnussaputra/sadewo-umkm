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
  Store,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import SadewoCopilot from "@/components/SadewoCopilot";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", fullLabel: "Ringkasan Toko", icon: LayoutDashboard },
  { href: "/studio-iklan", label: "Iklan AI", fullLabel: "Studio Iklan AI", icon: Sparkles },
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
    <div className="min-h-screen bg-[#F6F4EF] text-[#1B2420] md:flex">
      {/* Sidebar Desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-[#1B2420] p-5 text-[#F6F4EF] md:flex">
        <div>
          <Link href="/dashboard" className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B05532] text-base font-black text-white shadow-sm">
              S
            </div>
            <div className="min-w-0">
              <p className="text-base font-extrabold leading-none tracking-tight">SADEWO</p>
              <p className="mt-1 truncate text-[11px] text-[#E4EDE8]/75">
                {store?.name || "Memuat toko..."}
              </p>
            </div>
          </Link>

          <nav className="mt-7 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#2B3F35] text-white shadow-xs"
                      : "text-[#E4EDE8]/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-[#D9A577]" : ""}`} />
                  {item.fullLabel}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[#D9A577]">
                Paket {store?.subscription_plan || "free"}
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-white">
                <Zap className="h-3.5 w-3.5 text-[#D9A577]" />
                {store?.ai_token_balance ?? 0} Token
              </span>
            </div>
            <Link
              href="/langganan"
              className="mt-3 block rounded-xl bg-[#B05532] py-2 text-center text-xs font-extrabold text-white hover:bg-[#994728]"
            >
              Tambah Kuota / Upgrade
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#E4EDE8]/70 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span className="truncate">Keluar ({user?.name || "Owner"})</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pb-24 md:pb-10">
        {/* Sticky Mobile Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#1B2420] px-4 py-3 text-white shadow-sm md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B05532] text-sm font-black">
              S
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold leading-none">{store?.name || "SADEWO"}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#D9A577]">
                <Store className="h-2.5 w-2.5" /> {store?.category || "UMKM"} • {store?.subscription_plan || "free"}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/langganan"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-extrabold text-[#D9A577]"
            >
              <Zap className="h-3 w-3" /> {store?.ai_token_balance ?? 0}
            </Link>
            <Link href="/pengaturan" className="rounded-lg bg-white/10 p-1.5 text-white/90">
              <Settings className="h-4 w-4" />
            </Link>
            <button onClick={handleLogout} className="rounded-lg bg-white/10 p-1.5 text-white/90" aria-label="Keluar">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-5 sm:px-7 sm:py-7">{children}</main>
      </div>

      {/* Bottom Tab Navigation khusus HP (5 menu utama) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#1B2420]/10 bg-white/95 px-2 py-1.5 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition ${
                  active ? "bg-[#E4EDE8] text-[#1B2420]" : "text-neutral-500"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[#B05532]" : ""}`} />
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
