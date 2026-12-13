"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Sparkles,
  Plus,
  Minus,
  Loader2,
  MapPin,
  Store,
  CheckCircle2,
  Share2,
  ArrowRight,
  Search,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { getUmkmTheme, getProductVisual } from "@/lib/umkm-themes";
import VoiceMicButton from "@/components/VoiceMicButton";

interface PublicStore {
  id: string;
  name: string;
  slug: string;
  category: string;
  whatsapp_number: string | null;
  city: string | null;
}

interface PublicProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  sell_price: number;
  stock_qty: number;
  unit: string;
}

export default function PublicStorefrontPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug || "";

  const [store, setStore] = useState<PublicStore | null>(null);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [showCheckout, setShowCheckout] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerWa, setBuyerWa] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("qris");
  const [ordering, setOrdering] = useState(false);
  const [orderErr, setOrderErr] = useState("");

  // AI Personal Shopper
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiGreeting, setAiGreeting] = useState("");
  const [recommendedIds, setRecommendedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/public-store/${slug}`)
      .then((r) => {
        if (!r.ok) {
          setNotFound(true);
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.store) {
          setStore(d.store);
          setProducts(d.products || []);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  function updateQty(productId: string, delta: number, maxStock: number) {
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

  async function handleAskAiShopper(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch(`/api/public-store/${slug}/ai-shopper`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: aiQuery.trim() }),
      });
      const data = await res.json();
      if (data.greeting) setAiGreeting(data.greeting);
      if (Array.isArray(data.recommendedProductIds)) {
        setRecommendedIds(data.recommendedProductIds);
      }
    } finally {
      setAiLoading(false);
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setOrderErr("");
    setOrdering(true);
    try {
      const items = Object.entries(cart).map(([productId, qty]) => ({ productId, qty }));
      const res = await fetch(`/api/public-store/${slug}/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: buyerName.trim(),
          buyerWhatsapp: buyerWa.trim(),
          paymentMethod,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderErr(data.error || "Gagal memproses pesanan");
      } else if (data.invoiceCode) {
        router.push(`/lacak/${data.invoiceCode}`);
      }
    } catch {
      setOrderErr("Gagal terhubung ke server toko.");
    } finally {
      setOrdering(false);
    }
  }

  async function handleShareStore() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: store?.name || "Toko Online SADEWO",
          url: window.location.href,
        });
        return;
      } catch {
        // ignore
      }
    }
    navigator.clipboard.writeText(window.location.href);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (notFound || !store) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
        <Store className="h-12 w-12 text-slate-400 mb-3" />
        <h1 className="text-xl font-extrabold text-slate-900">Toko Tidak Ditemukan</h1>
        <p className="text-sm text-slate-500 mt-1">Periksa kembali alamat link toko yang dibagikan penjual.</p>
        <Link href="/" className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
          Kembali ke Beranda SADEWO
        </Link>
      </div>
    );
  }

  const theme = getUmkmTheme(store.category);
  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true;
    return p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
  });

  const cartEntries = Object.entries(cart);
  const totalItems = cartEntries.reduce((sum, [, q]) => sum + q, 0);
  const totalAmount = cartEntries.reduce((sum, [id, q]) => {
    const prod = products.find((p) => p.id === id);
    return sum + (prod ? Number(prod.sell_price) * q : 0);
  }, 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-32">
      {/* Editorial Full-Bleed Store Hero Banner */}
      <div className="relative bg-slate-950 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={theme.heroImage}
          alt={store.name}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${theme.accentBg}`} />

        <div className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${theme.accentBadge}`}>
                <Store className="h-3.5 w-3.5" /> {store.category || theme.label}
              </span>
              <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">{store.name}</h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-200 flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                {store.city || "Indonesia"} • Etalase Resmi SADEWO
              </p>
            </div>
            <button
              type="button"
              onClick={handleShareStore}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-xs"
            >
              <Share2 className="h-4 w-4" /> Bagikan
            </button>
          </div>

          {/* AI Personal Shopper Bar */}
          <form
            onSubmit={handleAskAiShopper}
            className="mt-6 rounded-2xl bg-white/10 border border-white/20 p-3 backdrop-blur-md flex flex-col sm:flex-row gap-2"
          >
            <div className="flex-1 flex items-center gap-2 bg-white rounded-xl px-3 py-2 text-slate-900">
              <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Bingung pilih? Tanya AI: mis. rekomendasi terlaris di bawah 25rb..."
                className="w-full text-xs sm:text-sm bg-transparent outline-none"
              />
              <VoiceMicButton onTranscript={(txt) => setAiQuery(txt)} />
            </div>
            <button
              type="submit"
              disabled={aiLoading}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 shrink-0 flex items-center justify-center gap-1.5"
            >
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Tanya AI Toko
            </button>
          </form>

          {aiGreeting && (
            <div className="mt-3 rounded-2xl bg-emerald-950/80 border border-emerald-400/30 px-4 py-3 text-xs sm:text-sm text-emerald-50">
              <strong>Asisten Belanja AI:</strong> {aiGreeting}
            </div>
          )}
        </div>
      </div>

      {/* Search + Product Visual Grid */}
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-5">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk di toko ini..."
            className="w-full text-sm outline-none bg-transparent"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((p, idx) => {
            const qty = cart[p.id] || 0;
            const isRec = recommendedIds.includes(p.id);
            const imgUrl = getProductVisual(p.name, store.category, idx);
            return (
              <div
                key={p.id}
                className={`overflow-hidden rounded-3xl border bg-white shadow-xs transition hover:shadow-md flex flex-col justify-between ${
                  isRec ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-slate-200/90"
                }`}
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={p.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      {isRec && (
                        <span className="rounded-full bg-emerald-500 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 shadow-sm">
                          Pilihan AI
                        </span>
                      )}
                      <span className="rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                        Stok {p.stock_qty} {p.unit}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      {p.category}
                    </p>
                    <h3 className="mt-0.5 text-base font-extrabold text-slate-900">{p.name}</h3>
                    <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                      {formatRupiah(Number(p.sell_price))}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  {p.stock_qty <= 0 ? (
                    <button
                      disabled
                      className="w-full rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-400"
                    >
                      Stok Habis
                    </button>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateQty(p.id, 1, p.stock_qty)}
                      className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-2.5 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 transition"
                    >
                      <Plus className="h-4 w-4 text-emerald-400" />
                      Tambah ke Keranjang
                    </button>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-500 bg-emerald-50 p-1">
                      <button
                        type="button"
                        onClick={() => updateQty(p.id, -1, p.stock_qty)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-900 shadow-2xs"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-extrabold text-emerald-900">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(p.id, 1, p.stock_qty)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-2xs"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sticky Mobile Checkout Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => setShowCheckout(true)}
            className="w-full rounded-2xl bg-slate-900 hover:bg-slate-800 px-5 py-4 text-white shadow-2xl flex items-center justify-between transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 font-extrabold">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-xs text-slate-300">{totalItems} barang di keranjang</p>
                <p className="text-base font-extrabold">{formatRupiah(totalAmount)}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950">
              Pesan Sekarang <ArrowRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCheckout}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Selesaikan Pesanan</h2>
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {orderErr && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
                {orderErr}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pembeli</label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor WhatsApp</label>
              <input
                type="tel"
                required
                value={buyerWa}
                onChange={(e) => setBuyerWa(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Metode Bayar</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { k: "qris", l: "QRIS" },
                  { k: "transfer", l: "Transfer" },
                  { k: "tunai", l: "Tunai/COD" },
                ].map((m) => (
                  <button
                    key={m.k}
                    type="button"
                    onClick={() => setPaymentMethod(m.k)}
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      paymentMethod === m.k
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {m.l}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Total Bayar ({totalItems} item)</span>
              <span className="text-lg font-extrabold text-slate-900">{formatRupiah(totalAmount)}</span>
            </div>

            <button
              type="submit"
              disabled={ordering}
              className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 py-3.5 text-sm font-extrabold text-white flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {ordering ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Buat Pesanan & Lihat Struk Digital
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
