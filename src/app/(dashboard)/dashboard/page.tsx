"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingUp, Wallet, ShoppingBag, AlertTriangle, Sparkles, ArrowRight, Bot } from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface DashboardData {
  store: { name: string; subscription_plan: string; ai_token_balance: number };
  kpi: {
    revenue30d: number;
    profit30d: number;
    txCount30d: number;
    revenueToday: number;
    customerCount: number;
  };
  channels: { channel: string; totalRevenue: number; txCount: number }[];
  topProducts: { name: string; qty: number; sales: number }[];
  stockAlerts: {
    product_id: string;
    product_name: string;
    stock_qty: number;
    unit: string;
    forecast_next_7d: number;
    recommended_restock_qty: number;
    stock_status: string;
  }[];
}

interface AiTip {
  title: string;
  detail: string;
  actionLabel: string;
  actionHref: string;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [tips, setTips] = useState<AiTip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard").then((r) => r.json()),
      fetch("/api/ai-copilot").then((r) => r.json()),
    ])
      .then(([dashData, tipData]) => {
        setData(dashData);
        setTips(tipData.tips || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-sm text-neutral-500">Memuat ringkasan toko & analisis AI...</div>;
  }

  const criticalCount =
    data?.stockAlerts?.filter((s) => s.stock_status === "KRITIS" || s.stock_status === "SEGERA_RESTOK").length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#A85534]">Modul 01 • Halaman Utama Pemilik Toko</p>
          <h1 className="mt-1 text-2xl font-extrabold">{data?.store?.name || "Toko UMKM"}</h1>
          <p className="text-sm text-[#1E2723]/70">Pantau uang masuk, barang paling laris, dan 3 saran tindakan otomatis dari AI.</p>
        </div>
        <Link
          href="/studio-iklan"
          className="inline-flex items-center gap-2 rounded-xl bg-[#1E2723] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2D4036]"
        >
          <Sparkles className="h-4 w-4 text-[#D8A47F]" />
          Buat Jadwal Iklan 7 Hari
        </Link>
      </div>

      {/* PANEL UTAMA AI-FIRST: 3 Rekomendasi Harian Otomatis */}
      {tips.length > 0 && (
        <div className="rounded-3xl bg-[#1E2723] p-6 text-[#F6F4EF]">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-[#D8A47F]" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#D8A47F]">
              3 Saran Pintar SADEWO AI Hari Ini (Tinggal Kerjakan)
            </h2>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {tips.map((tip, i) => (
              <div key={i} className="flex flex-col justify-between rounded-2xl bg-white/10 p-4">
                <div>
                  <p className="text-sm font-bold text-white">{tip.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#E5EDE9]/85">{tip.detail}</p>
                </div>
                <Link
                  href={tip.actionHref || "/dashboard"}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#D8A47F] hover:underline"
                >
                  {tip.actionLabel || "Kerjakan Sekarang"} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#1E2723]/5 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
            <span>Uang Masuk (30 Hari)</span>
            <Wallet className="h-4 w-4 text-[#2D4036]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{formatRupiah(data?.kpi?.revenue30d || 0)}</p>
          <p className="mt-1 text-xs text-neutral-500">Hari ini: {formatRupiah(data?.kpi?.revenueToday || 0)}</p>
        </div>

        <div className="rounded-2xl bg-[#E5EDE9] p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2D4036]">
            <span>Estimasi Untung Bersih</span>
            <TrendingUp className="h-4 w-4 text-[#2D4036]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E2723]">{formatRupiah(data?.kpi?.profit30d || 0)}</p>
          <p className="mt-1 text-xs text-[#2D4036]">Dihitung otomatis dari harga jual - modal</p>
        </div>

        <div className="rounded-2xl border border-[#1E2723]/5 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
            <span>Transaksi & Pembeli</span>
            <ShoppingBag className="h-4 w-4 text-[#A85534]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{data?.kpi?.txCount30d || 0} Nota</p>
          <p className="mt-1 text-xs text-neutral-500">{data?.kpi?.customerCount || 0} kontak pembeli tersimpan</p>
        </div>

        <div className="rounded-2xl bg-[#ECE8DF] p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A85534]">
            <span>Peringatan Stok</span>
            <AlertTriangle className="h-4 w-4 text-[#A85534]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{criticalCount} Barang</p>
          <p className="mt-1 text-xs text-[#1E2723]/70">Perlu segera restok minggu ini</p>
        </div>
      </div>

      {/* Grid Utama */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#1E2723]/10 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">Stok yang Harus Diperhatikan</h2>
            <Link href="/stok-prediksi" className="inline-flex items-center gap-1 text-xs font-bold text-[#A85534]">
              Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data?.stockAlerts?.length ? (
              data.stockAlerts.map((item) => (
                <div key={item.product_id} className="flex items-center justify-between rounded-xl bg-[#F6F4EF] px-4 py-3">
                  <div>
                    <p className="text-sm font-bold">{item.product_name}</p>
                    <p className="text-xs text-neutral-600">
                      Sisa: <strong>{item.stock_qty} {item.unit}</strong> • Perkiraan 7 hari: {item.forecast_next_7d} {item.unit}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      item.stock_status === "KRITIS"
                        ? "bg-red-100 text-red-700"
                        : item.stock_status === "SEGERA_RESTOK"
                        ? "bg-amber-100 text-amber-800"
                        : item.stock_status === "KURANG_LAKU"
                        ? "bg-neutral-200 text-neutral-700"
                        : "bg-[#E5EDE9] text-[#2D4036]"
                    }`}
                  >
                    {item.stock_status === "KRITIS"
                      ? `Beli +${Math.max(item.recommended_restock_qty, 5)}`
                      : item.stock_status.replace("_", " ")}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-neutral-500">Belum ada data produk.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#1E2723]/10 bg-white p-6">
            <h2 className="text-base font-extrabold">Barang Paling Laris (30 Hari)</h2>
            <div className="mt-4 space-y-2.5">
              {data?.topProducts?.length ? (
                data.topProducts.map((p, idx) => (
                  <div key={p.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E5EDE9] text-xs font-bold text-[#2D4036]">
                        {idx + 1}
                      </span>
                      <span className="font-semibold">{p.name}</span>
                    </div>
                    <span className="text-xs font-bold text-neutral-600">
                      {p.qty} terjual • {formatRupiah(p.sales)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-neutral-500">Belum ada transaksi tercatat.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E2723]/10 bg-white p-6">
            <h2 className="text-base font-extrabold">Sumber Omzet (Kasir & Online)</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {data?.channels?.length ? (
                data.channels.map((ch) => (
                  <div key={ch.channel} className="rounded-xl bg-[#F6F4EF] p-3.5">
                    <p className="text-xs font-bold uppercase text-[#A85534]">{ch.channel}</p>
                    <p className="mt-1 text-base font-extrabold">{formatRupiah(ch.totalRevenue)}</p>
                    <p className="text-[11px] text-neutral-500">{ch.txCount} transaksi</p>
                  </div>
                ))
              ) : (
                <p className="col-span-2 text-sm text-neutral-500">Belum ada data saluran.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
