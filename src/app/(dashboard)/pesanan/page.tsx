"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Download,
  Loader2,
  MessageCircle,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Tag,
  Plus,
  Trash2,
  MapPin,
  Store,
  FileText,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface OrderItem {
  name: string;
  qty: number;
  subtotal: number;
}

interface StoreOrder {
  id: string;
  invoiceCode: string;
  totalAmount: number;
  totalProfit: number;
  paymentMethod: string;
  channel: string;
  createdAt: string;
  orderStatus: string;
  fulfillmentType: string;
  deliveryAddress: string;
  orderNotes: string;
  promoCode: string;
  discountAmount: number;
  customerName: string;
  customerWa: string;
  items: OrderItem[];
}

interface Voucher {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  isActive: boolean;
}

const STATUS_TABS = [
  { key: "ALL", label: "Semua" },
  { key: "MENUNGGU", label: "Menunggu" },
  { key: "DIPROSES", label: "Diproses" },
  { key: "DIKIRIM", label: "Siap/Diantar" },
  { key: "SELESAI", label: "Selesai" },
];

const STATUS_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  MENUNGGU: { bg: "bg-amber-50 border-amber-200", text: "text-amber-700", label: "Menunggu" },
  DIPROSES: { bg: "bg-sky-50 border-sky-200", text: "text-sky-700", label: "Diproses" },
  DIKIRIM: { bg: "bg-violet-50 border-violet-200", text: "text-violet-700", label: "Siap / Diantar" },
  SELESAI: { bg: "bg-[#ECFDF3] border-[#BBF7D0]", text: "text-[#00883D]", label: "Selesai" },
  DIBATALKAN: { bg: "bg-rose-50 border-rose-200", text: "text-rose-700", label: "Dibatalkan" },
};

