"use client";

import { useEffect, useState } from "react";
import { Store, Save, Loader2, CheckCircle2 } from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";

export default function PengaturanPage() {
  const { user, setSessionData } = useSadewoStore();
  const [form, setForm] = useState({
    name: "",
    category: "kuliner",
    city: "",
    whatsapp_number: "",
    wa_auto_reply_enabled: true,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/store")
      .then((r) => r.json())
      .then((d) => {
        if (d.store) {
          setForm({
            name: d.store.name || "",
            category: d.store.category || "kuliner",
            city: d.store.city || "",
            whatsapp_number: d.store.whatsapp_number || "",
            wa_auto_reply_enabled: Boolean(d.store.wa_auto_reply_enabled),
          });
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setError("");
    try {
      const res = await fetch("/api/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Gagal menyimpan profil");
      else {
        setMsg(data.message);
        if (data.store && user) setSessionData(user, data.store);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Pengaturan Usaha UMKM</p>
        <h1 className="mt-1 text-2xl font-extrabold">Profil Toko & Otomasi AI</h1>
        <p className="text-xs text-slate-900/70 sm:text-sm">
          Sesuaikan nama usaha, bidang UMKM, dan nomor WhatsApp agar semua iklan & balasan AI memakai identitas toko kamu.
        </p>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{error}</div>}

      <form onSubmit={handleSave} className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6">
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <Store className="h-4 w-4 text-emerald-700" /> Identitas Usaha
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">Nama Toko / UMKM</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Contoh: Toko Baju Berkah / Warung Makan Ibu Siti"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">Bidang Usaha</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="kuliner">Kuliner / Kedai / Katering</option>
              <option value="ritel">Ritel / Warung / Kelontong</option>
              <option value="fesyen">Fesyen / Pakaian / Konveksi</option>
              <option value="jasa">Jasa / Laundry / Bengkel</option>
              <option value="lainnya">UMKM Lainnya</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Kota / Daerah</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Contoh: Tangerang Selatan"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">Nomor WhatsApp Usaha</label>
          <input
            value={form.whatsapp_number}
            onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
            placeholder="0812xxxxxxxx"
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <label className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 cursor-pointer">
          <div>
            <p className="text-sm font-bold">Aktifkan Asisten Balas Chat WA 24 Jam</p>
            <p className="text-xs text-neutral-600">AI siap menjawab pertanyaan harga dan stok secara otomatis.</p>
          </div>
          <input
            type="checkbox"
            checked={form.wa_auto_reply_enabled}
            onChange={(e) => setForm({ ...form, wa_auto_reply_enabled: e.target.checked })}
            className="h-5 w-5 accent-[#2B3F35]"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 text-sm font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Simpan Pengaturan Toko
        </button>
      </form>
    </div>
  );
}
