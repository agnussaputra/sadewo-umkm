"use client";

import { useState } from "react";
import {
  Camera,
  Upload,
  Loader2,
  CheckCircle2,
  Sparkles,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface ScannedReceiptItem {
  name: string;
  category: string;
  cost_price: number;
  sell_price: number;
  stock_qty: number;
  unit: string;
  action?: "update" | "create";
  existingProductId?: string | null;
  existingProductName?: string | null;
  previousStock?: number;
  newStock?: number;
}

interface Props {
  receiptExample?: string;
  onSaved?: () => void;
  compact?: boolean;
}

export default function QuickReceiptScanner({ receiptExample, onSaved, compact = false }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autoSave, setAutoSave] = useState(false);
  const [items, setItems] = useState<ScannedReceiptItem[]>([]);
  const [summary, setSummary] = useState("");
  const [engine, setEngine] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState("");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 7 * 1024 * 1024) {
      setError("Ukuran foto maksimal 7 MB ya.");
      return;
    }
    setError("");
    setSuccessMsg("");
    setItems([]);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      setPreview(dataUrl);
      await scanPhoto(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function scanPhoto(dataUrl: string) {
    setScanning(true);
    setError("");
    try {
      const res = await fetch("/api/inventory/ai-scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: dataUrl, saveNow: autoSave }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membaca foto nota");
      } else {
        setItems(data.items || []);
        setSummary(data.summary || "Nota berhasil dibaca!");
        setEngine(data.aiEngine || "SADEWO Vision AI");
        if (autoSave && data.savedCount > 0) {
          setSuccessMsg(
            `Otomatis tersimpan! ${data.updatedCount || 0} stok lama ditambah & ${data.createdCount || 0} barang baru masuk.`
          );
          if (onSaved) onSaved();
        }
      }
    } catch {
      setError("Gagal terhubung ke server AI. Pastikan internet aktif.");
    } finally {
      setScanning(false);
    }
  }

  async function handleConfirmSave() {
    if (items.length === 0) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/inventory/ai-scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, saveNow: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan ke stok toko");
      } else {
        setSuccessMsg(
          data.message || `Berhasil! ${data.savedCount} barang di nota sudah masuk ke stok tokomu.`
        );
        setItems([]);
        if (onSaved) onSaved();
      }
    } catch {
      setError("Gagal menyimpan stok. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  function updateItemField(idx: number, field: keyof ScannedReceiptItem, val: string | number) {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== idx) return it;
        const updated = { ...it, [field]: val };
        if (field === "stock_qty") {
          const q = Math.max(1, Number(val) || 1);
          updated.stock_qty = q;
          updated.newStock = (it.previousStock || 0) + q;
        }
        return updated;
      })
    );
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50/35 to-white p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
            <Camera className="h-3.5 w-3.5" />
            AUTO-STOK DARI FOTO NOTA (TANPA RIBET DATABASE)
          </div>
          <h2 className={`mt-2 font-extrabold text-slate-900 ${compact ? "text-lg" : "text-xl"}`}>
            Foto Nota Belanja → Stok Langsung Update Otomatis
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {receiptExample ||
              "Habis beli minyak goreng, gula, atau bahan di warung/agen? Tinggal foto notanya — AI langsung baca & tambah stok tokomu!"}
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer shrink-0 select-none">
          <input
            type="checkbox"
            checked={autoSave}
            onChange={(e) => setAutoSave(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
          Langsung simpan tanpa konfirmasi
        </label>
      </div>

      {/* Big Friendly Camera / Upload Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="cursor-pointer flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-4 font-extrabold text-sm shadow-sm transition">
          <Camera className="h-5 w-5" />
          Ambil Foto Nota (Kamera HP)
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
        <label className="cursor-pointer flex items-center justify-center gap-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-4 font-bold text-sm shadow-sm transition">
          <Upload className="h-5 w-5 text-emerald-400" />
          Pilih Foto Nota dari Galeri
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3.5 text-sm font-bold text-emerald-800 flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Scanning Loading State */}
      {scanning && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-2.5">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600 mx-auto" />
          <p className="text-sm font-bold text-slate-900">AI sedang membaca tulisan di nota belanjamu...</p>
          <p className="text-xs text-slate-500">
            Mencocokkan otomatis dengan daftar barang tokomu agar stok langsung bertambah.
          </p>
        </div>
      )}

      {/* Scanned Items Friendly Review Cards */}
      {!scanning && items.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {preview && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={preview}
                  alt="Preview nota"
                  className="h-11 w-11 rounded-xl object-cover border border-slate-200"
                />
              )}
              <div>
                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                  {summary}
                </p>
                {engine && <p className="text-[11px] text-slate-500">Dibaca oleh {engine}</p>}
              </div>
            </div>
            {preview && (
              <button
                type="button"
                onClick={() => scanPhoto(preview)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Baca Ulang
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
              >
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        it.action === "update"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-sky-100 text-sky-800"
                      }`}
                    >
                      {it.action === "update"
                        ? `TAMBAH STOK (+${it.stock_qty} → Jadi ${it.newStock})`
                        : "BARANG BARU (AUTO-MASUK)"}
                    </span>
                    {it.existingProductName && (
                      <span className="text-[11px] text-slate-500">
                        Cocok dengan: <strong>{it.existingProductName}</strong>
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={it.name}
                    onChange={(e) => updateItemField(idx, "name", e.target.value)}
                    className="w-full font-bold text-sm text-slate-900 bg-transparent border-b border-transparent focus:border-emerald-500 outline-none py-0.5"
                  />
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <label className="inline-flex items-center gap-1">
                      Jumlah:
                      <input
                        type="number"
                        min={1}
                        value={it.stock_qty}
                        onChange={(e) => updateItemField(idx, "stock_qty", Number(e.target.value))}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-slate-900"
                      />
                      <span>{it.unit}</span>
                    </label>
                    <span>•</span>
                    <span>Modal: {formatRupiah(it.cost_price)}</span>
                    <span>•</span>
                    <span className="text-emerald-700 font-semibold">
                      Saran Jual: {formatRupiah(it.sell_price)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="self-end sm:self-center p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50"
                  title="Hapus baris"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleConfirmSave}
            disabled={saving}
            className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menyimpan & Mengupdate Stok Toko...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Konfirmasi & Update {items.length} Barang ke Stok Toko Sekarang
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
