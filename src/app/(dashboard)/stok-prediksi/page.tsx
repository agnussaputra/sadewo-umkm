"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Upload,
  ShoppingCart,
  Loader2,
  Sparkles,
  PackagePlus,
  Camera,
  ShieldAlert,
  CheckCircle2,
  Trash2,
  Pencil,
  Search,
  Minus,
  X,
  RotateCcw,
  ImagePlus,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { compressProductImage } from "@/lib/image-upload";
import VoiceMicButton from "@/components/VoiceMicButton";
import QuickReceiptScanner from "@/components/QuickReceiptScanner";
import SmartCsvProductImporter from "@/components/SmartCsvProductImporter";

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  cost_price: string;
  sell_price: string;
  stock_qty: number;
  unit: string;
  image_url?: string | null;
}

interface ForecastRow {
  product_id: string;
  sku: string;
  product_name: string;
  stock_qty: number;
  unit: string;
  sold_last_14_days: number;
  forecast_next_7d: number;
  recommended_restock_qty: number;
  stock_status: string;
}

interface RecentTx {
  id: string;
  channel: string;
  invoice_code: string;
  total_amount: string;
  total_profit: string;
  payment_method: string;
}

interface ScannedItem {
  name: string;
  category: string;
  cost_price: number;
  sell_price: number;
  stock_qty: number;
  unit: string;
}

interface MarginResult {
  metrics: {
    productName: string;
    cost: number;
    sell: number;
    priceAfterDiscount: number;
    platformFee: number;
    netProfit: number;
    normalProfit: number;
    marginPercent: number;
    status: string;
  };
  advice: string;
  aiEngine: string;
}

