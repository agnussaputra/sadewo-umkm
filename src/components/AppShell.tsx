"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  ScanLine,
  Image as ImageIcon,
  MessageCircle,
  Settings,
  LogOut,
  Bot,
  CreditCard,
  Store,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import SadewoCopilot from "@/components/SadewoCopilot";
import PwaInstallBanner from "@/components/PwaInstallBanner";

const DESKTOP_NAV = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/stok-prediksi", label: "Scan Nota & Stok", icon: ScanLine },
  { href: "/studio-iklan", label: "Studio Poster", icon: ImageIcon },
  { href: "/whatsapp", label: "Promo WhatsApp", icon: MessageCircle },
  { href: "/ai-center", label: "Asisten Bisnis", icon: Bot },
  { href: "/langganan", label: "Paket & Kuota", icon: CreditCard },
  { href: "/pengaturan", label: "Pengaturan Toko", icon: Settings },
];

const MOBILE_NAV = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/stok-prediksi", label: "Scan Nota", icon: ScanLine },
  { href: "/studio-iklan", label: "Poster", icon: ImageIcon },
  { href: "/pengaturan", label: "Toko", icon: Settings },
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
    <div className="min-h-screen bg-[#F7F6F2] text-[#141413] md:flex">
      {/* Desktop Sidebar — Architectural Clean White */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[#E6E3DC] bg-white px-4 py-5 md:flex">
        <div>
          <Link href="/dashboard" className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141413] text-xs font-extrabold text-white">
              S
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-[#141413] leading-none">SADEWO</p>
              <p className="mt-1 truncate text-[11px] text-[#6B6860] leading-none">
                {store?.name || "Memuat toko..."}
              </p>
            </div>
          </Link>

          <nav className="mt-7 space-y-0.5">
            {DESKTOP_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${
                    active
                      ? "bg-[#F2F0EA] font-semibold text-[#141413]"
                      : "font-medium text-[#6B6860] hover:bg-[#FAF9F6] hover:text-[#141413]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-[#1B4332]" : "text-[#8A867E]"}`}
                    strokeWidth={active ? 2 : 1.75}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#ECE9E2] pt-4">
          <div className="rounded-xl bg-[#FAF9F6] hairline px-3.5 py-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#6B6860] capitalize">
                Paket {store?.subscription_plan || "free"}
              </span>
              <span className="font-bold text-[#141413] tabular-nums">
                {store?.ai_token_balance ?? 0} kuota
              </span>
            </div>
            <Link
              href="/langganan"
              className="mt-2.5 block rounded-lg bg-[#141413] py-2 text-center text-xs font-semibold text-white hover:bg-[#2A2A28] transition"
            >
              Kelola Kuota
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#6B6860] hover:bg-[#FAF9F6] hover:text-[#141413] transition"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
            <span className="truncate">Keluar ({user?.name || "Pemilik"})</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 pb-24 md:pb-12">
        {/* Minimalist Sticky Mobile Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E6E3DC] bg-[#F7F6F2]/92 px-4 backdrop-blur-md md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#141413] text-xs font-extrabold text-white">
              S
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-none text-[#141413]">
                {store?.name || "SADEWO"}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#6B6860] leading-none">
                {store?.category || "UMKM"}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            {store?.slug && (
              <Link
                href={`/toko/${store.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg bg-white hairline px-2.5 py-1.5 text-[11px] font-semibold text-[#141413]"
              >
                <Store className="h-3.5 w-3.5 text-[#1B4332]" />
                Etalase
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-white hairline p-1.5 text-[#6B6860]"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-5 sm:px-8 sm:py-8">{children}</main>
      </div>

      {/* Minimalist 4-Item Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E6E3DC] bg-white/95 backdrop-blur-md md:hidden">
        <div className="grid h-16 grid-cols-4 px-2">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] transition ${
                  active ? "font-semibold text-[#141413]" : "font-medium text-[#8A867E]"
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2 : 1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <PwaInstallBanner />
      <SadewoCopilot />
    </div>
  );
}
