"use client";

import { useState } from "react";
import { Upload, Download, CheckCircle2, Loader2, Sparkles, FileSpreadsheet, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface Props {
  onImported: () => void;
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function detectDelimiter(headerLine: string): string {
  const counts = [
    { d: ";", c: (headerLine.match(/;/g) || []).length },
    { d: ",", c: (headerLine.match(/,/g) || []).length },
    { d: "\t", c: (headerLine.match(/\t/g) || []).length },
  ];
  counts.sort((a, b) => b.c - a.c);
  return counts[0].c > 0 ? counts[0].d : ",";
}

function parseRupiahNumber(raw: string): number {
  if (!raw) return 0;
  let cleaned = raw.replace(/rp/gi, "").replace(/\s+/g, "").trim();
  // Handle Indonesian decimal like 25.000,00 or 25.000
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, "").replace(/,\d+$/, "");
  } else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(cleaned)) {
    cleaned = cleaned.replace(/,/g, "").replace(/\.\d+$/, "");
  } else {
    cleaned = cleaned.replace(/[^0-9]/g, "");
  }
  return Math.max(0, parseInt(cleaned, 10) || 0);
}

function autoMatchColumn(headers: string[], keywords: string[]): number {
  const lower = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  for (const kw of keywords) {
    const idx = lower.findIndex((h) => h === kw || h.includes(kw));
    if (idx !== -1) return idx;
  }
  return -1;
}