export default function PesananPage() {
  const [activeView, setActiveView] = useState<"orders" | "vouchers">("orders");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [summary, setSummary] = useState({
    totalCount: 0,
    pendingCount: 0,
    processingCount: 0,
    totalRevenue: 0,
    totalProfit: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  // Voucher states
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [vCode, setVCode] = useState("");
  const [vPercent, setVPercent] = useState("10");
  const [vMax, setVMax] = useState("20000");
  const [savingVoucher, setSavingVoucher] = useState(false);

  async function loadOrders(filter = statusFilter) {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?status=${encodeURIComponent(filter)}`);
      const d = await res.json();
      if (d.orders) setOrders(d.orders);
      if (d.summary) setSummary(d.summary);
    } finally {
      setLoading(false);
    }
  }

  async function loadVouchers() {
    const res = await fetch("/api/vouchers");
    const d = await res.json();
    if (d.vouchers) setVouchers(d.vouchers);
  }

  useEffect(() => {
    loadOrders(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  useEffect(() => {
    loadVouchers();
  }, []);

  async function updateOrderStatus(orderId: string, newStatus: string) {
    setBusyId(orderId);
    setNotice("");
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, orderStatus: newStatus }),
      });
      const d = await res.json();
      if (res.ok) {
        setNotice(d.message || `Status diubah ke ${newStatus}`);
        await loadOrders(statusFilter);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateVoucher(e: React.FormEvent) {
    e.preventDefault();
    setSavingVoucher(true);
    setNotice("");
    try {
      const res = await fetch("/api/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: vCode,
          discountPercent: Number(vPercent),
          maxDiscount: Number(vMax),
        }),
      });
      const d = await res.json();
      if (res.ok) {
        setVCode("");
        setNotice(d.message || "Voucher promo aktif!");
        await loadVouchers();
      } else {
        setNotice(d.error || "Gagal menyimpan voucher");
      }
    } finally {
      setSavingVoucher(false);
    }
  }

  async function handleDeleteVoucher(id: string) {
    await fetch(`/api/vouchers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadVouchers();
  }

  function buildWaStatusUrl(order: StoreOrder) {
    const wa = order.customerWa.replace(/[^0-9]/g, "");
    const normalized = wa.startsWith("0") ? `62${wa.slice(1)}` : wa;
    const statusLabel = STATUS_STYLE[order.orderStatus]?.label || order.orderStatus;
    const origin = typeof window !== "undefined" ? window.location.origin : "https://sadewo-umkm.vercel.app";
    const text = `Halo Kak ${order.customerName}! Update pesanan *${order.invoiceCode}* sekarang berstatus: *${statusLabel}*.\n\nCek struk & status live di sini:\n${origin}/lacak/${order.invoiceCode}`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 pb-8 animate-fade-up">
      {/* Living Emerald Super-App Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 sm:p-6 text-white shadow-lg shadow-[#00B14F]/15">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#B8F135]/25 blur-2xl animate-float" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-[#B8F135]">
              <span className="h-2 w-2 rounded-full bg-[#B8F135] animate-pulse" />
              {summary.pendingCount} Menunggu • {summary.processingCount} Diproses
            </span>
            <h1 className="mt-2 text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Pesanan Masuk, Laporan &amp; Voucher
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/85">
              Pantau order dari Etalase Online, ubah status real-time, unduh laporan CSV/Excel, dan buat kode promo toko.
            </p>
          </div>

          <a
            href="/api/orders?format=csv"
            className="shimmer-btn inline-flex items-center justify-center gap-2 rounded-full bg-[#B8F135] px-4 py-2.5 text-xs font-extrabold text-[#052E16] shadow-md active:scale-95 transition shrink-0"
          >
            <Download className="h-4 w-4" />
            Unduh Laporan Excel (CSV)
          </a>
        </div>

        {/* 2 Primary View Switchers */}
        <div className="relative z-10 mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveView("orders")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              activeView === "orders"
                ? "bg-white text-[#00883D] shadow-xs"
                : "bg-white/18 text-white hover:bg-white/25"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Pesanan &amp; Rekap ({summary.totalCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveView("vouchers")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              activeView === "vouchers"
                ? "bg-white text-[#00883D] shadow-xs"
                : "bg-white/18 text-white hover:bg-white/25"
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            Voucher Promo ({vouchers.length})
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-[#ECFDF3] border border-[#BBF7D0] px-4 py-3 text-xs font-bold text-[#00883D]">
          {notice}
        </div>
      )}

      {activeView === "orders" ? (
        <>
          {/* Compact Financial Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-3.5">
              <p className="text-[11px] font-medium text-[#6B7280]">Total Omzet</p>
              <p className="mt-1 text-base font-extrabold text-[#111827] tabular-nums">
                {formatRupiah(summary.totalRevenue)}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-3.5">
              <p className="text-[11px] font-medium text-[#6B7280]">Estimasi Laba</p>
              <p className="mt-1 text-base font-extrabold text-[#00883D] tabular-nums">
                {formatRupiah(summary.totalProfit)}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-3.5">
              <p className="text-[11px] font-medium text-[#6B7280]">Perlu Diproses</p>
              <p className="mt-1 text-base font-extrabold text-amber-600 tabular-nums">
                {summary.pendingCount} order
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-3.5">
              <p className="text-[11px] font-medium text-[#6B7280]">Total Transaksi</p>
              <p className="mt-1 text-base font-extrabold text-[#111827] tabular-nums">
                {summary.totalCount} nota
              </p>
            </div>
          </div>

          {/* Filter Pills + Refresh */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {STATUS_TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setStatusFilter(t.key)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    statusFilter === t.key
                      ? "bg-[#00B14F] text-white shadow-xs"
                      : "bg-white border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => loadOrders(statusFilter)}
              className="shrink-0 rounded-xl bg-white border border-[#E5E7EB] p-2 text-[#6B7280] hover:text-[#111827] cursor-pointer"
              aria-label="Muat ulang"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Orders List */}
          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-36 rounded-2xl bg-white" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-8 text-center text-xs text-[#6B7280]">
              Belum ada pesanan untuk filter ini. Bagikan link Etalase toko kamu agar pembeli bisa langsung order!
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const st = STATUS_STYLE[order.orderStatus] || STATUS_STYLE.SELESAI;
                const isBusy = busyId === order.id;
                return (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-extrabold text-[#111827]">{order.invoiceCode}</span>
                          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${st.bg} ${st.text}`}>
                            {st.label}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F6F8] px-2 py-0.5 text-[10px] font-semibold text-[#4B5563]">
                            {order.fulfillmentType === "delivery" ? (
                              <>
                                <Truck className="h-3 w-3 text-[#00B14F]" /> Antar
                              </>
                            ) : (
                              <>
                                <Store className="h-3 w-3 text-[#00B14F]" /> Ambil di Toko
                              </>
                            )}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-bold text-[#111827]">
                          {order.customerName}
                          {order.customerWa ? ` • ${order.customerWa}` : ""}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {new Date(order.createdAt).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          • {order.paymentMethod.toUpperCase()}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-extrabold text-[#111827] tabular-nums">
                          {formatRupiah(order.totalAmount)}
                        </p>
                        {order.discountAmount > 0 && (
                          <p className="text-[10px] font-bold text-[#00883D]">
                            Voucher {order.promoCode} (-{formatRupiah(order.discountAmount)})
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Items + Address + Notes */}
                    <div className="rounded-xl bg-[#F4F6F8] p-3 space-y-1.5 text-xs">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-[#374151]">
                          <span>
                            {it.name} × {it.qty}
                          </span>
                          <span className="font-semibold tabular-nums">{formatRupiah(it.subtotal)}</span>
                        </div>
                      ))}
                      {order.deliveryAddress && (
                        <p className="pt-1.5 border-t border-[#E5E7EB] text-[11px] text-[#374151] flex items-start gap-1.5">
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

                    {/* 1-Tap Status Controls + WA Notify */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {order.orderStatus === "MENUNGGU" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateOrderStatus(order.id, "DIPROSES")}
                            className="inline-flex items-center gap-1 rounded-xl bg-sky-600 hover:bg-sky-700 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-60"
                          >
                            {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Clock className="h-3 w-3" />}
                            Terima &amp; Proses
                          </button>
                        )}
                        {(order.orderStatus === "MENUNGGU" || order.orderStatus === "DIPROSES") && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateOrderStatus(order.id, "DIKIRIM")}
                            className="inline-flex items-center gap-1 rounded-xl bg-violet-600 hover:bg-violet-700 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-60"
                          >
                            <Truck className="h-3 w-3" />
                            {order.fulfillmentType === "delivery" ? "Sedang Diantar" : "Siap Diambil"}
                          </button>
                        )}
                        {order.orderStatus !== "SELESAI" && order.orderStatus !== "DIBATALKAN" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateOrderStatus(order.id, "SELESAI")}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#00B14F] hover:bg-[#009944] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Selesai
                          </button>
                        )}
                        {order.orderStatus === "MENUNGGU" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateOrderStatus(order.id, "DIBATALKAN")}
                            className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 cursor-pointer"
                          >
                            <XCircle className="h-3 w-3" />
                            Batal
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/lacak/${order.invoiceCode}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-xl bg-[#F4F6F8] hover:bg-[#E5E7EB] px-2.5 py-1.5 text-[11px] font-bold text-[#374151]"
                        >
                          <ExternalLink className="h-3 w-3" /> Struk
                        </Link>
                        {order.customerWa && (
                          <a
                            href={buildWaStatusUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl bg-[#ECFDF3] hover:bg-[#DCFCE7] border border-[#BBF7D0] px-2.5 py-1.5 text-[11px] font-bold text-[#00883D]"
                          >
                            <MessageCircle className="h-3 w-3" /> Kabari WA
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* VOUCHER PROMO MANAGER */
        <div className="grid gap-4 md:grid-cols-12">
          <form
            onSubmit={handleCreateVoucher}
            className="md:col-span-5 rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3.5 h-fit"
          >
            <h2 className="text-sm font-extrabold text-[#111827] flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-[#00B14F]" />
              Buat Kode Voucher Toko
            </h2>
            <p className="text-xs text-[#6B7280]">
              Pembeli bisa memasukkan kode ini saat checkout di Etalase Online untuk langsung dapat potongan harga.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#374151] mb-1">Kode Promo</label>
              <input
                type="text"
                required
                value={vCode}
                onChange={(e) => setVCode(e.target.value.toUpperCase())}
                placeholder="Contoh: NGOPI10 / HEMAT20"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] px-3 py-2.5 text-xs font-bold uppercase text-[#111827] focus:bg-white focus:border-[#00B14F] outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">Diskon (%)</label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  required
                  value={vPercent}
                  onChange={(e) => setVPercent(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] px-3 py-2.5 text-xs font-bold text-[#111827] focus:bg-white focus:border-[#00B14F] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">Maks. Potongan (Rp)</label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={vMax}
                  onChange={(e) => setVMax(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] px-3 py-2.5 text-xs font-bold text-[#111827] focus:bg-white focus:border-[#00B14F] outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingVoucher}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00B14F] hover:bg-[#009944] py-2.5 text-xs font-extrabold text-white transition cursor-pointer disabled:opacity-60"
            >
              {savingVoucher ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Aktifkan Voucher
            </button>
          </form>

          <div className="md:col-span-7 rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#111827]">Voucher Aktif di Etalase ({vouchers.length})</h2>
            {vouchers.length === 0 ? (
              <p className="text-xs text-[#6B7280] py-6 text-center">
                Belum ada voucher promo. Buat satu di sebelah kiri, lalu bagikan lewat WhatsApp CRM!
              </p>
            ) : (
              <div className="space-y-2.5">
                {vouchers.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#00B14F]/40 bg-[#ECFDF3]/50 px-3.5 py-3"
                  >
                    <div>
                      <span className="inline-block rounded-lg bg-[#00B14F] px-2.5 py-0.5 text-xs font-extrabold text-white tracking-wide">
                        {v.code}
                      </span>
                      <p className="mt-1 text-xs font-semibold text-[#111827]">
                        Diskon {v.discountPercent}% • Maks. {formatRupiah(v.maxDiscount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteVoucher(v.id)}
                      className="rounded-lg bg-white border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Hapus voucher"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
