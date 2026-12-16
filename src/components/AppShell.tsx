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
  ShoppingBag,
  User,
  ClipboardList,
  Calculator,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import SadewoCopilot from "@/components/SadewoCopilot";
import PwaInstallBanner from "@/components/PwaInstallBanner";
import SadewoLogo from "@/components/SadewoLogo";

const DESKTOP_NAV = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/kasir", label: "Mode Kasir POS", icon: Calculator },
  { href: "/pesanan", label: "Pesanan & Laporan", icon: ClipboardList },
  { href: "/stok-prediksi", label: "Scan Nota & Stok", icon: ScanLine },
  { href: "/studio-iklan", label: "Studio Poster", icon: ImageIcon },
  { href: "/whatsapp", label: "WhatsApp CRM", icon: MessageCircle },
  { href: "/ai-center", label: "Asisten Bisnis", icon: Bot },
  { href: "/langganan", label: "Langganan & Kuota", icon: CreditCard },
  { href: "/pengaturan", label: "Pengaturan Toko", icon: Settings },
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
                      ? "bg-[#ECFDF3] font-bold text-[#00883D]"
                      : "font-medium text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#111827]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-[#00B14F]" : "text-[#6B7280]"}`}
                    strokeWidth={active ? 2.25 : 1.75}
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
      <div className="flex-1 min-w-0 w-full max-w-full overflow-x-clip pb-28 md:pb-12">
        {/* Minimalist Sticky Mobile Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white/95 px-4 backdrop-blur-md md:hidden">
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
            <Link
              href="/kasir"
              className="inline-flex items-center gap-1 rounded-lg bg-[#00B14F] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs"
            >
              <Calculator className="h-3.5 w-3.5" />
              Kasir
            </Link>
            {store?.slug && (
              <Link
                href={`/toko/${store.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg bg-white hairline px-2 py-1.5 text-[11px] font-semibold text-[#111827]"
              >
                <Store className="h-3.5 w-3.5 text-[#00B14F]" />
                <span className="hidden xs:inline">Etalase</span>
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

      {/* Gojek-Style 5-Item Mobile Bottom Navigation with Elevated Center Scan Button */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-end justify-around border-t border-[#E5E7EB] bg-white/98 px-2 pt-1.5 pb-safe shadow-[0_-6px_24px_rgba(17,24,39,0.06)] backdrop-blur-md md:hidden">
        <Link
          href="/dashboard"
          className={`flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition active:scale-90 ${
            pathname === "/dashboard" ? "text-[#00B14F]" : "text-[#6B7280]"
          }`}
        >
          <Home className="h-5 w-5" strokeWidth={pathname === "/dashboard" ? 2.4 : 1.8} />
          <span>Home</span>
        </Link>

        <Link
          href="/pesanan"
          className={`flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition active:scale-90 ${
            pathname === "/pesanan" ? "text-[#00B14F]" : "text-[#6B7280]"
          }`}
        >
          <ClipboardList className="h-5 w-5" strokeWidth={pathname === "/pesanan" ? 2.4 : 1.8} />
          <span>Pesanan</span>
        </Link>

        {/* Elevated Center Gojek-Style Action Button */}
        <Link
          href="/stok-prediksi"
          className="relative -mt-6 flex flex-col items-center justify-center active:scale-90 transition-transform"
        >
          <span className="pointer-events-none absolute top-0 h-14 w-14 rounded-full bg-[#00B14F]/30 animate-pulse-ring" />
          <div className="relative flex h-14 w-14 flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#00D26A] via-[#00B14F] to-[#008E3F] text-white shadow-lg shadow-[#00B14F]/35 ring-4 ring-white">
            <ScanLine className="h-5 w-5" strokeWidth={2.4} />
            <span className="mt-0.5 text-[9px] font-extrabold leading-none tracking-tight">Scan</span>
          </div>
        </Link>

        <Link
          href="/whatsapp"
          className={`relative flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition active:scale-90 ${
            pathname === "/whatsapp" ? "text-[#00B14F]" : "text-[#6B7280]"
          }`}
        >
          <span className="relative">
            <MessageCircle className="h-5 w-5" strokeWidth={pathname === "/whatsapp" ? 2.4 : 1.8} />
            <span className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </span>
          <span>Chat WA</span>
        </Link>

        <Link
          href="/langganan"
          className={`flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold transition active:scale-90 ${
            pathname === "/langganan" ? "text-[#00B14F]" : "text-[#6B7280]"
          }`}
        >
          {pathname === "/langganan" ? (
            <User className="h-5 w-5" strokeWidth={2.4} />
          ) : (
            <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
          )}
          <span>Paket</span>
        </Link>
      </nav>

      <PwaInstallBanner />
      <SadewoCopilot />
    </div>
  );
}
