"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageCircle, Share2, Store, Receipt, ShieldCheck } from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";
import SadewoLogo from "@/components/SadewoLogo";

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
  const [copiedLink, setCopiedLink] = useState(false);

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
      <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2]">
        <Loader2 className="h-7 w-7 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F6F2] p-6 text-center">
        <Receipt className="h-12 w-12 text-[#8A867E]" />
        <h1 className="font-editorial mt-3 text-2xl text-[#141413]">Struk Pesanan Tidak Ditemukan</h1>
        <p className="mt-1 text-xs text-[#6B6860]">Periksa kembali kode struk dari toko penjual.</p>
        <Link href="/" className="mt-5 rounded-xl bg-[#1B4332] px-5 py-2.5 text-xs font-bold text-white">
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
    <div className="min-h-screen bg-[#F7F6F2] px-4 py-6 sm:py-10 text-[#141413]">
      <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-white hairline p-6 shadow-xs">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F5EE] text-[#1B4332]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#1B4332]">
            Struk Digital Resmi • Real-Time
          </p>
          <h1 className="font-editorial mt-1 text-3xl text-[#141413] tracking-tight">{order.invoiceCode}</h1>
          <p className="mt-1 text-xs text-[#6B6860]">
            {order.store.name} • Pembeli: <strong className="text-[#141413]">{order.customerName}</strong>
          </p>
        </div>

        {/* Status Live */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#F7F6F2] p-2.5 text-center text-[11px] font-semibold">
          <div className="rounded-xl bg-[#1B4332] py-2 text-white">1. Diterima</div>
          <div className="rounded-xl bg-[#E9F5EE] py-2 text-[#1B4332]">2. Diproses</div>
          <div className="rounded-xl bg-white py-2 text-[#8A867E] hairline">3. Selesai</div>
        </div>

        {/* Rincian Item */}
        <div className="space-y-2.5 border-y border-dashed border-[#D6D3CB] py-4 text-xs">
          {order.items.map((it, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2">
              <span className="text-[#141413]">
                {it.name} <span className="text-[#8A867E] tabular-nums">×{it.qty}</span>
              </span>
              <span className="font-bold tabular-nums">{formatRupiah(it.subtotal)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-[#ECE9E2] pt-3 text-sm font-extrabold">
            <span>Total ({order.paymentMethod.toUpperCase()})</span>
            <span className="text-[#1B4332] tabular-nums">{formatRupiah(order.totalAmount)}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] py-3.5 text-xs font-bold text-white shadow-xs transition"
            >
              <MessageCircle className="h-4 w-4 text-[#E9C46A]" /> Konfirmasi ke WhatsApp Toko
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
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 1800);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF9F6] hairline py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#F2F0EA] transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" /> {copiedLink ? "Tersalin" : "Bagikan Struk"}
            </button>
            <Link
              href={`/toko/${order.store.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#141413] py-2.5 text-xs font-semibold text-white hover:bg-[#2A2A28] transition"
            >
              <Store className="h-3.5 w-3.5" /> Belanja Lagi
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#ECE9E2] pt-4">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#6B6860]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" />
            <span>Tercatat otomatis oleh</span>
          </div>
          <SadewoLogo size="sm" />
        </div>
      </div>
    </div>
  );
}
