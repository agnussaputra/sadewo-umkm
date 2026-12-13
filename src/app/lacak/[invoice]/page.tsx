"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Share2,
  Store,
  Receipt,
  ShieldCheck,
  Truck,
  MapPin,
  FileText,
  Tag,
  XCircle,
} from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";
import SadewoLogo from "@/components/SadewoLogo";

interface OrderDetail {
  invoiceCode: string;
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
  orderStatus: string;
  fulfillmentType: string;
  deliveryAddress: string;
  orderNotes: string;
  promoCode: string;
  discountAmount: number;
  customerName: string;
  store: { name: string; slug: string; whatsapp: string | null; city: string | null };
  items: { name: string; qty: number; unitPrice: number; subtotal: number }[];
}

const STEPS = [
  { key: "MENUNGGU", label: "Menunggu" },
  { key: "DIPROSES", label: "Diproses" },
  { key: "DIKIRIM", label: "Siap/Antar" },
  { key: "SELESAI", label: "Selesai" },
];

export default function LacakPesananPage() {
  const params = useParams<{ invoice: string }>();
  const invoice = params?.invoice || "";
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!invoice) return;
    const load = () => {
      fetch(`/api/public-order/${invoice}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.order) setOrder(d.order);
        })
        .finally(() => setLoading(false));
    };
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [invoice]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
        <Loader2 className="h-7 w-7 animate-spin text-[#00B14F]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F8] p-6 text-center">
        <Receipt className="h-12 w-12 text-[#6B7280]" />
        <h1 className="font-editorial mt-3 text-2xl text-[#111827]">Struk Pesanan Tidak Ditemukan</h1>
        <p className="mt-1 text-xs text-[#6B7280]">Periksa kembali kode struk dari toko penjual.</p>
        <Link href="/" className="mt-5 rounded-xl bg-[#00B14F] px-5 py-2.5 text-xs font-bold text-white">
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const isCancelled = order.orderStatus === "DIBATALKAN";
  const activeStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order.orderStatus)
  );

  const waSummary = `Halo ${order.store.name}! Saya ${order.customerName} sudah memesan dengan kode struk ${order.invoiceCode} total ${formatRupiah(order.totalAmount)} (${order.paymentMethod.toUpperCase()}). Mohon diproses ya!`;
  const waHref = order.store.whatsapp
    ? `https://wa.me/${normalizeWaNumber(order.store.whatsapp)}?text=${encodeURIComponent(waSummary)}`
    : null;

  return (
    <div className="min-h-screen bg-[#F4F6F8] px-4 py-6 sm:py-10 text-[#111827]">
      <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-white hairline p-6 shadow-xs animate-fade-up">
        <div className="text-center">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isCancelled ? "bg-rose-50 text-rose-600" : "bg-[#ECFDF3] text-[#00B14F]"
            }`}
          >
            {isCancelled ? <XCircle className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
          </div>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#00B14F]">
            Struk Digital Resmi • Status Live
          </p>
          <h1 className="font-editorial mt-1 text-3xl text-[#111827] tracking-tight">{order.invoiceCode}</h1>
          <p className="mt-1 text-xs text-[#6B7280]">
            {order.store.name} • Pembeli: <strong className="text-[#111827]">{order.customerName}</strong>
          </p>
        </div>

        {/* Real-Time 4-Step Order Progress Tracker */}
        {isCancelled ? (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-center text-xs font-bold text-rose-700">
            Pesanan ini telah dibatalkan oleh toko.
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-[#F4F6F8] p-2 text-center text-[10px] font-bold">
            {STEPS.map((st, idx) => {
              const done = idx <= activeStepIdx;
              const current = idx === activeStepIdx;
              return (
                <div
                  key={st.key}
                  className={`rounded-xl py-2 px-1 transition ${
                    current
                      ? "bg-[#00B14F] text-white shadow-xs"
                      : done
                      ? "bg-[#ECFDF3] text-[#00883D]"
                      : "bg-white text-[#9CA3AF] hairline"
                  }`}
                >
                  {idx + 1}. {st.label}
                </div>
              );
            })}
          </div>
        )}

        {/* Fulfillment & Notes Info */}
        <div className="rounded-2xl bg-[#F4F6F8] p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[#111827]">
            {order.fulfillmentType === "delivery" ? (
              <>
                <Truck className="h-3.5 w-3.5 text-[#00B14F]" /> Diantar ke Alamat Pembeli
              </>
            ) : (
              <>
                <Store className="h-3.5 w-3.5 text-[#00B14F]" /> Ambil Langsung di Toko (Pickup)
              </>
            )}
          </div>
          {order.deliveryAddress && (
            <p className="text-[11px] text-[#4B5563] flex items-start gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
              <span>{order.deliveryAddress}</span>
            </p>
          )}
          {order.orderNotes && (
            <p className="text-[11px] text-[#4B5563] flex items-start gap-1.5">
              <FileText className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>Catatan: {order.orderNotes}</span>
            </p>
          )}
        </div>

        {/* Rincian Item */}
        <div className="space-y-2.5 border-y border-dashed border-[#D1D5DB] py-4 text-xs">
          {order.items.map((it, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2">
              <span className="text-[#111827]">
                {it.name} <span className="text-[#6B7280] tabular-nums">×{it.qty}</span>
              </span>
              <span className="font-bold tabular-nums">{formatRupiah(it.subtotal)}</span>
            </div>
          ))}
          {order.discountAmount > 0 && (
            <div className="flex items-center justify-between text-[#00883D] font-bold">
              <span className="inline-flex items-center gap-1">
                <Tag className="h-3 w-3" /> Voucher {order.promoCode}
              </span>
              <span className="tabular-nums">-{formatRupiah(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-sm font-extrabold">
            <span>Total ({order.paymentMethod.toUpperCase()})</span>
            <span className="text-[#00B14F] tabular-nums">{formatRupiah(order.totalAmount)}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="shimmer-btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00B14F] hover:bg-[#009944] py-3.5 text-xs font-bold text-white shadow-xs transition"
            >
              <MessageCircle className="h-4 w-4 text-[#FEF08A]" /> Konfirmasi ke WhatsApp Toko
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
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F8FAFC] hairline py-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F1F5F9] transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" /> {copiedLink ? "Tersalin" : "Bagikan Struk"}
            </button>
            <Link
              href={`/toko/${order.store.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111827] py-2.5 text-xs font-semibold text-white hover:bg-[#1F2937] transition"
            >
              <Store className="h-3.5 w-3.5" /> Belanja Lagi
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#6B7280]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#00B14F]" />
            <span>Tercatat otomatis oleh</span>
          </div>
          <SadewoLogo size="sm" />
        </div>
      </div>
    </div>
  );
}