export default function StokPrediksiPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [forecast, setForecast] = useState<ForecastRow[]>([]);
  const [recentTx, setRecentTx] = useState<RecentTx[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [prodSearch, setProdSearch] = useState("");
  const [editingProd, setEditingProd] = useState<{
    id: string;
    name: string;
    category: string;
    cost_price: string;
    sell_price: string;
    stock_qty: string;
    unit: string;
    image_url: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Vision AI Scan Nota state
  const [scanLoading, setScanLoading] = useState(false);
  const [scanPreview, setScanPreview] = useState<string | null>(null);
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
  const [scanSummary, setScanSummary] = useState("");
  const [scanEngine, setScanEngine] = useState("");

  // Margin Guard AI state
  const [marginProdId, setMarginProdId] = useState("");
  const [discountPct, setDiscountPct] = useState("15");
  const [platformFeePct, setPlatformFeePct] = useState("20");
  const [marginResult, setMarginResult] = useState<MarginResult | null>(null);
  const [marginLoading, setMarginLoading] = useState(false);

  const [newProd, setNewProd] = useState({
    sku: "",
    name: "",
    category: "Umum",
    cost_price: "10000",
    sell_price: "22000",
    stock_qty: "20",
    min_stock_alert: "5",
    unit: "pcs",
    image_url: "",
  });

  const [tx, setTx] = useState({
    product_id: "",
    qty: "1",
    channel: "kasir",
    payment_method: "qris",
    customer_name: "",
    customer_wa: "",
  });

  const [aiCatalogText, setAiCatalogText] = useState(
    "Nasi Goreng Spesial 20rb modal 10rb stok 30 porsi, Es Teh Manis 5rb modal 1500 stok 50 cup"
  );
  const [aiNote, setAiNote] = useState("Hari ini laku Es Kopi Susu 5 cup kasir, Croissant 3 pcs Shopee");
  const [csvText, setCsvText] = useState(
    "sku,channel,qty,payment_method\nSDW-001,shopee,3,marketplace\nSDW-002,tokopedia,2,marketplace"
  );

  async function loadData() {
    const res = await fetch("/api/inventory");
    const data = await res.json();
    setProducts(data.products || []);
    setForecast(data.forecast || []);
    setRecentTx(data.recentTransactions || []);
    if (data.products?.[0]) {
      if (!tx.product_id) setTx((prev) => ({ ...prev, product_id: data.products[0].id }));
      if (!marginProdId) setMarginProdId(data.products[0].id);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAdjustStock(productId: string, delta: number) {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, add_qty: delta }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal mengubah stok");
      else {
        setMsg(data.message || "Stok diperbarui");
        await loadData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleZeroStock(productId: string) {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, set_qty: 0 }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal mengosongkan stok");
      else {
        setMsg(data.message || "Stok diatur menjadi 0");
        await loadData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickProductImage(productId: string, file: File) {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const compressed = await compressProductImage(file);
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_image",
          product_id: productId,
          image_url: compressed,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal menyimpan foto produk");
      else {
        setMsg(data.message || "Foto produk berhasil diperbarui!");
        await loadData();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses foto produk");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEditProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProd) return;
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          product_id: editingProd.id,
          name: editingProd.name,
          category: editingProd.category,
          cost_price: Number(editingProd.cost_price) || 0,
          sell_price: Number(editingProd.sell_price) || 0,
          stock_qty: Number(editingProd.stock_qty) || 0,
          unit: editingProd.unit || "pcs",
          image_url: editingProd.image_url || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal menyimpan perubahan produk");
      else {
        setMsg(data.message || "Produk berhasil diperbarui");
        setEditingProd(null);
        await loadData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteProduct(productId: string) {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch(`/api/inventory?id=${encodeURIComponent(productId)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal menghapus produk");
      else {
        setMsg(data.message || "Produk berhasil dihapus");
        setConfirmDeleteId(null);
        await loadData();
      }
    } finally {
      setBusy(false);
    }
  }


  async function handleReceiptFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setMsg("");
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      setScanPreview(dataUrl);
      setScanLoading(true);
      try {
        const res = await fetch("/api/inventory/ai-scan-receipt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageDataUrl: dataUrl, saveNow: false }),
        });
        const data = await res.json();
        if (!res.ok) setError(data.error || "Gagal memindai foto nota");
        else {
          setScannedItems(data.items || []);
          setScanSummary(data.summary || "");
          setScanEngine(data.aiEngine || "Groq Vision AI");
        }
      } finally {
        setScanLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveScannedItems() {
    if (!scanPreview) return;
    setScanLoading(true);
    setError("");
    try {
      const res = await fetch("/api/inventory/ai-scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: scanPreview, saveNow: true }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal menyimpan hasil scan");
      else {
        setMsg(`Berhasil menyimpan ${data.savedCount} produk dari foto nota ke database! (${data.aiEngine})`);
        setScannedItems([]);
        setScanPreview(null);
        loadData();
      }
    } finally {
      setScanLoading(false);
    }
  }

  async function handleMarginGuard(e: React.FormEvent) {
    e.preventDefault();
    if (!marginProdId) return;
    setMarginLoading(true);
    setError("");
    try {
      const res = await fetch("/api/inventory/margin-guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: marginProdId,
          discountPercent: Number(discountPct),
          platformFeePercent: Number(platformFeePct),
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal simulasi margin");
      else setMarginResult(data);
    } finally {
      setMarginLoading(false);
    }
  }

  async function handleQuickRestock(productId: string, addQty = 10) {
    setError("");
    setMsg("");
    setBusy(true);
    const res = await fetch("/api/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, add_qty: addQty }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error || "Gagal menambah stok");
    else {
      setMsg(data.message);
      loadData();
    }
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    setBusy(true);
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProd),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error || "Gagal menambah produk");
    else {
      setMsg("Produk baru berhasil ditambahkan!");
      setNewProd({ ...newProd, sku: "", name: "", image_url: "" });
      loadData();
    }
  }

  async function handleRecordTx(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    setBusy(true);
    const res = await fetch("/api/inventory/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tx),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error || "Gagal mencatat transaksi");
    else {
      setMsg(data.message);
      setTx({ ...tx, qty: "1", customer_name: "", customer_wa: "" });
      loadData();
    }
  }

  async function handleAiAddProducts() {
    setError("");
    setMsg("");
    setBusy(true);
    const res = await fetch("/api/inventory/ai-add-products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: aiCatalogText }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error || "Gagal menambahkan produk dengan AI");
    else {
      setMsg(`${data.message} (${data.aiEngine || "AI"})`);
      setAiCatalogText("");
      loadData();
    }
  }

  async function handleAiParseNote() {
    setError("");
    setMsg("");
    setBusy(true);
    const res = await fetch("/api/inventory/ai-parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: aiNote }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error || "Gagal membaca catatan");
    else {
      setMsg(data.message);
      loadData();
    }
  }

  async function handleImportCsv() {
    setError("");
    setMsg("");
    setBusy(true);
    const res = await fetch("/api/inventory/import-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csvText }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setError(data.error || "Gagal impor CSV");
    else {
      setMsg(data.message);
      loadData();
    }
  }

  return (
    <div className="space-y-4 w-full max-w-full overflow-x-hidden animate-fade-up">
      {/* Living Emerald Super-App Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 text-white shadow-lg shadow-[#00B14F]/15">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#B8F135]/25 blur-2xl animate-float" />
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-white/95">
              <span className="h-2 w-2 rounded-full bg-[#B8F135] animate-pulse" />
              Stok Cerdas &amp; Catat AI
            </span>
            <h1 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-tight">
              Scan Nota, Stok &amp; Catat Laku
            </h1>
            <p className="mt-1 text-xs text-white/85 max-w-xl">
              Foto nota belanja, ucapkan penjualan lewat suara, atau ubah stok 1-tap langsung dari HP.
            </p>
          </div>
          <div className="hidden sm:flex shrink-0 flex-col items-end gap-1.5">
            <span className="rounded-full bg-white/18 px-3 py-1 text-xs font-extrabold tabular-nums">
              {products.length} Produk Aktif
            </span>
          </div>
        </div>
        {/* 1-Tap Quick-Jump Pills so UMKM never gets lost scrolling */}
        <div className="relative z-10 mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <a href="#sec-scan" className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#00883D] shadow-xs active:scale-95 transition">
            Scan Nota AI
          </a>
          <a href="#sec-margin" className="shrink-0 rounded-full bg-white/18 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-[11px] font-bold text-white active:scale-95 transition">
            Cek Margin
          </a>
          <a href="#sec-voice" className="shrink-0 rounded-full bg-white/18 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-[11px] font-bold text-white active:scale-95 transition">
            Catat Suara AI
          </a>
          <a href="#sec-csv-produk" className="shrink-0 rounded-full bg-white/18 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-[11px] font-bold text-white active:scale-95 transition">
            Import CSV Produk
          </a>
          <a href="#sec-stok" className="shrink-0 rounded-full bg-[#B8F135] px-3.5 py-1.5 text-[11px] font-extrabold text-[#052E16] active:scale-95 transition">
            Daftar Stok ({products.length})
          </a>
        </div>
      </div>

      <div id="sec-scan" className="scroll-mt-20">
        <QuickReceiptScanner onSaved={() => loadData()} />
      </div>

      <div id="sec-csv-produk" className="scroll-mt-20">
        <SmartCsvProductImporter onImported={() => loadData()} />
      </div>

      {msg && <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">{msg}</div>}
      {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{error}</div>}

      {/* BARIS 1: GROQ VISION SCAN NOTA + AI PENJAGA MARGIN */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Scan Foto Nota Kulakan (Groq Vision) */}
        <div className="rounded-3xl border-2 border-emerald-500/30 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700">
              <Camera className="h-3.5 w-3.5" /> VISION AI • SCAN FOTO NOTA KULAKAN
            </span>
            {scanEngine && <span className="text-[11px] font-bold text-slate-500">{scanEngine}</span>}
          </div>
          <h2 className="mt-2 text-base font-extrabold text-slate-900">
            Foto Struk Belanja / Daftar Harga → Stok & HPP Masuk Otomatis
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Ambil foto nota belanja dari HP. Vision AI langsung membaca barang, jumlah, harga modal, dan menghitung saran harga jual aman.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700">
              {scanLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              {scanLoading ? "Vision AI Membaca Nota..." : "Foto / Pilih Gambar Nota"}
              <input type="file" accept="image/*" capture="environment" onChange={handleReceiptFile} className="hidden" />
            </label>
          </div>

          {scannedItems.length > 0 && (
            <div className="mt-4 space-y-2.5 rounded-2xl bg-slate-50 p-3.5">
              <p className="text-xs font-bold text-emerald-800">{scanSummary}</p>
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {scannedItems.map((it, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{it.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Stok {it.stock_qty} {it.unit} • Modal {formatRupiah(it.cost_price)}
                      </p>
                    </div>
                    <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-extrabold text-emerald-700">
                      Jual {formatRupiah(it.sell_price)}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSaveScannedItems}
                disabled={scanLoading}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" /> Simpan Semua {scannedItems.length} Barang ke Stok
              </button>
            </div>
          )}
        </div>

        {/* AI Penjaga Margin & Anti-Bocor Halus */}
        <form id="sec-margin" onSubmit={handleMarginGuard} className="scroll-mt-20 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-extrabold text-amber-800">
            <ShieldAlert className="h-3.5 w-3.5" /> AI PENJAGA MARGIN • ANTI BOCOR HALUS
          </span>
          <h2 className="mt-2 text-base font-extrabold text-slate-900">
            Cek Apakah Diskon & Potongan Aplikasi Masih Untung
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <select
              value={marginProdId}
              onChange={(e) => setMarginProdId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold sm:col-span-3"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Modal {formatRupiah(p.cost_price)} / Jual {formatRupiah(p.sell_price)})
                </option>
              ))}
            </select>
            <div>
              <label className="text-[11px] font-bold text-slate-500">Diskon Promo (%)</label>
              <input
                type="number"
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500">Fee Aplikasi (%)</label>
              <input
                type="number"
                value={platformFeePct}
                onChange={(e) => setPlatformFeePct(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={marginLoading || !marginProdId}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {marginLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Hitung AI
              </button>
            </div>
          </div>

          {marginResult && (
            <div
              className={`mt-3 rounded-2xl p-3.5 text-xs ${
                marginResult.metrics.status === "BAHAYA_RUGI"
                  ? "bg-rose-50 text-rose-900"
                  : marginResult.metrics.status === "TIPIS_RAWAN"
                    ? "bg-amber-50 text-amber-900"
                    : "bg-emerald-50 text-emerald-900"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
                <span>
                  Untung Bersih: {formatRupiah(marginResult.metrics.netProfit)} ({marginResult.metrics.marginPercent}%)
                </span>
                <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px]">
                  {marginResult.metrics.status.replace("_", " ")}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed">{marginResult.advice}</p>
            </div>
          )}
        </form>
      </div>

      {/* BARIS 2: 2 KOTAK AI-FIRST DENGAN VOICE MIC */}
      <div id="sec-voice" className="scroll-mt-20 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              <Sparkles className="h-4 w-4 text-emerald-600" /> AI Tambah Produk (Ketik / Suara)
            </span>
            <VoiceMicButton compact onTranscript={(t) => setAiCatalogText(t)} label="Suara" />
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Sebutkan beberapa produk sekaligus dalam 1 kalimat — AI otomatis memecah harga jual, modal, dan stok.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <input
              value={aiCatalogText}
              onChange={(e) => setAiCatalogText(e.target.value)}
              placeholder="Contoh: Bakso Urat 18rb modal 9rb stok 40, Es Jeruk 6rb stok 50..."
              className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={handleAiAddProducts}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Masukkan Semua Produk dengan AI
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-900 p-5 text-white">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              <Sparkles className="h-4 w-4" /> AI Catat Jualan (Ketik / Suara)
            </span>
            <VoiceMicButton compact onTranscript={(t) => setAiNote(t)} label="Suara" />
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Ucapkan atau tulis laporan laku hari ini — AI otomatis potong stok dan hitung untung bersih.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <input
              value={aiNote}
              onChange={(e) => setAiNote(e.target.value)}
              placeholder="Contoh: Hari ini laku Es Kopi Susu 6 cup kasir, Croissant 2 pcs Shopee..."
              className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-400 outline-none focus:border-emerald-400"
            />
            <button
              type="button"
              onClick={handleAiParseNote}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
              Catat Otomatis dengan AI
            </button>
          </div>
        </div>
      </div>

      {/* <span id="sec-stok" className="scroll-mt-24">Kelola Daftar Produk</span> & Stok — Ramah HP (Edit, -1/+1, Kosongkan, Hapus) */}
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#111827]">
              Kelola Daftar Produk &amp; Stok ({products.length})
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Ubah harga, tambah/kurangi stok cepat, kosongkan stok, atau hapus produk dari etalase.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={prodSearch}
              onChange={(e) => setProdSearch(e.target.value)}
              placeholder="Cari nama produk atau SKU..."
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-8 pr-3 py-2.5 text-xs outline-none focus:border-[#00B14F] focus:bg-white"
            />
          </div>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E5E7EB] p-6 text-center text-xs text-[#6B7280]">
            Belum ada produk aktif. Foto nota belanja di atas atau tambah produk manual di bawah.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {products
              .filter((p) => {
                if (!prodSearch.trim()) return true;
                const q = prodSearch.toLowerCase();
                return (
                  p.name.toLowerCase().includes(q) ||
                  p.sku.toLowerCase().includes(q) ||
                  p.category.toLowerCase().includes(q)
                );
              })
              .map((p) => {
                const margin = Number(p.sell_price) - Number(p.cost_price);
                const isConfirming = confirmDeleteId === p.id;
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <label
                        title="Tap untuk upload/ganti foto produk"
                        className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white flex items-center justify-center cursor-pointer group"
                      >
                        {p.image_url ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
                            <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                              <Camera className="h-4 w-4 text-white" />
                            </span>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center text-[#9CA3AF] group-hover:text-[#00B14F] transition">
                            <ImagePlus className="h-5 w-5" />
                            <span className="text-[8.5px] font-bold mt-0.5">Foto</span>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleQuickProductImage(p.id, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#4B5563]">
                            {p.sku}
                          </span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#ECFDF3] text-[#00B14F]">
                            {p.category}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-[#111827] leading-snug">{p.name}</p>
                        <p className="mt-0.5 text-[11px] text-[#4B5563] tabular-nums">
                          Jual <strong className="text-[#111827]">{formatRupiah(Number(p.sell_price))}</strong> • Modal{" "}
                          {formatRupiah(Number(p.cost_price))} • Untung{" "}
                          <span className={margin >= 0 ? "text-[#00B14F] font-semibold" : "text-red-600 font-semibold"}>
                            {formatRupiah(margin)}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-base font-extrabold tabular-nums ${p.stock_qty <= 5 ? "text-amber-700" : "text-[#111827]"}`}>
                          {p.stock_qty}
                        </p>
                        <p className="text-[10px] text-[#6B7280]">{p.unit}</p>
                      </div>
                    </div>

                    {/* Tombol Aksi Jempol Ramah HP */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[#E5E7EB] pt-2.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={busy || p.stock_qty <= 0}
                          onClick={() => handleAdjustStock(p.id, -1)}
                          title="Kurangi 1 stok"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-[#E5E7EB] text-[#111827] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleAdjustStock(p.id, 1)}
                          title="Tambah 1 stok"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#00B14F] text-white hover:bg-[#009944] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy || p.stock_qty === 0}
                          onClick={() => handleZeroStock(p.id)}
                          title="Kosongkan stok jadi 0"
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-white border border-[#E5E7EB] px-2 text-[11px] font-semibold text-[#4B5563] hover:bg-amber-50 hover:text-amber-800 disabled:opacity-40 cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" /> 0
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setEditingProd({
                              id: p.id,
                              name: p.name,
                              category: p.category,
                              cost_price: String(Number(p.cost_price)),
                              sell_price: String(Number(p.sell_price)),
                              stock_qty: String(p.stock_qty),
                              unit: p.unit,
                              image_url: p.image_url || "",
                            })
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-white border border-[#E5E7EB] px-2.5 text-[11px] font-semibold text-[#111827] hover:bg-[#F1F5F9] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>

                        {isConfirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteProduct(p.id)}
                              className="h-8 rounded-lg bg-red-600 px-2.5 text-[11px] font-bold text-white hover:bg-red-700 cursor-pointer"
                            >
                              Yakin Hapus?
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-8 rounded-lg bg-white border border-[#E5E7EB] px-2 text-[11px] font-semibold text-[#4B5563] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-red-50 border border-red-200 px-2.5 text-[11px] font-semibold text-red-700 hover:bg-red-600 hover:text-white transition cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" /> Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Modal Bottom-Sheet Edit Produk Ramah HP */}
      {editingProd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 sm:p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveEditProduct}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-5 pb-safe shadow-2xl space-y-3.5 border border-[#E5E7EB] max-h-[90vh] overflow-y-auto"
          >
            <div className="mx-auto h-1 w-10 rounded-full bg-[#E5E7EB] sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl text-[#111827]">Edit Produk &amp; Stok</h3>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 space-y-2">
              <label className="block text-[11px] font-bold text-[#4B5563]">Foto Produk (Tampil di Etalase &amp; Kasir)</label>
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white flex items-center justify-center">
                  {editingProd.image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={editingProd.image_url} alt={editingProd.name} className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlus className="h-6 w-6 text-[#9CA3AF]" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    <label className="inline-flex items-center gap-1 rounded-lg bg-[#00B14F] hover:bg-[#009944] px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                      <Camera className="h-3.5 w-3.5" /> Pilih Foto HP
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            const compressed = await compressProductImage(f);
                            setEditingProd({ ...editingProd, image_url: compressed });
                          } catch (err) {
                            setError(err instanceof Error ? err.message : "Gagal membaca gambar");
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {editingProd.image_url && (
                      <button
                        type="button"
                        onClick={() => setEditingProd({ ...editingProd, image_url: "" })}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2 py-1.5 text-[11px] font-bold text-rose-700 cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editingProd.image_url.startsWith("data:") ? "" : editingProd.image_url}
                    onChange={(e) => setEditingProd({ ...editingProd, image_url: e.target.value })}
                    placeholder="Atau tempel link gambar (https://...)"
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[11px] outline-none focus:border-[#00B14F]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Nama Produk</label>
              <input
                required
                value={editingProd.name}
                onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#00B14F]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Harga Modal (Rp)</label>
                <input
                  type="number"
                  min={0}
                  value={editingProd.cost_price}
                  onChange={(e) => setEditingProd({ ...editingProd, cost_price: e.target.value })}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#00B14F]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Harga Jual (Rp)</label>
                <input
                  type="number"
                  min={0}
                  value={editingProd.sell_price}
                  onChange={(e) => setEditingProd({ ...editingProd, sell_price: e.target.value })}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#00B14F]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Stok Saat Ini</label>
                <input
                  type="number"
                  min={0}
                  value={editingProd.stock_qty}
                  onChange={(e) => setEditingProd({ ...editingProd, stock_qty: e.target.value })}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-sm outline-none focus:border-[#00B14F]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Satuan</label>
                <input
                  value={editingProd.unit}
                  onChange={(e) => setEditingProd({ ...editingProd, unit: e.target.value })}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-sm outline-none focus:border-[#00B14F]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#4B5563] mb-1">Kategori</label>
                <input
                  value={editingProd.category}
                  onChange={(e) => setEditingProd({ ...editingProd, category: e.target.value })}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-sm outline-none focus:border-[#00B14F]"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                className="flex-1 rounded-xl border border-[#E5E7EB] py-3 text-xs font-bold text-[#4B5563] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 rounded-xl bg-[#00B14F] py-3 text-xs font-bold text-white hover:bg-[#009944] disabled:opacity-60 cursor-pointer"
              >
                {busy ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Prediksi Stok 7 Hari — Mobile Cards + Desktop Table */}
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-xs">
        <h2 className="text-base font-extrabold text-[#111827]">Prediksi Stok &amp; Rekomendasi Belanja 7 Hari</h2>

        {/* Mobile Forecast Cards (Anti-Overflow) */}
        <div className="mt-3 space-y-2.5 md:hidden">
          {forecast.map((f) => (
            <div key={f.product_id} className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-[#111827] leading-snug">{f.product_name}</p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    f.stock_status === "KRITIS"
                      ? "bg-rose-100 text-rose-700"
                      : f.stock_status === "SEGERA_RESTOK"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {f.stock_status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#4B5563] tabular-nums">
                <span>Stok: <strong className="text-[#111827]">{f.stock_qty} {f.unit}</strong></span>
                <span>Laku 14h: <strong>{f.sold_last_14_days}</strong></span>
                <span>Prediksi 7h: <strong>{f.forecast_next_7d}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => handleQuickRestock(f.product_id, Math.max(10, Number(f.recommended_restock_qty) || 10))}
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-[#ECFDF3] py-2 text-[11px] font-extrabold text-[#00B14F] hover:bg-[#00B14F] hover:text-white transition"
              >
                <PackagePlus className="h-3.5 w-3.5" /> +Restok Cepat ({Math.max(10, Number(f.recommended_restock_qty) || 10)} {f.unit})
              </button>
            </div>
          ))}
        </div>

        {/* Desktop Forecast Table */}
        <div className="mt-4 hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                <th className="py-2 pr-3">Produk</th>
                <th className="py-2 pr-3">Stok</th>
                <th className="py-2 pr-3">Terjual 14 Hr</th>
                <th className="py-2 pr-3">Prediksi 7 Hr</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {forecast.map((f) => (
                <tr key={f.product_id}>
                  <td className="py-3 pr-3 font-bold text-slate-900">{f.product_name}</td>
                  <td className="py-3 pr-3">
                    {f.stock_qty} {f.unit}
                  </td>
                  <td className="py-3 pr-3">{f.sold_last_14_days}</td>
                  <td className="py-3 pr-3 font-bold">{f.forecast_next_7d}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        f.stock_status === "KRITIS"
                          ? "bg-rose-100 text-rose-700"
                          : f.stock_status === "SEGERA_RESTOK"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {f.stock_status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleQuickRestock(f.product_id, Math.max(10, Number(f.recommended_restock_qty) || 10))}
                      disabled={busy}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                    >
                      <PackagePlus className="h-3.5 w-3.5" /> +Restok
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Manual & CSV (Tetap Tersedia sebagai Cadangan) */}
      <div className="grid gap-4 lg:grid-cols-3">
        <form onSubmit={handleAddProduct} className="space-y-2.5 rounded-3xl border border-slate-200/80 bg-white p-5">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
            <Plus className="h-4 w-4 text-emerald-600" /> Tambah Produk Manual
          </h3>
          <input
            required
            placeholder="Nama Produk"
            value={newProd.name}
            onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Modal"
              value={newProd.cost_price}
              onChange={(e) => setNewProd({ ...newProd, cost_price: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Harga Jual"
              value={newProd.sell_price}
              onChange={(e) => setNewProd({ ...newProd, sell_price: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Stok"
              value={newProd.stock_qty}
              onChange={(e) => setNewProd({ ...newProd, stock_qty: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              placeholder="Satuan (pcs/cup)"
              value={newProd.unit}
              onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white flex items-center justify-center">
              {newProd.image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={newProd.image_url} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-4 w-4 text-slate-400" />
              )}
            </div>
            <div className="flex-1 min-w-0 flex items-center gap-1.5">
              <label className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                <Camera className="h-3 w-3" /> {newProd.image_url ? "Ganti Foto" : "Foto Produk"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const compressed = await compressProductImage(f);
                      setNewProd((prev) => ({ ...prev, image_url: compressed }));
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Gagal membaca foto");
                    }
                    e.target.value = "";
                  }}
                />
              </label>
              {newProd.image_url && (
                <button
                  type="button"
                  onClick={() => setNewProd((prev) => ({ ...prev, image_url: "" }))}
                  className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-slate-900 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
          >
            Simpan Produk
          </button>
        </form>

        <form onSubmit={handleRecordTx} className="space-y-2.5 rounded-3xl border border-slate-200/80 bg-white p-5">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
            <ShoppingCart className="h-4 w-4 text-emerald-600" /> Catat Transaksi Manual
          </h3>
          <select
            value={tx.product_id}
            onChange={(e) => setTx({ ...tx, product_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.stock_qty})
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              value={tx.qty}
              onChange={(e) => setTx({ ...tx, qty: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <select
              value={tx.channel}
              onChange={(e) => setTx({ ...tx, channel: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option value="kasir">Kasir</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="shopee">Shopee</option>
              <option value="tokopedia">Tokopedia</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            Simpan Transaksi
          </button>
        </form>

        <div className="space-y-2.5 rounded-3xl border border-slate-200/80 bg-white p-5">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
            <Upload className="h-4 w-4 text-emerald-600" /> Impor CSV Marketplace
          </h3>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-2.5 font-mono text-[11px]"
          />
          <button
            type="button"
            onClick={handleImportCsv}
            disabled={busy}
            className="w-full rounded-xl bg-slate-100 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200"
          >
            Proses CSV
          </button>
        </div>
      </div>

      {recentTx.length > 0 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900">Transaksi Terbaru</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {recentTx.slice(0, 6).map((t) => (
              <div key={t.id} className="rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>{t.invoice_code}</span>
                  <span className="uppercase text-emerald-700">{t.channel}</span>
                </div>
                <p className="mt-1 text-slate-600">
                  Omzet {formatRupiah(t.total_amount)} • Untung {formatRupiah(t.total_profit)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
