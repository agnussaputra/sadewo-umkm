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
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import VoiceMicButton from "@/components/VoiceMicButton";
import QuickReceiptScanner from "@/components/QuickReceiptScanner";

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  cost_price: string;
  sell_price: string;
  stock_qty: number;
  unit: string;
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
      setNewProd({ ...newProd, sku: "", name: "" });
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
    <div className="space-y-6">
      <QuickReceiptScanner onSaved={() => loadData()} />
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" /> Pilar 02 • Stok Vision AI, Suara & Penjaga Margin
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Stok Cerdas, Scan Nota AI & Prediksi 7 Hari
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Jepret nota kulakan, ucapkan laporan penjualan lewat suara, dan lindungi keuntungan dari promo bocor halus dengan Multi-AI.
        </p>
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
        <form onSubmit={handleMarginGuard} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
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
      <div className="grid gap-4 lg:grid-cols-2">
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

      {/* Prediksi Stok 7 Hari */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">Prediksi Stok & Rekomendasi Belanja 7 Hari</h2>
        <div className="mt-4 overflow-x-auto">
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
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-slate-900 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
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
