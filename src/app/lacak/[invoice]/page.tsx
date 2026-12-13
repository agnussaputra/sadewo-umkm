"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageCircle, Share2, Store, Receipt } from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";

interface OrderDetail {
  invoiceCode: string;
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
  customerName: string;
  store: { name: string; slug: string; whatsapp: string | null; city: string | null };
  items: { name: string; qty: number; unitPrice: number; subtotal: number }[];
}

export default function LacakPesananPage() {
  const params = useParams<{ invoice: string }>();
  const invoice = params?.invoice || "";
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!invoice) return;
    fetch(`/api/public-order/${invoice}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.order) setOrder(d.order);
      })
      .finally(() => setLoading(false));
  }, [invoice]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center">
        <Receipt className="h-12 w-12 text-slate-400" />
        <h1 className="mt-3 text-xl font-extrabold text-slate-900">Struk Pesanan Tidak Ditemukan</h1>
        <Link href="/" className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white">
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const waSummary = `Halo ${order.store.name}! Saya ${order.customerName} sudah memesan dengan kode struk ${order.invoiceCode} total ${formatRupiah(order.totalAmount)} (${order.paymentMethod.toUpperCase()}). Mohon diproses ya!`;
  const waHref = order.store.whatsapp
    ? `https://wa.me/${normalizeWaNumber(order.store.whatsapp)}?text=${encodeURIComponent(waSummary)}`
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-md space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-3 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Pesanan Tercatat Real-Time
          </p>
          <h1 className="mt-1 text-2xl font-black text-slate-900">{order.invoiceCode}</h1>
          <p className="mt-1 text-xs text-slate-500">
            {order.store.name} • Pembeli: <strong className="text-slate-800">{order.customerName}</strong>
          </p>
        </div>

        {/* Status Live */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center text-[11px] font-bold">
          <div className="rounded-xl bg-emerald-600 py-2 text-white">1. Diterima</div>
          <div className="rounded-xl bg-emerald-100 py-2 text-emerald-800">2. Diproses</div>
          <div className="rounded-xl bg-white py-2 text-slate-400">3. Selesai</div>
        </div>

        {/* Rincian Item */}
        <div className="space-y-2 border-y border-slate-100 py-4 text-xs">
          {order.items.map((it, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <span>
                {it.name} <span className="text-slate-400">x{it.qty}</span>
              </span>
              <span className="font-bold">{formatRupiah(it.subtotal)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-black">
            <span>Total ({order.paymentMethod.toUpperCase()})</span>
            <span className="text-emerald-700">{formatRupiah(order.totalAmount)}</span>
          </div>
        </div>

        <div className="space-y-2">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" /> Konfirmasi ke WhatsApp Toko
            </a>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: `Struk ${order.invoiceCode}`, url: window.location.href }).catch(() => {});
                } else {
                  navigator.clipboard.writeText(window.location.href);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Share2 className="h-3.5 w-3.5" /> Bagikan Struk
            </button>
            <Link
              href={`/toko/${order.store.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white"
            >
              <Store className="h-3.5 w-3.5" /> Belanja Lagi
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
