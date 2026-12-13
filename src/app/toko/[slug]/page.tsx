"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Loader2,
  Store,
  Share2,
  ArrowRight,
  X,
  CheckCircle2,
  Plus,
  Minus,
  QrCode,
  Landmark,
  Banknote,
  ShoppingBag,
  Sparkles,
  MessageCircle,
  Tag,
} from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";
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
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [showCheckout, setShowCheckout] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerWa, setBuyerWa] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("qris");
  const [ordering, setOrdering] = useState(false);
  const [orderErr, setOrderErr] = useState("");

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
      if (!res.ok) {
        setAiGreeting(data.error || "Maaf, asisten belanja sedang sibuk. Coba lagi sebentar ya.");
      } else {
        if (data.greeting) setAiGreeting(data.greeting);
        const ids = Array.isArray(data.recommendedProductIds)
          ? data.recommendedProductIds
          : Array.isArray(data.recommendedIds)
          ? data.recommendedIds
          : [];
        setRecommendedIds(ids);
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
        await navigator.share({ title: store?.name || "Etalase SADEWO", url: window.location.href });
        return;
      } catch {
        // ignore
      }
    }
    navigator.clipboard.writeText(window.location.href);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#111827]" />
      </div>
    );
  }

  if (notFound || !store) {
    return (
      <div className="min-h-screen bg-[#F4F6F8] flex flex-col items-center justify-center p-6 text-center">
        <Store className="h-10 w-10 text-[#6B7280] mb-3" strokeWidth={1.5} />
        <h1 className="font-editorial text-2xl text-[#111827]">Toko Tidak Ditemukan</h1>
        <p className="text-xs text-[#6B7280] mt-1">Periksa kembali alamat tautan toko dari penjual.</p>
        <Link href="/" className="mt-5 rounded-xl bg-[#111827] px-5 py-2.5 text-xs font-semibold text-white">
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const theme = getUmkmTheme(store.category);
  const categories = ["Semua", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];
  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === "Semua" || p.category === selectedCategory;
    if (!matchCat) return false;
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
    <div className="min-h-screen bg-[#F4F6F8] pb-28">
      <div className="mx-auto max-w-3xl px-4 pt-5 space-y-5">
        {/* Boutique Store Header Card */}
        <div className="overflow-hidden rounded-2xl bg-white hairline">
          <div className="relative h-44 sm:h-52 bg-[#111827]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={theme.heroImage} alt={store.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
              {store.whatsapp_number && (
                <a
                  href={`https://wa.me/${normalizeWaNumber(store.whatsapp_number)}?text=${encodeURIComponent(`Halo ${store.name}, saya mau tanya produk yang ready hari ini!`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white shadow-xs transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Chat
                </a>
              )}
              <button
                type="button"
                onClick={handleShareStore}
                className="inline-flex items-center gap-1 rounded-xl bg-white/92 hover:bg-white px-2.5 py-1.5 text-xs font-bold text-[#111827] shadow-xs transition cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#00B14F]/95 backdrop-blur-sm px-3 py-1 text-[10.5px] font-extrabold text-white shadow-md">
              <span className="h-2 w-2 rounded-full bg-[#B8F135] animate-pulse" />
              Toko Resmi • Buka
            </div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <h1 className="font-editorial text-3xl sm:text-4xl leading-none">{store.name}</h1>
              <p className="mt-1.5 text-xs text-white/85">
                {store.city || "Indonesia"} · {store.category || theme.label}
              </p>
            </div>
          </div>

          {/* Calm AI Recommendation Search Bar */}
          <form onSubmit={handleAskAiShopper} className="p-3.5 border-t border-[#E5E7EB] space-y-2.5">
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 rounded-xl bg-[#F4F6F8] px-3 py-2 hairline">
                <Search className="h-3.5 w-3.5 text-[#6B7280] shrink-0" />
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => {
                    setAiQuery(e.target.value);
                    setSearch(e.target.value);
                  }}
                  placeholder="Cari produk atau minta rekomendasi..."
                  className="w-full bg-transparent text-xs text-[#111827] outline-none placeholder:text-[#6B7280]"
                />
                <VoiceMicButton onTranscript={(txt) => setAiQuery(txt)} />
              </div>
              <button
                type="submit"
                disabled={aiLoading}
                className="rounded-xl bg-[#111827] hover:bg-[#1F2937] px-4 py-2 text-xs font-semibold text-white shrink-0 transition"
              >
                {aiLoading ? "..." : "Rekomendasi"}
              </button>
            </div>
            {aiGreeting && (
              <div className="rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] px-3 py-2 text-xs text-[#00B14F]">
                {aiGreeting}
              </div>
            )}
          </form>
        </div>

        {/* Swipeable Mobile Category Filter Pills */}
        {categories.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#00B14F] text-white shadow-xs"
                    : "bg-white hairline text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {cat === "Semua" ? <Sparkles className="h-3 w-3" /> : <Tag className="h-3 w-3" />}
                  {cat}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* 2-Column / 3-Column Editorial Product Catalog */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {filteredProducts.map((p, idx) => {
            const qty = cart[p.id] || 0;
            const isRec = recommendedIds.includes(p.id);
            const imgUrl = getProductVisual(p.name, store.category, idx);
            return (
              <div
                key={p.id}
                className={`overflow-hidden rounded-2xl bg-white hairline flex flex-col justify-between ${
                  isRec ? "ring-1 ring-[#00B14F] border-[#00B14F]" : ""
                }`}
              >
                <div>
                  <div className="relative aspect-[4/3] bg-[#F1F5F9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl} alt={p.name} className="h-full w-full object-cover" />
                    {isRec && (
                      <span className="absolute top-2 left-2 rounded-md bg-[#00B14F] px-2 py-0.5 text-[10px] font-semibold text-white">
                        Rekomendasi
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="text-xs font-semibold text-[#111827] leading-snug line-clamp-2">{p.name}</h3>
                    <div className="mt-1.5 flex items-baseline justify-between gap-1">
                      <p className="text-xs font-bold text-[#111827] tabular-nums">
                        {formatRupiah(Number(p.sell_price))}
                      </p>
                      <span className="text-[10px] text-[#6B7280] tabular-nums">Sisa {p.stock_qty}</span>
                    </div>
                  </div>
                </div>

                <div className="px-3 pb-3">
                  {p.stock_qty <= 0 ? (
                    <button disabled className="w-full rounded-xl bg-[#F1F5F9] py-2 text-[11px] font-medium text-[#6B7280]">
                      Habis
                    </button>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateQty(p.id, 1, p.stock_qty)}
                      className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-[#ECFDF3] hover:bg-[#00B14F] hover:text-white border border-[#BBF7D0] py-2 text-[11px] font-bold text-[#00B14F] active:scale-95 transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} /> Tambah
                    </button>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl bg-[#00B14F] text-white p-1">
                      <button
                        type="button"
                        onClick={() => updateQty(p.id, -1, p.stock_qty)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/15 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-extrabold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(p.id, 1, p.stock_qty)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/15 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Matte-Black Floating Checkout Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl">
          <button
            type="button"
            onClick={() => setShowCheckout(true)}
            className="w-full rounded-2xl bg-[#00B14F] hover:bg-[#009944] px-4 py-3.5 text-white shadow-xl flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="h-8 min-w-8 px-2 rounded-xl bg-[#FEF08A] text-[#111827] text-xs font-extrabold flex items-center justify-center gap-1 tabular-nums"><ShoppingBag className="h-3.5 w-3.5" />
                {totalItems}
              </span>
              <div className="text-left">
                <p className="text-[10px] text-white/65 leading-none">Total pesanan</p>
                <p className="text-sm font-bold tabular-nums mt-0.5">{formatRupiah(totalAmount)}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              Pesan <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Bottom-Sheet / Desktop Centered Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 sm:p-4 backdrop-blur-xs">
          <form onSubmit={handleCheckout} className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white p-5 pb-safe shadow-2xl space-y-4 hairline max-h-[90vh] overflow-y-auto">
            <div className="mx-auto h-1 w-10 rounded-full bg-[#E5E7EB] sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#111827]">Selesaikan Pesanan</h2>
              <button type="button" onClick={() => setShowCheckout(false)} className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F1F5F9]">
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderErr && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-medium text-red-700">
                {orderErr}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Nama Pembeli</label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Nama lengkap"
                className="w-full rounded-xl bg-[#F8FAFC] hairline px-3.5 py-3 text-sm outline-none focus:border-[#00B14F]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Nomor WhatsApp</label>
              <input
                type="tel"
                required
                value={buyerWa}
                onChange={(e) => setBuyerWa(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full rounded-xl bg-[#F8FAFC] hairline px-3.5 py-3 text-sm outline-none focus:border-[#00B14F]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280] mb-1.5">Metode Pembayaran</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { k: "qris", l: "QRIS", Icon: QrCode },
                  { k: "transfer", l: "Transfer", Icon: Landmark },
                  { k: "tunai", l: "Tunai", Icon: Banknote },
                ].map(({ k, l, Icon }) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPaymentMethod(k)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-3 text-xs font-bold transition cursor-pointer ${
                      paymentMethod === k
                        ? "bg-[#00B14F] text-white shadow-xs"
                        : "bg-[#F8FAFC] hairline text-[#4B5563] hover:text-[#111827]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${paymentMethod === k ? "text-[#FEF08A]" : "text-[#00B14F]"}`} />
                    <span>{l}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-dashed border-[#D1D5DB] pt-3 flex items-center justify-between">
              <span className="text-xs text-[#6B7280]">Total ({totalItems} barang)</span>
              <span className="text-base font-extrabold text-[#111827] tabular-nums">{formatRupiah(totalAmount)}</span>
            </div>

            <button
              type="submit"
              disabled={ordering}
              className="w-full rounded-xl bg-[#00B14F] hover:bg-[#009944] py-3 text-xs font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60 transition"
            >
              {ordering ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Buat Pesanan &amp; Struk Digital
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
