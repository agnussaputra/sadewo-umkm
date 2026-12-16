"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Banknote,
  QrCode,
  Landmark,
  CheckCircle2,
  Loader2,
  Printer,
  MessageCircle,
  RotateCcw,
  X,
  Tag,
  Sparkles,
  Package,
  ClipboardList,
  Calculator,
} from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";
import { getProductVisual } from "@/lib/umkm-themes";
import { useSadewoStore } from "@/store/useSadewoStore";

interface PosProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  sell_price: string | number;
  cost_price: string | number;
  stock_qty: number;
  unit: string;
  image_url?: string | null;
}

interface PosReceipt {
  invoiceCode: string;
  createdAt: string;
  storeName: string;
  storeCity: string;
  storeWhatsapp: string;
  customerName: string;
  customerWa: string;
  paymentMethod: string;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  cashReceived: number;
  changeAmount: number;
  notes: string;
  items: {
    id: string;
    name: string;
    qty: number;
    unit: string;
    sellPrice: number;
    subtotal: number;
  }[];
}

export default function KasirPosPage() {
  const { store } = useSadewoStore();
  const [products, setProducts] = useState<PosProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<"tunai" | "qris" | "transfer">("tunai");
  const [cashReceivedStr, setCashReceivedStr] = useState("");
  const [discountStr, setDiscountStr] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerWa, setCustomerWa] = useState("");
  const [notes, setNotes] = useState("");

  const [showMobileCart, setShowMobileCart] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [receipt, setReceipt] = useState<PosReceipt | null>(null);

  async function loadProducts() {
    try {
      const res = await fetch("/api/inventory");
      const data = await res.json();
      setProducts(data.products || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function updateQty(productId: string, delta: number, maxStock: number) {
    setErr("");
    setCart((prev) => {
      const next = (prev[productId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: Math.min(next, maxStock) };
    });
  }

  function resetCart() {
    setCart({});
    setCashReceivedStr("");
    setDiscountStr("");
    setCustomerName("");
    setCustomerWa("");
    setNotes("");
    setErr("");
  }

  const categories = ["Semua", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];
  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === "Semua" || p.category === selectedCategory;
    if (!matchCat) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const prod = products.find((p) => p.id === id);
      if (!prod) return null;
      const sellPrice = Number(prod.sell_price);
      return {
        ...prod,
        qty,
        sellPrice,
        subtotal: sellPrice * qty,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const totalQty = cartItems.reduce((s, it) => s + it.qty, 0);
  const subtotalAmount = cartItems.reduce((s, it) => s + it.subtotal, 0);
  const discountAmount = Math.min(Math.max(0, parseInt(discountStr.replace(/[^0-9]/g, ""), 10) || 0), subtotalAmount);
  const totalAmount = Math.max(0, subtotalAmount - discountAmount);
  const cashReceived = parseInt(cashReceivedStr.replace(/[^0-9]/g, ""), 10) || 0;
  const changeAmount = paymentMethod === "tunai" ? cashReceived - totalAmount : 0;
  const isCashShort = paymentMethod === "tunai" && cashReceivedStr.trim() !== "" && cashReceived < totalAmount;

  async function handleCheckout() {
    if (cartItems.length === 0) {
      setErr("Pilih minimal 1 produk dulu.");
      return;
    }
    if (isCashShort) {
      setErr(`Uang tunai kurang ${formatRupiah(totalAmount - cashReceived)}.`);
      return;
    }

    setSubmitting(true);
    setErr("");
    try {
      const res = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems.map((it) => ({ productId: it.id, qty: it.qty })),
          paymentMethod,
          cashReceived: paymentMethod === "tunai" ? (cashReceived > 0 ? cashReceived : totalAmount) : totalAmount,
          discountAmount,
          customerName,
          customerWa,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Gagal memproses transaksi kasir");
      } else if (data.receipt) {
        setReceipt(data.receipt);
        setShowMobileCart(false);
        resetCart();
        loadProducts();
      }
    } catch {
      setErr("Koneksi terputus. Coba lagi sebentar ya.");
    } finally {
      setSubmitting(false);
    }
  }

  function buildWaReceiptUrl(r: PosReceipt): string {
    const lines = [
      `*STRUK PEMBELIAN — ${r.storeName}*`,
      `No: ${r.invoiceCode}`,
      `Tanggal: ${new Date(r.createdAt).toLocaleString("id-ID")}`,
      `------------------------`,
      ...r.items.map((it) => `${it.name} x${it.qty} = ${formatRupiah(it.subtotal)}`),
      `------------------------`,
      ...(r.discountAmount > 0 ? [`Diskon: -${formatRupiah(r.discountAmount)}`] : []),
      `*TOTAL: ${formatRupiah(r.totalAmount)}*`,
      `Bayar (${r.paymentMethod.toUpperCase()}): ${formatRupiah(r.cashReceived)}`,
      ...(r.paymentMethod === "tunai" ? [`Kembalian: ${formatRupiah(r.changeAmount)}`] : []),
      ``,
      `Terima kasih sudah berbelanja di ${r.storeName}!`,
    ];
    const encoded = encodeURIComponent(lines.join("\n"));
    if (r.customerWa) {
      return `https://wa.me/${normalizeWaNumber(r.customerWa)}?text=${encoded}`;
    }
    return `https://wa.me/?text=${encoded}`;
  }

  const renderCartPanel = () => (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-[#111827] flex items-center gap-1.5">
          <ShoppingBag className="h-4 w-4 text-[#00B14F]" />
          Keranjang Kasir ({totalQty})
        </h2>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={resetCart}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Kosongkan
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-[#F8FAFC] p-6 text-center">
          <Calculator className="h-7 w-7 text-[#9CA3AF] mx-auto mb-2" />
          <p className="text-xs font-bold text-[#4B5563]">Belum ada barang dipilih</p>
          <p className="text-[11px] text-[#6B7280] mt-0.5">Tap kartu produk di samping untuk mulai transaksi.</p>
        </div>
      ) : (
        <>
          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
            {cartItems.map((it) => (
              <div
                key={it.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#111827] truncate">{it.name}</p>
                  <p className="text-[11px] text-[#6B7280] tabular-nums">
                    {formatRupiah(it.sellPrice)} × {it.qty} ={" "}
                    <strong className="text-[#111827]">{formatRupiah(it.subtotal)}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQty(it.id, -1, it.stock_qty)}
                    className="h-7 w-7 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#111827] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    {it.qty === 1 ? <Trash2 className="h-3 w-3 text-rose-600" /> : <Minus className="h-3 w-3" />}
                  </button>
                  <span className="w-6 text-center text-xs font-extrabold tabular-nums">{it.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(it.id, 1, it.stock_qty)}
                    disabled={it.qty >= it.stock_qty}
                    className="h-7 w-7 rounded-lg bg-[#00B14F] text-white flex items-center justify-center hover:bg-[#009944] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Metode Pembayaran */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-[#4B5563]">Metode Bayar</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { key: "tunai" as const, label: "Tunai", icon: Banknote },
                { key: "qris" as const, label: "QRIS", icon: QrCode },
                { key: "transfer" as const, label: "Transfer", icon: Landmark },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setPaymentMethod(m.key)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border transition cursor-pointer ${
                      active
                        ? "bg-[#ECFDF3] border-[#00B14F] text-[#00883D]"
                        : "bg-white border-[#E5E7EB] text-[#4B5563] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kalkulator Kembalian Otomatis (Khusus Tunai) */}
          {paymentMethod === "tunai" && (
            <div className="rounded-2xl bg-[#ECFDF3]/70 border border-[#BBF7D0] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-extrabold text-[#00883D]">Uang Diterima (Tunai)</label>
                <button
                  type="button"
                  onClick={() => setCashReceivedStr(String(totalAmount))}
                  className="text-[10.5px] font-extrabold text-[#00B14F] hover:underline cursor-pointer"
                >
                  Uang Pas
                </button>
              </div>
              <input
                type="number"
                min={0}
                value={cashReceivedStr}
                onChange={(e) => setCashReceivedStr(e.target.value)}
                placeholder={`Contoh: ${totalAmount}`}
                className="w-full rounded-xl border border-[#86EFAC] bg-white px-3 py-2 text-sm font-extrabold text-[#111827] tabular-nums outline-none focus:border-[#00B14F]"
              />
              <div className="flex flex-wrap gap-1.5">
                {[10000, 20000, 50000, 100000].map((nominal) => (
                  <button
                    key={nominal}
                    type="button"
                    onClick={() => setCashReceivedStr(String(cashReceived + nominal))}
                    className="rounded-lg bg-white border border-[#BBF7D0] px-2 py-1 text-[10.5px] font-bold text-[#00883D] hover:bg-[#00B14F] hover:text-white transition cursor-pointer"
                  >
                    +{nominal / 1000}rb
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCashReceivedStr("")}
                  className="rounded-lg bg-white border border-[#E5E7EB] px-2 py-1 text-[10.5px] font-semibold text-[#6B7280] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  Reset
                </button>
              </div>

              {cashReceivedStr.trim() !== "" && (
                <div
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-extrabold ${
                    isCashShort
                      ? "bg-rose-100 text-rose-700"
                      : "bg-[#00B14F] text-white"
                  }`}
                >
                  <span>{isCashShort ? "Uang Kurang" : "Kembalian"}</span>
                  <span className="text-sm tabular-nums">
                    {formatRupiah(Math.abs(changeAmount))}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Diskon & Info Pembeli (Opsional) */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10.5px] font-bold text-[#6B7280] mb-1">Diskon (Rp)</label>
              <input
                type="number"
                min={0}
                value={discountStr}
                onChange={(e) => setDiscountStr(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#00B14F]"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-[#6B7280] mb-1">Nama Pembeli (Opsional)</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Umum"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2 text-xs outline-none focus:border-[#00B14F]"
              />
            </div>
          </div>

          <input
            type="tel"
            value={customerWa}
            onChange={(e) => setCustomerWa(e.target.value)}
            placeholder="No. WA Pembeli (opsional, biar bisa kirim struk WA)"
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs outline-none focus:border-[#00B14F]"
          />

          {/* Ringkasan Total */}
          <div className="rounded-2xl bg-[#111827] text-white p-3.5 space-y-1">
            {discountAmount > 0 && (
              <div className="flex justify-between text-[11px] text-white/75 tabular-nums">
                <span>Subtotal ({totalQty} item)</span>
                <span>{formatRupiah(subtotalAmount)}</span>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="flex justify-between text-[11px] text-[#B8F135] tabular-nums">
                <span>Diskon</span>
                <span>-{formatRupiah(discountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-xs font-semibold text-white/85">Total Bayar</span>
              <span className="text-lg font-extrabold text-[#B8F135] tabular-nums">{formatRupiah(totalAmount)}</span>
            </div>
          </div>

          {err && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">
              {err}
            </div>
          )}

          <button
            type="button"
            disabled={submitting || isCashShort}
            onClick={handleCheckout}
            className="shimmer-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#00B14F] hover:bg-[#009944] py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-md shadow-[#00B14F]/25 transition active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {submitting ? "Memproses Transaksi..." : "Proses Transaksi & Cetak Struk"}
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-4 pb-24 lg:pb-8 animate-fade-up">
      {/* Living Emerald POS Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 text-white shadow-lg shadow-[#00B14F]/15">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#B8F135]/25 blur-2xl animate-float" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-0.5 text-[10.5px] font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B8F135] animate-pulse" />
              KASIR POS • HITUNG KEMBALIAN OTOMATIS
            </span>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold leading-tight">
              Mode Kasir ({store?.name || "Toko UMKM"})
            </h1>
            <p className="mt-0.5 text-xs text-white/90">
              Tap produk untuk masuk keranjang, stok langsung berkurang otomatis &amp; struk siap kirim ke WA.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/stok-prediksi"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-bold text-white backdrop-blur-xs transition"
            >
              <Package className="h-3.5 w-3.5" /> Stok &amp; Foto
            </Link>
            <Link
              href="/pesanan"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8F135] hover:bg-[#a8e025] px-3 py-2 text-xs font-extrabold text-[#052E16] transition"
            >
              <ClipboardList className="h-3.5 w-3.5" /> Riwayat
            </Link>
          </div>
        </div>
      </div>

      {/* Main 2-Column POS Layout */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        {/* Left: Product Grid */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-2 rounded-2xl bg-white border border-[#E5E7EB] px-3.5 py-2.5 shadow-xs">
            <Search className="h-4 w-4 text-[#6B7280] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk, kategori, atau SKU..."
              className="w-full bg-transparent text-xs sm:text-sm text-[#111827] outline-none placeholder:text-[#6B7280]"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} className="text-[#6B7280] hover:text-[#111827] cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {categories.length > 2 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#00B14F] text-white shadow-xs"
                      : "bg-white border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {cat === "Semua" ? <Sparkles className="h-3 w-3" /> : <Tag className="h-3 w-3" />}
                    {cat}
                  </span>
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-pulse">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-44 rounded-2xl bg-white border border-[#E5E7EB]" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center">
              <Package className="h-8 w-8 text-[#9CA3AF] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111827]">Produk tidak ditemukan</p>
              <p className="text-xs text-[#6B7280] mt-1">
                Tambah produk lewat menu Stok atau Import CSV dulu biar muncul di kasir.
              </p>
              <Link
                href="/stok-prediksi"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#00B14F] px-4 py-2 text-xs font-extrabold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Produk
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredProducts.map((p, idx) => {
                const qty = cart[p.id] || 0;
                const imgSrc = p.image_url || getProductVisual(p.name, store?.category, idx);
                const outOfStock = p.stock_qty <= 0;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      if (!outOfStock) updateQty(p.id, 1, p.stock_qty);
                    }}
                    className={`group overflow-hidden rounded-2xl bg-white border transition select-none flex flex-col justify-between ${
                      outOfStock
                        ? "opacity-55 border-[#E5E7EB] cursor-not-allowed"
                        : qty > 0
                        ? "border-[#00B14F] ring-2 ring-[#00B14F]/25 shadow-sm cursor-pointer"
                        : "border-[#E5E7EB] hover:border-[#00B14F]/60 shadow-xs cursor-pointer active:scale-[0.98]"
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-[#F1F5F9] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgSrc} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <span
                          className={`absolute top-2 left-2 rounded-lg px-1.5 py-0.5 text-[10px] font-extrabold backdrop-blur-xs ${
                            p.stock_qty <= 5
                              ? "bg-amber-500/90 text-white"
                              : "bg-black/55 text-white"
                          }`}
                        >
                          Stok {p.stock_qty}
                        </span>
                        {qty > 0 && (
                          <span className="absolute top-2 right-2 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#00B14F] px-1.5 text-[11px] font-extrabold text-white shadow-md">
                            {qty}
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-bold text-[#111827] leading-snug line-clamp-2">{p.name}</p>
                        <p className="mt-1 text-xs font-extrabold text-[#00883D] tabular-nums">
                          {formatRupiah(Number(p.sell_price))}
                        </p>
                      </div>
                    </div>

                    {qty > 0 && (
                      <div
                        className="px-2.5 pb-2.5 flex items-center justify-between gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => updateQty(p.id, -1, p.stock_qty)}
                          className="h-7 flex-1 rounded-lg bg-[#F4F6F8] hover:bg-[#E5E7EB] flex items-center justify-center text-[#111827] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2 text-xs font-extrabold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          disabled={qty >= p.stock_qty}
                          onClick={() => updateQty(p.id, 1, p.stock_qty)}
                          className="h-7 flex-1 rounded-lg bg-[#00B14F] hover:bg-[#009944] flex items-center justify-center text-white disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Desktop Sticky Cart & Payment Calculator */}
        <div className="hidden lg:block lg:col-span-5 sticky top-6 rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          {renderCartPanel()}
        </div>
      </div>

      {/* Mobile Floating Checkout Bar */}
      {totalQty > 0 && (
        <div className="fixed bottom-20 left-3.5 right-3.5 z-30 lg:hidden">
          <button
            type="button"
            onClick={() => setShowMobileCart(true)}
            className="shimmer-btn w-full flex items-center justify-between rounded-2xl bg-[#00B14F] px-4 py-3.5 text-white shadow-xl shadow-[#00B14F]/35 active:scale-[0.98] transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 text-xs font-extrabold">
                {totalQty}
              </span>
              <div className="text-left">
                <p className="text-[11px] font-semibold text-white/90 leading-none">Total Belanja</p>
                <p className="text-sm font-extrabold tabular-nums mt-0.5">{formatRupiah(totalAmount)}</p>
              </div>
            </div>
            <span className="rounded-xl bg-[#B8F135] px-3 py-1.5 text-xs font-extrabold text-[#052E16]">
              Bayar →
            </span>
          </button>
        </div>
      )}

      {/* Mobile Bottom Sheet Cart & Change Calculator */}
      {showMobileCart && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs lg:hidden">
          <div className="w-full max-h-[90vh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-safe shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E7EB]" />
            <div className="flex justify-end mb-1">
              <button
                type="button"
                onClick={() => setShowMobileCart(false)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderCartPanel()}
          </div>
        </div>
      )}

      {/* Instant Digital Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-[#E5E7EB] space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="text-center space-y-1">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF3] text-[#00B14F]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-base font-extrabold text-[#111827]">Transaksi Berhasil!</h3>
              <p className="text-xs text-[#6B7280]">
                {receipt.storeName} • {receipt.invoiceCode}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-dashed border-[#D1D5DB] p-3.5 text-xs space-y-2 font-mono">
              <div className="flex justify-between text-[11px] text-[#6B7280]">
                <span>{new Date(receipt.createdAt).toLocaleString("id-ID")}</span>
                <span className="uppercase font-bold text-[#111827]">{receipt.paymentMethod}</span>
              </div>
              <div className="border-t border-dashed border-[#D1D5DB] pt-2 space-y-1">
                {receipt.items.map((it) => (
                  <div key={it.id} className="flex justify-between gap-2">
                    <span className="truncate">
                      {it.name} ×{it.qty}
                    </span>
                    <span className="shrink-0 font-bold">{formatRupiah(it.subtotal)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed border-[#D1D5DB] pt-2 space-y-1">
                {receipt.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Diskon</span>
                    <span>-{formatRupiah(receipt.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-[#111827]">
                  <span>TOTAL</span>
                  <span>{formatRupiah(receipt.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Bayar</span>
                  <span>{formatRupiah(receipt.cashReceived)}</span>
                </div>
                {receipt.paymentMethod === "tunai" && (
                  <div className="flex justify-between font-extrabold text-[#00883D]">
                    <span>Kembalian</span>
                    <span>{formatRupiah(receipt.changeAmount)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={buildWaReceiptUrl(receipt)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00B14F] hover:bg-[#009944] py-2.5 text-xs font-extrabold text-white transition"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Kirim Struk WA
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F4F6F8] hover:bg-[#E5E7EB] py-2.5 text-xs font-bold text-[#111827] transition cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" /> Cetak Struk
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="w-full rounded-xl bg-[#111827] hover:bg-[#1F2937] py-3 text-xs font-extrabold text-white transition cursor-pointer"
            >
              Transaksi Baru
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
