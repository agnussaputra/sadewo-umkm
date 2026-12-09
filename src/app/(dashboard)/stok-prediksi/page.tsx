"use client";

import { useEffect, useState } from "react";
import { Plus, Upload, ShoppingCart, Loader2, Sparkles, PackagePlus } from "lucide-react";
import { formatRupiah } from "@/lib/format";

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

export default function StokPrediksiPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [forecast, setForecast] = useState<ForecastRow[]>([]);
  const [recentTx, setRecentTx] = useState<RecentTx[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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

  const [aiCatalogText, setAiCatalogText] = useState("Nasi Goreng Spesial 20rb modal 10rb stok 30 porsi, Es Teh Manis 5rb modal 1500 stok 50 cup");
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
    if (data.products?.[0] && !tx.product_id) {
      setTx((prev) => ({ ...prev, product_id: data.products[0].id }));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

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
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Modul 03 • Penghitung Stok & Perkiraan Penjualan
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">Stok Terpadu & Prediksi 7 Hari</h1>
        <p className="text-xs text-slate-900/70 sm:text-sm">
          Satukan catatan kasir, Shopee, dan Tokopedia supaya AI otomatis menghitung kebutuhan belanja stok minggu depan.
        </p>
      </div>

      {msg && <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">{msg}</div>}
      {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{error}</div>}

      {/* 2 Kotak AI-First: Tambah Katalog 1 Kalimat & Catat Penjualan 1 Kalimat */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
            <Sparkles className="h-4 w-4 text-emerald-600" /> AI Tambah Produk Otomatis (Tanpa Isi Form!)
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Tulis beberapa produk sekaligus dalam 1 kalimat — AI otomatis pecah nama, harga jual, modal, dan stok ke database.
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
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            <Sparkles className="h-4 w-4" /> AI Pencatat Penjualan Bebas (Kasir + Online)
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Tulis laporan laku hari ini seperti chat biasa — AI otomatis potong stok dan hitung untung bersih.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <input
              value={aiNote}
              onChange={(e) => setAiNote(e.target.value)}
              placeholder="Contoh: Hari ini laku Es Kopi Susu 8 cup kasir, Matcha 2 cup Shopee..."
              className="rounded-xl bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              type="button"
              onClick={handleAiParseNote}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Rapikan Transaksi dengan AI
            </button>
          </div>
        </div>
      </div>

      {/* Kotak AI Pembaca Catatan Jualan Bebas (diganti di atas) */}
      <div className="hidden">
      <div className="rounded-3xl bg-slate-900 p-5 text-white shadow-md">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
          <Sparkles className="h-4 w-4" /> AI Pencatat Transaksi Otomatis (Bahasa Bebas)
        </div>
        <p className="mt-1 text-xs text-slate-200/80">
          Ketik atau tempel laporan jualan harian seperti chat biasa — AI otomatis cocokkan produk, potong stok, dan hitung profit.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={aiNote}
            onChange={(e) => setAiNote(e.target.value)}
            placeholder="Contoh: Hari ini laku Es Kopi Susu 8 cup kasir, Matcha 2 cup Shopee..."
            className="flex-1 rounded-xl bg-white/10 px-4 py-3 text-xs text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-[#D9A577]"
          />
          <button
            type="button"
            onClick={handleAiParseNote}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Rapikan dengan AI
          </button>
        </div>
      </div>

      </div>

      {/* Daftar Stok Responsif: Kartu di HP, Tabel di Desktop */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-base font-extrabold">Analisis & Prediksi Kebutuhan Stok</h2>

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {forecast.map((row) => (
            <div key={row.product_id} className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold">{row.product_name}</p>
                  <p className="text-[11px] text-neutral-500">{row.sku}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    row.stock_status === "KRITIS"
                      ? "bg-red-100 text-red-700"
                      : row.stock_status === "SEGERA_RESTOK"
                      ? "bg-amber-100 text-amber-800"
                      : row.stock_status === "KURANG_LAKU"
                      ? "bg-neutral-200 text-neutral-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {row.stock_status.replace("_", " ")}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-white p-2">
                  <p className="text-[10px] text-neutral-500">Sisa Stok</p>
                  <p className="font-extrabold">{row.stock_qty} {row.unit}</p>
                </div>
                <div className="rounded-xl bg-white p-2">
                  <p className="text-[10px] text-neutral-500">Butuh 7 Hr</p>
                  <p className="font-extrabold">{row.forecast_next_7d}</p>
                </div>
                <div className="rounded-xl bg-white p-2">
                  <p className="text-[10px] text-neutral-500">Saran Beli</p>
                  <p className="font-extrabold text-emerald-700">
                    {row.recommended_restock_qty > 0 ? `+${row.recommended_restock_qty}` : "Aman"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleQuickRestock(row.product_id, Math.max(row.recommended_restock_qty, 10))}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white"
              >
                <PackagePlus className="h-3.5 w-3.5" />
                Restok Cepat +{Math.max(row.recommended_restock_qty, 10)} {row.unit}
              </button>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-neutral-500">
                <th className="py-2.5">SKU & Produk</th>
                <th className="py-2.5">Stok</th>
                <th className="py-2.5">Laku 14 Hr</th>
                <th className="py-2.5">Prediksi 7 Hr</th>
                <th className="py-2.5">Saran Beli</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {forecast.map((row) => (
                <tr key={row.product_id}>
                  <td className="py-3">
                    <p className="font-bold">{row.product_name}</p>
                    <p className="text-xs text-neutral-500">{row.sku}</p>
                  </td>
                  <td className="py-3 font-semibold">{row.stock_qty} {row.unit}</td>
                  <td className="py-3">{row.sold_last_14_days} {row.unit}</td>
                  <td className="py-3 font-semibold">{row.forecast_next_7d} {row.unit}</td>
                  <td className="py-3 font-extrabold text-emerald-700">
                    {row.recommended_restock_qty > 0 ? `+${row.recommended_restock_qty} ${row.unit}` : "-"}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        row.stock_status === "KRITIS"
                          ? "bg-red-100 text-red-700"
                          : row.stock_status === "SEGERA_RESTOK"
                          ? "bg-amber-100 text-amber-800"
                          : row.stock_status === "KURANG_LAKU"
                          ? "bg-neutral-200 text-neutral-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {row.stock_status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleQuickRestock(row.product_id, Math.max(row.recommended_restock_qty, 10))}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-[#d5e5dd]"
                    >
                      <PackagePlus className="h-3.5 w-3.5" /> +{Math.max(row.recommended_restock_qty, 10)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3 Form Aksi */}
      <div className="grid gap-5 lg:grid-cols-3">
        <form onSubmit={handleRecordTx} className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold">
            <ShoppingCart className="h-4 w-4 text-emerald-700" /> Catat Penjualan Manual
          </h3>
          <select
            value={tx.product_id}
            onChange={(e) => setTx({ ...tx, product_id: e.target.value })}
            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-xs"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({formatRupiah(p.sell_price)})
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              value={tx.qty}
              onChange={(e) => setTx({ ...tx, qty: e.target.value })}
              placeholder="Jumlah"
              className="rounded-xl border border-neutral-300 px-3 py-2 text-xs"
            />
            <select
              value={tx.channel}
              onChange={(e) => setTx({ ...tx, channel: e.target.value })}
              className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs"
            >
              <option value="kasir">Kasir Toko</option>
              <option value="shopee">Shopee</option>
              <option value="tokopedia">Tokopedia</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>
          <input
            value={tx.customer_name}
            onChange={(e) => setTx({ ...tx, customer_name: e.target.value })}
            placeholder="Nama Pembeli (opsional)"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
          />
          <input
            value={tx.customer_wa}
            onChange={(e) => setTx({ ...tx, customer_wa: e.target.value })}
            placeholder="No. WA Pembeli (opsional)"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800"
          >
            Simpan Transaksi
          </button>
        </form>

        <form onSubmit={handleAddProduct} className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold">
            <Plus className="h-4 w-4 text-emerald-700" /> Tambah Produk Baru
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              value={newProd.sku}
              onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
              placeholder="SKU (mis: PRD-01)"
              className="rounded-xl border border-neutral-300 px-3 py-2 text-xs"
            />
            <input
              required
              value={newProd.unit}
              onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
              placeholder="Satuan (pcs/cup)"
              className="rounded-xl border border-neutral-300 px-3 py-2 text-xs"
            />
          </div>
          <input
            required
            value={newProd.name}
            onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
            placeholder="Nama Produk"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={newProd.cost_price}
              onChange={(e) => setNewProd({ ...newProd, cost_price: e.target.value })}
              placeholder="Modal"
              className="rounded-xl border border-neutral-300 px-2.5 py-2 text-xs"
            />
            <input
              type="number"
              value={newProd.sell_price}
              onChange={(e) => setNewProd({ ...newProd, sell_price: e.target.value })}
              placeholder="Jual"
              className="rounded-xl border border-neutral-300 px-2.5 py-2 text-xs"
            />
            <input
              type="number"
              value={newProd.stock_qty}
              onChange={(e) => setNewProd({ ...newProd, stock_qty: e.target.value })}
              placeholder="Stok"
              className="rounded-xl border border-neutral-300 px-2.5 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-slate-900"
          >
            Tambah ke Katalog
          </button>
        </form>

        <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold">
            <Upload className="h-4 w-4 text-emerald-700" /> Impor CSV Kasir / Marketplace
          </h3>
          <p className="text-[11px] text-neutral-500">Format: <code>sku,channel,qty,payment_method</code></p>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 p-2.5 font-mono text-[11px]"
          />
          <button
            type="button"
            onClick={handleImportCsv}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Impor CSV & Hitung Ulang
          </button>
        </div>
      </div>

      {/* Riwayat Transaksi Terbaru */}
      {recentTx.length > 0 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <h3 className="text-sm font-extrabold">Riwayat Transaksi Terbaru</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {recentTx.slice(0, 6).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                <div>
                  <p className="font-bold">{t.invoice_code}</p>
                  <p className="text-[10px] uppercase text-emerald-700 font-bold">{t.channel} • {t.payment_method}</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold">{formatRupiah(t.total_amount)}</p>
                  <p className="text-[10px] text-emerald-700">Untung {formatRupiah(t.total_profit)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
