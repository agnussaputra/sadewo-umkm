"use client";

import { useState } from "react";
import {
  Camera,
  Upload,
  Loader2,
  CheckCircle2,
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


function compressImageFile(file: File, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function QuickReceiptScanner({ receiptExample, onSaved }: Props) {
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
    setError("");
    setSuccessMsg("");
    setItems([]);
    try {
      const dataUrl = await compressImageFile(file, 1280, 0.82);
      setPreview(dataUrl);
      await scanPhoto(dataUrl);
    } catch {
      setError("Gagal memproses file foto. Coba pilih foto lain.");
    }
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
      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        setError(`Server mengembalikan respons tak terduga (HTTP ${res.status}). Coba foto ulang atau periksa GEMINI_API_KEY di Vercel.`);
        return;
      }
      if (!res.ok) {
        setError(String(data.error || `Gagal membaca foto nota (HTTP ${res.status})`));
      } else {
        setItems((data.items as ScannedReceiptItem[]) || []);
        setSummary(String(data.summary || "Rincian nota berhasil dibaca."));
        setEngine(String(data.aiEngine || "Vision AI"));
        if (autoSave && Number(data.savedCount || 0) > 0) {
          setSuccessMsg(
            `Tersimpan otomatis: ${Number(data.updatedCount || 0)} stok ditambah & ${Number(data.createdCount || 0)} barang baru masuk.`
          );
          if (onSaved) onSaved();
        }
      }
    } catch {
      setError("Gagal terhubung ke server AI. Pastikan koneksi internet aktif.");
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
          data.message || `${data.savedCount} barang dari nota berhasil ditambahkan ke stok.`
        );
        setItems([]);
        if (onSaved) onSaved();
      }
    } catch {
      setError("Gagal menyimpan stok. Silakan coba lagi.");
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
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#111827] leading-tight">
            Catat Stok dari Nota
          </h2>
          <p className="mt-1 text-xs text-[#6B7280] max-w-xl">
            {receiptExample ||
              "Foto struk belanja dari warung atau agen. Sistem membaca item, jumlah, dan modal lalu memperbarui stok otomatis."}
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#6B7280] cursor-pointer shrink-0 select-none">
          <input
            type="checkbox"
            checked={autoSave}
            onChange={(e) => setAutoSave(e.target.checked)}
            className="h-4 w-4 rounded border-[#D1D5DB] text-[#00B14F] focus:ring-[#00B14F]"
          />
          Simpan otomatis
        </label>
      </div>

      {/* Apple / Stripe Style Dark Viewfinder Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#181817] p-6 text-white">
        <span className="pointer-events-none absolute top-4 left-4 h-4 w-4 border-t-2 border-l-2 border-white/70 rounded-tl-xs" />
        <span className="pointer-events-none absolute top-4 right-4 h-4 w-4 border-t-2 border-r-2 border-white/70 rounded-tr-xs" />
        <span className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b-2 border-l-2 border-white/70 rounded-bl-xs" />
        <span className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 border-b-2 border-r-2 border-white/70 rounded-br-xs" />

        <div className="py-4 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
            <Camera className="h-6 w-6 text-white" strokeWidth={1.6} />
          </div>
          <div>
            <p className="text-sm font-semibold">Arahkan kamera ke nota belanja</p>
            <p className="mt-0.5 text-[11px] text-white/60">
              Mendukung nota tulisan tangan warung maupun struk print kasir
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center max-w-md mx-auto">
            <label className="cursor-pointer flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#111827] hover:bg-[#F1F5F9] transition">
              <Camera className="h-3.5 w-3.5" />
              Buka Kamera
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
            <label className="cursor-pointer flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 hover:bg-white/20 px-4 py-2.5 text-xs font-semibold text-white transition">
              <Upload className="h-3.5 w-3.5" />
              Pilih dari Galeri
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl bg-[#ECFDF3] border border-[#C6DEC9] px-4 py-3 text-xs font-semibold text-[#00B14F] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {scanning && (
        <div className="rounded-2xl bg-white hairline p-6 text-center space-y-2.5">
          <Loader2 className="h-6 w-6 animate-spin text-[#111827] mx-auto" />
          <p className="text-xs font-semibold text-[#111827]">Membaca rincian barang pada nota...</p>
          <p className="text-[11px] text-[#6B7280]">Mencocokkan otomatis dengan persediaan toko.</p>
        </div>
      )}

      {!scanning && items.length > 0 && (
        <div className="rounded-2xl bg-white hairline overflow-hidden">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E5E7EB] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {preview && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={preview} alt="Nota" className="h-9 w-9 rounded-lg object-cover hairline shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111827] truncate">{summary}</p>
                {engine && <p className="text-[10px] text-[#6B7280]">{engine}</p>}
              </div>
            </div>
            {preview && (
              <button
                type="button"
                onClick={() => scanPhoto(preview)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B7280] hover:text-[#111827] shrink-0"
              >
                <RefreshCw className="h-3 w-3" /> Ulangi
              </button>
            )}
          </div>

          <div className="divide-y divide-[#F1F5F9]">
            {items.map((it, idx) => (
              <div key={idx} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="text"
                    value={it.name}
                    onChange={(e) => updateItemField(idx, "name", e.target.value)}
                    className="w-full text-xs font-bold text-[#111827] bg-transparent border-b border-transparent focus:border-[#111827] outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B7280] tabular-nums">
                    <label className="inline-flex items-center gap-1">
                      Qty:
                      <input
                        type="number"
                        min={1}
                        value={it.stock_qty}
                        onChange={(e) => updateItemField(idx, "stock_qty", Number(e.target.value))}
                        className="w-14 rounded-md hairline bg-[#F8FAFC] px-1.5 py-0.5 text-xs font-semibold text-[#111827]"
                      />
                      <span>{it.unit}</span>
                    </label>
                    <span>·</span>
                    <span>Modal {formatRupiah(it.cost_price)}</span>
                    <span>·</span>
                    <span className="text-[#00B14F] font-semibold">Jual {formatRupiah(it.sell_price)}</span>
                  </div>
                </div>

                <div className="text-right shrink-0 flex items-center gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#00B14F] tabular-nums">
                      +{it.stock_qty} {it.unit}
                    </p>
                    <p className="text-[10px] text-[#6B7280]">
                      {it.action === "update" ? `Stok jadi ${it.newStock}` : "Barang baru"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1.5 rounded-lg text-[#6B7280] hover:text-red-700 hover:bg-red-50"
                    aria-label="Hapus item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-[#F8FAFC] border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={handleConfirmSave}
              disabled={saving}
              className="w-full rounded-xl bg-[#00B14F] hover:bg-[#009944] py-3 text-xs font-semibold text-white flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Memperbarui stok toko..." : `Simpan & Perbarui ${items.length} Barang ke Stok`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