export default function SmartCsvProductImporter({ onImported }: Props) {
  const [fileName, setFileName] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);

  const [colName, setColName] = useState<number>(-1);
  const [colPrice, setColPrice] = useState<number>(-1);
  const [colCost, setColCost] = useState<number>(-1);
  const [colStock, setColStock] = useState<number>(-1);
  const [colCat, setColCat] = useState<number>(-1);
  const [colUnit, setColUnit] = useState<number>(-1);
  const [colImage, setColImage] = useState<number>(-1);

  const [importing, setImporting] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    setMsg("");
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").replace(/^\uFEFF/, "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        setErr("File CSV minimal harus punya 1 baris judul kolom dan 1 baris data produk.");
        return;
      }

      const delim = detectDelimiter(lines[0]);
      const parsedHeaders = parseCsvLine(lines[0], delim);
      const parsedRows = lines
        .slice(1)
        .map((l) => parseCsvLine(l, delim))
        .filter((r) => r.some((cell) => cell.trim() !== ""));

      setHeaders(parsedHeaders);
      setRows(parsedRows);

      // Smart auto-detection for Shopee, Tokopedia, Kasir Pintar, Moka, & custom Excel CSVs
      const idxName = autoMatchColumn(parsedHeaders, [
        "namaproduk",
        "productname",
        "nama",
        "produk",
        "menu",
        "item",
        "barang",
        "title",
        "name",
      ]);
      const idxPrice = autoMatchColumn(parsedHeaders, [
        "hargajual",
        "sellprice",
        "harga",
        "price",
        "jual",
        "hargasatuan",
        "tarif",
      ]);
      const idxCost = autoMatchColumn(parsedHeaders, [
        "hargamodal",
        "modal",
        "hpp",
        "costprice",
        "cost",
        "hargabeli",
        "beli",
      ]);
      const idxStock = autoMatchColumn(parsedHeaders, [
        "stok",
        "stockqty",
        "stock",
        "qty",
        "jumlah",
        "persediaan",
        "sisa",
      ]);
      const idxCat = autoMatchColumn(parsedHeaders, ["kategori", "category", "jenis", "grup", "group", "tipe"]);
      const idxUnit = autoMatchColumn(parsedHeaders, ["satuan", "unit", "uom", "kemasan"]);
      const idxImage = autoMatchColumn(parsedHeaders, ["imageurl", "linkgambar", "urlgambar", "gambar", "foto", "image", "photo", "thumbnail"]);

      setColName(idxName >= 0 ? idxName : 0);
      setColPrice(idxPrice >= 0 ? idxPrice : parsedHeaders.length > 1 ? 1 : -1);
      setColCost(idxCost);
      setColStock(idxStock);
      setColCat(idxCat);
      setColUnit(idxUnit);
      setColImage(idxImage);
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  }

  function handleDownloadTemplate() {
    const csv =
      "\uFEFFnama_produk,kategori,harga_modal,harga_jual,stok,satuan,link_foto\n" +
      "Es Kopi Susu Gula Aren,Minuman,9000,18000,30,cup,\n" +
      "Roti Bakar Coklat Keju,Makanan,10000,20000,20,porsi,\n" +
      "Croissant Butter,Pastry,12000,24000,15,pcs,\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-produk-etalase-sadewo.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport() {
    if (colName < 0 || rows.length === 0) {
      setErr("Pilih minimal kolom Nama Produk terlebih dahulu.");
      return;
    }
    setImporting(true);
    setErr("");
    setMsg("");
    try {
      const items = rows
        .map((r) => ({
          name: r[colName] || "",
          sellPrice: colPrice >= 0 ? parseRupiahNumber(r[colPrice] || "") : 0,
          costPrice: colCost >= 0 ? parseRupiahNumber(r[colCost] || "") : 0,
          stockQty: colStock >= 0 ? parseRupiahNumber(r[colStock] || "") : 10,
          category: colCat >= 0 ? r[colCat] || "Umum" : "Umum",
          unit: colUnit >= 0 ? r[colUnit] || "pcs" : "pcs",
          imageUrl: colImage >= 0 ? r[colImage] || "" : "",
        }))
        .filter((it) => it.name.trim().length > 0);

      const res = await fetch("/api/inventory/import-products-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const d = await res.json();
      if (!res.ok) {
        setErr(d.error || "Gagal mengimpor produk CSV");
      } else {
        setMsg(d.message || "Produk berhasil masuk ke Etalase!");
        setHeaders([]);
        setRows([]);
        setFileName("");
        onImported();
      }
    } finally {
      setImporting(false);
    }
  }

  const previewRows = rows.slice(0, 3);

  return (
    <div className="rounded-3xl border border-[#00B14F]/30 bg-white p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#00883D]">
            <Sparkles className="h-3 w-3" /> AUTO-DETEKSI KOLOM CSV
          </span>
          <h2 className="mt-1.5 text-sm sm:text-base font-extrabold text-[#111827] flex items-center gap-1.5">
            <FileSpreadsheet className="h-4 w-4 text-[#00B14F]" />
            Import Produk Massal ke Etalase via CSV / Excel
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Sudah punya file CSV dari Excel, Shopee, Tokopedia, atau kasir lain? Langsung upload—sistem otomatis menyesuaikan kolomnya!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F6F8] hover:bg-[#E5E7EB] px-3 py-2 text-xs font-bold text-[#111827] transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#00B14F]" />
            Template CSV
          </button>
          <label className="shimmer-btn inline-flex items-center gap-1.5 rounded-xl bg-[#00B14F] hover:bg-[#009944] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            Upload File CSV
            <input type="file" accept=".csv,.txt,text/csv" onChange={handleFileChange} className="hidden" />
          </label>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] px-3.5 py-2.5 text-xs font-bold text-[#00883D] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
          {err}
        </div>
      )}

      {/* Smart Column Matcher Preview */}
      {headers.length > 0 && rows.length > 0 && (
        <div className="rounded-2xl bg-[#F4F6F8] border border-[#E5E7EB] p-4 space-y-3.5 animate-fade-up">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#111827]">
              📄 {fileName} — <span className="text-[#00883D]">{rows.length} produk terdeteksi</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setHeaders([]);
                setRows([]);
                setFileName("");
              }}
              className="text-xs font-bold text-[#6B7280] hover:text-[#111827] inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" /> Batal
            </button>
          </div>

          <p className="text-[11px] text-[#4B5563]">
            Kolom sudah dicocokkan otomatis. Jika ada yang belum pas, tinggal ubah pilihannya di bawah:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            {[
              { label: "Nama Produk *", val: colName, set: setColName },
              { label: "Harga Jual", val: colPrice, set: setColPrice },
              { label: "Harga Modal (Opsional)", val: colCost, set: setColCost },
              { label: "Stok (Default 10)", val: colStock, set: setColStock },
              { label: "Kategori (Opsional)", val: colCat, set: setColCat },
              { label: "Satuan (Default pcs)", val: colUnit, set: setColUnit },
              { label: "Link Foto (Opsional)", val: colImage, set: setColImage },
            ].map((field) => (
              <div key={field.label}>
                <label className="block text-[10.5px] font-bold text-[#374151] mb-1">{field.label}</label>
                <select
                  value={field.val}
                  onChange={(e) => field.set(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs font-semibold text-[#111827] outline-none focus:border-[#00B14F]"
                >
                  <option value={-1}>-- Tidak Ada / Otomatis --</option>
                  {headers.map((h, i) => (
                    <option key={i} value={i}>
                      {h || `Kolom ${i + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* 3-Row Live Preview */}
          <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-[#F8FAFC] border-b border-[#E5E7EB] text-[#6B7280]">
                <tr>
                  <th className="px-3 py-2">Nama Produk</th>
                  <th className="px-3 py-2">Harga Jual</th>
                  <th className="px-3 py-2">Stok</th>
                  <th className="px-3 py-2">Kategori</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {previewRows.map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 font-bold text-[#111827]">{colName >= 0 ? r[colName] : "-"}</td>
                    <td className="px-3 py-2 font-semibold text-[#00883D] tabular-nums">
                      {colPrice >= 0 ? formatRupiah(parseRupiahNumber(r[colPrice] || "")) : "Rp 0"}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {colStock >= 0 ? parseRupiahNumber(r[colStock] || "") : 10}{" "}
                      {colUnit >= 0 && r[colUnit] ? r[colUnit] : "pcs"}
                    </td>
                    <td className="px-3 py-2 text-[#6B7280]">{colCat >= 0 && r[colCat] ? r[colCat] : "Umum"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            disabled={importing}
            onClick={handleImport}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B14F] hover:bg-[#009944] py-3 text-xs font-extrabold text-white shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {importing
              ? "Memasukkan ke Etalase & Stok..."
              : `Masukkan Semua ${rows.length} Produk ke Etalase & Stok`}
          </button>
        </div>
      )}
    </div>
  );
}
