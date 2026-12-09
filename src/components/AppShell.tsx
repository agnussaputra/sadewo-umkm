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
  LogOut,
  Zap,
} from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import SadewoCopilot from "@/components/SadewoCopilot";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan Toko", icon: LayoutDashboard },
  { href: "/studio-iklan", label: "Studio Iklan AI", icon: Sparkles },
  { href: "/stok-prediksi", label: "Stok & Prediksi", icon: Package },
  { href: "/whatsapp", label: "Promo & Bot WA", icon: MessageCircle },
  { href: "/langganan", label: "Paket & Token", icon: CreditCard },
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
    <div className="min-h-screen bg-[#F6F4EF] text-[#1E2723] md:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#1E2723] p-5 text-[#F6F4EF] md:flex">
        <div>
          <Link href="/dashboard" className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A85534] font-black text-white">
              S
            </div>
            <div>
              <p className="text-base font-extrabold leading-none">SADEWO</p>
              <p className="mt-1 text-[11px] text-[#E5EDE9]/70">{store?.name || "Memuat toko..."}</p>
            </div>
          </Link>

          <nav className="mt-8 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#2D4036] text-white"
                      : "text-[#E5EDE9]/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-white/10 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-[#D8A47F]">
                Paket {store?.subscription_plan || "free"}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-white">
                <Zap className="h-3.5 w-3.5 text-[#D8A47F]" />
                {store?.ai_token_balance ?? 0} Token
              </span>
            </div>
            <Link
              href="/langganan"
              className="mt-2.5 block rounded-lg bg-[#A85534] py-1.5 text-center text-xs font-bold text-white hover:bg-[#91472A]"
            >
              Tambah Kuota / Upgrade
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#E5EDE9]/70 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Keluar ({user?.name || "Owner"})
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <div className="flex-1 pb-20 md:pb-8">
        {/* Header Mobile */}
        <header className="flex items-center justify-between bg-[#1E2723] px-4 py-3 text-white md:hidden">
          <div>
            <p className="text-sm font-extrabold">SADEWO</p>
            <p className="text-[11px] text-[#E5EDE9]/70">{store?.name || "Toko UMKM"}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#A85534] px-2.5 py-1 text-xs font-bold">
              {store?.ai_token_balance ?? 0} Token
            </span>
            <button onClick={handleLogout} className="rounded-lg bg-white/10 p-1.5">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-7">{children}</main>
      </div>

      {/* Bottom Nav Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-around border-t border-neutral-200 bg-white py-2 md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 text-[10px] font-semibold ${
                active ? "text-[#A85534]" : "text-neutral-500"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label.split(" ")[0]}
            </Link>
          );
        })}
      </nav>
      <SadewoCopilot />
    </div>
  );
}
