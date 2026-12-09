"use client";

import { useEffect, useState } from "react";
import { Plus, Upload, ShoppingCart, Loader2, Sparkles } from "lucide-react";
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

export default function StokPrediksiPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [forecast, setForecast] = useState<ForecastRow[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [newProd, setNewProd] = useState({
    sku: "",
    name: "",
    category: "Minuman",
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

  const [aiNote, setAiNote] = useState("Hari ini laku Es Kopi Susu 5 cup di kasir, Croissant 3 pcs di Shopee");
  const [csvText, setCsvText] = useState("sku,channel,qty,payment_method\nSDW-001,shopee,3,marketplace\nSDW-002,tokopedia,2,marketplace");

  async function loadData() {
    const res = await fetch("/api/inventory");
    const data = await res.json();
    setProducts(data.products || []);
    setForecast(data.forecast || []);
    if (data.products?.[0] && !tx.product_id) {
      setTx((prev) => ({ ...prev, product_id: data.products[0].id }));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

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
        <p className="text-xs font-bold uppercase tracking-wider text-[#A85534]">Modul 03 • Penghitung Stok & Perkiraan Penjualan</p>
        <h1 className="mt-1 text-2xl font-extrabold">Stok Terpadu & Prediksi 7 Hari ke Depan</h1>
        <p className="text-sm text-[#1E2723]/70">
          Satukan catatan kasir, Shopee, dan Tokopedia supaya sistem otomatis menghitung kebutuhan belanja stok minggu depan.
        </p>
      </div>

      {msg && <div className="rounded-xl bg-[#E5EDE9] px-4 py-3 text-xs font-bold text-[#2D4036]">{msg}</div>}
      {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{error}</div>}

      {/* Kotak AI Pembaca Catatan Jualan Bebas */}
      <div className="rounded-2xl bg-[#1E2723] p-5 text-white">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D8A47F]">
          <Sparkles className="h-4 w-4" /> AI Pencatat Transaksi Otomatis (Cukup Ketik / Tempel Catatan Bebas)
        </div>
        <p className="mt-1 text-xs text-[#E5EDE9]/80">
          Malas input satu per satu? Tulis saja laporan jualan harian seperti chat biasa—AI otomatis mencocokkan produk, memotong stok, dan menghitung profit.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={aiNote}
            onChange={(e) => setAiNote(e.target.value)}
            placeholder="Contoh: Hari ini laku Es Kopi Susu 8 cup kasir, Matcha 2 cup Shopee..."
            className="flex-1 rounded-xl bg-white/10 px-4 py-2.5 text-xs text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-[#D8A47F]"
          />
          <button
            type="button"
            onClick={handleAiParseNote}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A85534] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#91472A] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Rapikan dengan AI
          </button>
        </div>
      </div>

      {/* Tabel Prediksi Stok */}
      <div className="overflow-x-auto rounded-2xl border border-[#1E2723]/10 bg-white p-5">
        <h2 className="mb-4 text-base font-extrabold">Analisis & Prediksi Kebutuhan Stok</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-neutral-500">
              <th className="py-2.5">SKU & Produk</th>
              <th className="py-2.5">Stok Sekarang</th>
              <th className="py-2.5">Laku 14 Hari</th>
              <th className="py-2.5">Perkiraan 7 Hari</th>
              <th className="py-2.5">Saran Beli</th>
              <th className="py-2.5">Status</th>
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
                <td className="py-3 font-extrabold text-[#A85534]">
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
                        : "bg-[#E5EDE9] text-[#2D4036]"
                    }`}
                  >
                    {row.stock_status.replace("_", " ")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3 Form Aksi: Catat Jualan, Tambah Produk, Impor CSV */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Catat Transaksi Cepat */}
        <form onSubmit={handleRecordTx} className="space-y-3 rounded-2xl border border-[#1E2723]/10 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold">
            <ShoppingCart className="h-4 w-4 text-[#A85534]" /> Catat Penjualan Cepat
          </h3>
          <select
            value={tx.product_id}
            onChange={(e) => setTx({ ...tx, product_id: e.target.value })}
            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs"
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
            className="w-full rounded-xl bg-[#1E2723] py-2.5 text-xs font-bold text-white hover:bg-[#2D4036]"
          >
            Simpan Transaksi
          </button>
        </form>

        {/* Tambah Produk */}
        <form onSubmit={handleAddProduct} className="space-y-3 rounded-2xl border border-[#1E2723]/10 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold">
            <Plus className="h-4 w-4 text-[#2D4036]" /> Tambah Produk Baru
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              value={newProd.sku}
              onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
              placeholder="SKU (mis: SDW-005)"
              className="rounded-xl border border-neutral-300 px-3 py-2 text-xs"
            />
            <input
              required
              value={newProd.unit}
              onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
              placeholder="Satuan (cup/pcs)"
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
              placeholder="Harga Jual"
              className="rounded-xl border border-neutral-300 px-2.5 py-2 text-xs"
            />
            <input
              type="number"
              value={newProd.stock_qty}
              onChange={(e) => setNewProd({ ...newProd, stock_qty: e.target.value })}
              placeholder="Stok Awal"
              className="rounded-xl border border-neutral-300 px-2.5 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#2D4036] py-2.5 text-xs font-bold text-white hover:bg-[#1E2723]"
          >
            Tambah ke Katalog
          </button>
        </form>

        {/* Impor CSV Marketplace / Kasir */}
        <div className="space-y-3 rounded-2xl border border-[#1E2723]/10 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold">
            <Upload className="h-4 w-4 text-[#A85534]" /> Impor CSV Kasir / Shopee / Tokopedia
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A85534] py-2.5 text-xs font-bold text-white hover:bg-[#91472A]"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Impor & Hitung Ulang Prediksi
          </button>
        </div>
      </div>
    </div>
  );
}
