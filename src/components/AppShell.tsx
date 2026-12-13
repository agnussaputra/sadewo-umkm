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
  ShieldCheck,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import SadewoCopilot from "@/components/SadewoCopilot";
import PwaInstallBanner from "@/components/PwaInstallBanner";
import SadewoLogo from "@/components/SadewoLogo";

const DESKTOP_NAV = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/stok-prediksi", label: "Scan Nota & Stok", icon: ScanLine },
  { href: "/studio-iklan", label: "Studio Poster", icon: ImageIcon },
  { href: "/whatsapp", label: "WhatsApp CRM", icon: MessageCircle },
  { href: "/ai-center", label: "Asisten Bisnis", icon: Bot },
  { href: "/langganan", label: "Langganan & Kuota", icon: CreditCard },
  { href: "/pengaturan", label: "Pengaturan Toko", icon: Settings },
];

const MOBILE_NAV = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/stok-prediksi", label: "Stok", icon: ScanLine },
  { href: "/studio-iklan", label: "Poster", icon: ImageIcon },
  { href: "/whatsapp", label: "WhatsApp", icon: MessageCircle },
  { href: "/langganan", label: "Paket", icon: CreditCard },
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
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F4F6F8] text-[#111827] md:flex">
      {/* Desktop Sidebar — Architectural Clean White */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[#E5E7EB] bg-white px-4 py-5 md:flex">
        <div>
          <Link href="/dashboard" className="block px-1.5 py-1">
            <SadewoLogo size="md" subtitle={store?.name || "Memuat toko..."} />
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
                      ? "bg-[#F1F5F9] font-semibold text-[#111827]"
                      : "font-medium text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#111827]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-[#00B14F]" : "text-[#6B7280]"}`}
                    strokeWidth={active ? 2 : 1.75}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {user?.isOwnerAdmin && (
              <Link
                href="/admin"
                className={`mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] border transition ${
                  pathname === "/admin"
                    ? "bg-[#00B14F] border-[#00B14F] font-bold text-white"
                    : "bg-[#FEF9E7] border-[#FEF08A]/60 font-semibold text-[#111827] hover:bg-[#FDF2CE]"
                }`}
              >
                <ShieldCheck
                  className={`h-4 w-4 ${pathname === "/admin" ? "text-[#FEF08A]" : "text-[#00B14F]"}`}
                  strokeWidth={2}
                />
                <span>Panel Founder</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#E5E7EB] pt-4">
          <div className="rounded-xl bg-[#F8FAFC] hairline px-3.5 py-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#6B7280] capitalize">
                Paket {store?.subscription_plan || "free"}
              </span>
              <span className="font-bold text-[#111827] tabular-nums">
                {store?.ai_token_balance ?? 0} kuota
              </span>
            </div>
            <Link
              href="/langganan"
              className="mt-2.5 block rounded-lg bg-[#00B14F] py-2 text-center text-xs font-semibold text-white hover:bg-[#009944] transition"
            >
              Upgrade &amp; Top-Up
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#111827] transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
            <span className="truncate">Keluar ({user?.name || "Pemilik"})</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 w-full max-w-full overflow-x-clip pb-24 md:pb-12">
        {/* Minimalist Sticky Mobile Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-[#F4F6F8]/92 px-4 backdrop-blur-md md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <SadewoLogo size="sm" showWordmark={false} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-none text-[#111827]">
                {store?.name || "SADEWO"}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#6B7280] leading-none capitalize">
                {store?.category || "UMKM"} • {store?.ai_token_balance ?? 0} kuota
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            {user?.isOwnerAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 rounded-lg bg-[#00B14F] px-2.5 py-1.5 text-[11px] font-bold text-[#FEF08A]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Owner
              </Link>
            )}
            {store?.slug && (
              <Link
                href={`/toko/${store.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg bg-white hairline px-2.5 py-1.5 text-[11px] font-semibold text-[#111827]"
              >
                <Store className="h-3.5 w-3.5 text-[#00B14F]" />
                Etalase
              </Link>
            )}
            <Link
              href="/pengaturan"
              className="rounded-lg bg-white hairline p-1.5 text-[#6B7280]"
              aria-label="Pengaturan Toko"
            >
              <Settings className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-white hairline p-1.5 text-[#6B7280] cursor-pointer"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl px-3.5 py-4 sm:px-8 sm:py-8 overflow-x-clip">{children}</main>
      </div>

      {/* Native-Feel 5-Item Mobile Bottom Navigation with Safe-Area & Active Pill */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#E5E7EB] bg-white/96 px-1.5 pt-1.5 pb-safe shadow-[0_-4px_20px_rgba(20,20,19,0.04)] backdrop-blur-md md:hidden">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                active
                  ? "bg-[#ECFDF3] text-[#00B14F]"
                  : "text-[#7A7770] hover:text-[#111827]"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.25 : 1.75} />
              <span className="leading-tight">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <PwaInstallBanner />
      <SadewoCopilot />
    </div>
  );
}
