"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Send, UserPlus, Bot, ExternalLink, Loader2 } from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface CustomerRow {
  id: string;
  name: string;
  whatsapp_number: string;
  segment: string;
  total_orders: number;
  total_spent: string;
}

export default function WhatsAppPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [filterSeg, setFilterSeg] = useState("semua");
  const [promoMsg, setPromoMsg] = useState(
    "Halo Kak {nama}! Spesial hari ini di toko kami ada promo menarik untuk menu favorit kamu. Yuk pesan lewat WA sebelum kehabisan!"
  );

  // Form tambah pelanggan
  const [newCust, setNewCust] = useState({ name: "", whatsapp_number: "", segment: "baru" });

  // Simulator AI Auto-Reply 24 jam
  const [chatInput, setChatInput] = useState("Kak, Es Kopi Susu Gula Aren masih ada? Harganya berapa?");
  const [chatHistory, setChatHistory] = useState<{ from: "buyer" | "bot"; text: string; via?: string }[]>([]);
  const [simLoading, setSimLoading] = useState(false);

  async function loadData() {
    const res = await fetch("/api/whatsapp");
    const data = await res.json();
    setCustomers(data.customers || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCust),
    });
    setNewCust({ name: "", whatsapp_number: "", segment: "baru" });
    loadData();
  }

  async function handleSimulate(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatHistory((prev) => [...prev, { from: "buyer", text: msg }]);
    setChatInput("");
    setSimLoading(true);
    try {
      const res = await fetch("/api/whatsapp/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      setChatHistory((prev) => [
        ...prev,
        { from: "bot", text: data.reply || data.error || "Gagal membalas", via: data.poweredBy },
      ]);
    } finally {
      setSimLoading(false);
    }
  }

  const filtered = filterSeg === "semua" ? customers : customers.filter((c) => c.segment === filterSeg);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#A85534]">Modul 04 • Pengirim Promo & Balas Chat WA Otomatis</p>
        <h1 className="mt-1 text-2xl font-extrabold">CRM Pelanggan & Asisten WhatsApp 24 Jam</h1>
        <p className="text-sm text-[#1E2723]/70">
          Kelompokkan pembeli, kirim pesan promo langsung ke WhatsApp mereka, dan uji bot AI penjawab harga & stok.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Kiri: Segmen Pelanggan & Kirim Promo */}
        <div className="space-y-4 rounded-2xl border border-[#1E2723]/10 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <MessageCircle className="h-4 w-4 text-[#2D4036]" /> Kirim Promo per Segmen
            </h2>
            <select
              value={filterSeg}
              onChange={(e) => setFilterSeg(e.target.value)}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value="semua">Semua Pembeli ({customers.length})</option>
              <option value="baru">Pembeli Baru</option>
              <option value="langganan">Langganan</option>
              <option value="tidak_aktif">Lama Tidak Belanja</option>
              <option value="vip">VIP</option>
            </select>
          </div>

          <textarea
            rows={3}
            value={promoMsg}
            onChange={(e) => setPromoMsg(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 p-3 text-xs"
          />

          <div className="space-y-2">
            {filtered.map((c) => {
              const personalText = promoMsg.replace("{nama}", c.name);
              const waLink = `https://wa.me/${c.whatsapp_number}?text=${encodeURIComponent(personalText)}`;
              return (
                <div key={c.id} className="flex items-center justify-between rounded-xl bg-[#F6F4EF] px-4 py-3">
                  <div>
                    <p className="text-sm font-bold">
                      {c.name}{" "}
                      <span className="ml-1 rounded-full bg-[#E5EDE9] px-2 py-0.5 text-[10px] uppercase text-[#2D4036]">
                        {c.segment}
                      </span>
                    </p>
                    <p className="text-xs text-neutral-500">
                      {c.whatsapp_number} • {c.total_orders}x beli ({formatRupiah(c.total_spent)})
                    </p>
                  </div>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2D4036] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E2723]"
                  >
                    Kirim WA <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              );
            })}
          </div>

          {/* Tambah Kontak Cepat */}
          <form onSubmit={handleAddCustomer} className="grid gap-2 border-t pt-4 sm:grid-cols-4">
            <input
              required
              value={newCust.name}
              onChange={(e) => setNewCust({ ...newCust, name: e.target.value })}
              placeholder="Nama"
              className="rounded-lg border border-neutral-300 px-2.5 py-2 text-xs"
            />
            <input
              required
              value={newCust.whatsapp_number}
              onChange={(e) => setNewCust({ ...newCust, whatsapp_number: e.target.value })}
              placeholder="0812xxx"
              className="rounded-lg border border-neutral-300 px-2.5 py-2 text-xs"
            />
            <select
              value={newCust.segment}
              onChange={(e) => setNewCust({ ...newCust, segment: e.target.value })}
              className="rounded-lg border border-neutral-300 bg-white px-2 py-2 text-xs"
            >
              <option value="baru">Baru</option>
              <option value="langganan">Langganan</option>
              <option value="tidak_aktif">Tidak Aktif</option>
              <option value="vip">VIP</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1E2723] px-3 py-2 text-xs font-bold text-white"
            >
              <UserPlus className="h-3.5 w-3.5" /> Tambah
            </button>
          </form>
        </div>

        {/* Kanan: Simulator AI Auto-Reply WA 24 Jam */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#1E2723]/10 bg-white p-6">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <Bot className="h-4 w-4 text-[#A85534]" /> Simulator Balas Chat WA Otomatis (24 Jam)
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              AI membaca langsung daftar produk, harga, dan stok terbaru dari database Supabase toko kamu.
            </p>

            <div className="mt-4 h-72 space-y-3 overflow-y-auto rounded-2xl bg-[#F6F4EF] p-4">
              {chatHistory.length === 0 && (
                <p className="text-center text-xs text-neutral-500 mt-20">
                  Coba ketik pertanyaan pembeli di bawah, misal menanyakan harga atau stok menu.
                </p>
              )}
              {chatHistory.map((m, i) => (
                <div key={i} className={`flex ${m.from === "buyer" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                      m.from === "buyer"
                        ? "bg-[#1E2723] text-white"
                        : "bg-white text-[#1E2723] border border-[#1E2723]/10"
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.via && <p className="mt-1 text-[10px] text-[#A85534] font-semibold">Dibalas otomatis via {m.via}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSimulate} className="mt-4 flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ketik chat seperti pembeli..."
              className="flex-1 rounded-xl border border-neutral-300 px-3.5 py-2.5 text-xs"
            />
            <button
              type="submit"
              disabled={simLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A85534] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#91472A] disabled:opacity-60"
            >
              {simLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Tes Bot
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
