"use client";

import { useEffect, useState } from "react";
import {
  MessageCircle,
  UserPlus,
  Send,
  Bot,
  Sparkles,
  Loader2,
  Copy,
  Check,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  ShieldAlert,
  Wifi,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Trash2,
  PhoneCall,
} from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";
import { useSadewoStore } from "@/store/useSadewoStore";

interface Customer {
  id: string;
  name: string;
  whatsapp_number: string;
  segment: "baru" | "langganan" | "tidak_aktif" | "vip";
  total_orders: number;
  total_spent: string;
  notes?: string;
}

interface Campaign {
  id: string;
  title: string;
  target_segment: string;
  message_template: string;
  recipient_count: number;
  status: string;
  created_at: string;
}

interface WaStatus {
  provider: "fonnte" | "meta_cloud" | "wa_me_direct";
  label: string;
  connected: boolean;
  storeWhatsapp: string;
  storeSlug: string;
  webhookUrl: string;
}

interface DeliveryItem {
  name: string;
  phone: string;
  status: "sent" | "failed" | "ready_wa_me";
  detail: string;
  waUrl: string;
}

const SEGMENTS = [
  { key: "semua", label: "Semua" },
  { key: "baru", label: "Baru" },
  { key: "langganan", label: "Langganan" },
  { key: "tidak_aktif", label: "Lama Tidak Belanja" },
  { key: "vip", label: "VIP" },
] as const;

async function compressImageForServer(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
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
        if (!ctx) return resolve(String(reader.result));
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal membaca gambar"));
    reader.readAsDataURL(file);
  });
}

export default function WhatsAppPage() {
  const { store } = useSadewoStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [confirmDelCustId, setConfirmDelCustId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [waStatus, setWaStatus] = useState<WaStatus | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Add customer form
  const [name, setName] = useState("");
  const [wa, setWa] = useState("");
  const [segment, setSegment] = useState<"baru" | "langganan" | "tidak_aktif" | "vip">("baru");
  const [notes, setNotes] = useState("");
  const [savingCust, setSavingCust] = useState(false);

  // Broadcast & Real Delivery
  const [targetSegment, setTargetSegment] = useState<string>("semua");
  const [campaignTitle, setCampaignTitle] = useState("Promo Spesial Minggu Ini");
  const [messageTemplate, setMessageTemplate] = useState(
    "Halo Kak {nama}! Ada stok segar dan promo spesial hari ini di toko kami. Balas pesan ini atau cek etalase untuk pesan cepat ya!"
  );
  const [draftLoading, setDraftLoading] = useState(false);
  const [sendingWa, setSendingWa] = useState(false);
  const [deliveryQueue, setDeliveryQueue] = useState<DeliveryItem[]>([]);
  const [openedPhones, setOpenedPhones] = useState<Record<string, boolean>>({});
  const [testSending, setTestSending] = useState(false);
  const [notice, setNotice] = useState("");

  // AI Penyelamat Chat WA (Closing Assistant)
  const [closingChatText, setClosingChatText] = useState("");
  const [closingImage, setClosingImage] = useState<string | null>(null);
  const [closingLoading, setClosingLoading] = useState(false);
  const [closingResult, setClosingResult] = useState<{
    diagnosis?: string;
    replies?: { style: string; text: string }[];
  } | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Uji Otak Bot 24 Jam
  const [simInput, setSimInput] = useState("");
  const [simLoading, setSimLoading] = useState(false);
  const [simLog, setSimLog] = useState<{ from: "buyer" | "bot"; text: string }[]>([
    {
      from: "bot",
      text: "Halo! Ini pratinjau otak Webhook WA 24 Jam yang membaca stok asli database kamu. Coba tanya ketersediaan produk!",
    },
  ]);

  async function loadAll() {
    const [crmRes, statusRes] = await Promise.all([
      fetch("/api/whatsapp").then((r) => r.json()).catch(() => ({})),
      fetch("/api/whatsapp/send").then((r) => r.json()).catch(() => null),
    ]);
    setCustomers(crmRes.customers || []);
    setCampaigns(crmRes.campaigns || []);
    if (statusRes && statusRes.provider) {
      setWaStatus(statusRes);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const filteredCustomers =
    targetSegment === "semua"
      ? customers
      : customers.filter((c) => c.segment === targetSegment);


  async function handleDeleteCustomer(id: string) {
    try {
      const res = await fetch(`/api/whatsapp?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setCustomers((prev) => prev.filter((c) => c.id !== id));
        setConfirmDelCustId(null);
      }
    } catch {
      // ignore
    }
  }

  async function handleAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    setSavingCust(true);
    setNotice("");
    try {
      const res = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, whatsapp_number: wa, segment, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Gagal menyimpan pelanggan");
      } else {
        setName("");
        setWa("");
        setNotes("");
        setNotice(`Pelanggan ${data.customer?.name || name} tersimpan ke CRM WhatsApp.`);
        loadAll();
      }
    } finally {
      setSavingCust(false);
    }
  }

  async function handleAiDraft() {
    setDraftLoading(true);
    setNotice("");
    try {
      const res = await fetch("/api/whatsapp/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segment: targetSegment,
          promoGoal: campaignTitle,
        }),
      });
      const data = await res.json();
      if (data.message) {
        setMessageTemplate(data.message);
      }
    } finally {
      setDraftLoading(false);
    }
  }

  async function handleSendRealWhatsapp() {
    setSendingWa(true);
    setNotice("");
    setDeliveryQueue([]);
    try {
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: campaignTitle,
          segment: targetSegment,
          message: messageTemplate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Gagal mengirim WhatsApp");
      } else {
        setDeliveryQueue(data.results || []);
        if (data.connected) {
          setNotice(
            `Terkirim otomatis via ${data.providerLabel}: ${data.sentCount} dari ${data.totalRecipients} pelanggan berhasil dikirim!`
          );
        } else {
          setNotice(
            `Antrean siap untuk ${data.totalRecipients} pelanggan! Klik tombol "Kirim via WA" pada tiap pelanggan di bawah untuk langsung buka aplikasi WhatsApp.`
          );
        }
        loadAll();
      }
    } finally {
      setSendingWa(false);
    }
  }

  async function handleTestSendSelf() {
    const myWa = waStatus?.storeWhatsapp || store?.whatsapp_number;
    if (!myWa) {
      setNotice("Nomor WhatsApp toko belum diisi di Pengaturan.");
      return;
    }
    setTestSending(true);
    setNotice("");
    try {
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Tes Koneksi WhatsApp SADEWO",
          phone: myWa,
          name: store?.name || "Pemilik Toko",
          message: `Halo ${store?.name || "Pemilik Toko"}! Koneksi WhatsApp CRM SADEWO sudah aktif dan siap melayani pelanggan kamu.`,
        }),
      });
      const data = await res.json();
      const first = data.results?.[0];
      if (data.connected && first?.status === "sent") {
        setNotice(`Tes berhasil! Pesan WhatsApp sudah masuk ke nomor +${first.phone}.`);
      } else if (first?.waUrl) {
        window.open(first.waUrl, "_blank", "noopener,noreferrer");
        setNotice("Membuka WhatsApp untuk uji coba pengiriman langsung.");
      } else {
        setNotice(first?.detail || data.error || "Gagal melakukan tes kirim.");
      }
    } finally {
      setTestSending(false);
    }
  }

  async function handleClosingUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageForServer(file);
      setClosingImage(compressed);
    } catch {
      setNotice("Gagal membaca gambar screenshot.");
    }
  }

  async function handleAnalyzeClosing(e: React.FormEvent) {
    e.preventDefault();
    if (!closingChatText.trim() && !closingImage) return;
    setClosingLoading(true);
    setClosingResult(null);
    try {
      const res = await fetch("/api/whatsapp/closing-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatText: closingChatText,
          imageBase64: closingImage,
        }),
      });
      const data = await res.json();
      setClosingResult(data);
    } finally {
      setClosingLoading(false);
    }
  }

  async function handleSimulateBot(e: React.FormEvent) {
    e.preventDefault();
    if (!simInput.trim() || simLoading) return;
    const msg = simInput.trim();
    setSimInput("");
    setSimLog((prev) => [...prev, { from: "buyer", text: msg }]);
    setSimLoading(true);
    try {
      const res = await fetch("/api/whatsapp/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      setSimLog((prev) => [...prev, { from: "bot", text: data.reply || "Gagal membalas." }]);
    } finally {
      setSimLoading(false);
    }
  }

  function copyWebhookUrl() {
    if (!waStatus?.webhookUrl) return;
    navigator.clipboard.writeText(waStatus.webhookUrl);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 2000);
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Living Emerald Super-App Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 sm:p-6 text-white shadow-lg shadow-[#00B14F]/15 animate-fade-up">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#B8F135]/25 blur-2xl animate-float" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-white/95">
              <span className={`h-2 w-2 rounded-full animate-pulse ${waStatus?.connected ? "bg-[#B8F135]" : "bg-[#FEF08A]"}`} />
              {waStatus?.connected ? "Bot WA 24 Jam Aktif" : "WhatsApp CRM 1-Klik"} • {customers.length} Pelanggan
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-2 tracking-tight">
              WhatsApp CRM &amp; Broadcast
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-xl">
              Kirim promo pelanggan dalam 1 klik, simpan kontak pembeli otomatis, dan aktifkan balasan chat AI 24 jam sesuai stok asli.
            </p>
          </div>

          <button
            onClick={handleTestSendSelf}
            disabled={testSending}
            className="shimmer-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white text-xs font-extrabold text-[#00883D] shadow-md active:scale-95 transition cursor-pointer shrink-0"
          >
            {testSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PhoneCall className="w-3.5 h-3.5" />}
            Tes Kirim ke WA Toko
          </button>
        </div>
      </div>

      {/* Status Koneksi WhatsApp Real + Panduan Hubungkan Otomatis */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                waStatus?.connected ? "bg-[#ECFDF3] text-[#00B14F]" : "bg-[#FEF3C7] text-[#92400E]"
              }`}
            >
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[#111827]">
                  {waStatus?.label || "Memeriksa koneksi WhatsApp..."}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                    waStatus?.connected
                      ? "bg-[#ECFDF3] text-[#00B14F]"
                      : "bg-[#F4F6F8] text-[#4B5563] border border-[#E5E7EB]"
                  }`}
                >
                  {waStatus?.connected ? "Auto-Send & Bot 24 Jam Aktif" : "Mode Direct 1-Klik Aktif"}
                </span>
              </div>
              <p className="text-xs text-[#4B5563] mt-1">
                {waStatus?.connected
                  ? "Pesan broadcast langsung terkirim otomatis dari server, dan chat masuk dari pembeli otomatis dibalas AI sesuai stok."
                  : "Saat ini kamu sudah bisa langsung kirim pesan ke aplikasi WhatsApp asli lewat antrean 1-klik. Untuk kirim massal otomatis & balas chat 24 jam, sambungkan token Fonnte (gratis scan QR WA biasa)."}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowSetupGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00B14F] hover:underline shrink-0 cursor-pointer"
          >
            {showSetupGuide ? "Tutup Panduan" : "Cara Hubungkan WA Otomatis (2 Menit)"}
            {showSetupGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showSetupGuide && (
          <div className="pt-4 border-t border-[#E5E7EB] grid md:grid-cols-2 gap-4 text-xs text-[#3F3E3B]">
            <div className="bg-[#F4F6F8] rounded-xl p-4 space-y-2 border border-[#E5E7EB]">
              <p className="font-bold text-[#111827]">Opsi Paling Praktis: Fonnte (Pakai Nomor WA Biasa)</p>
              <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
                <li>
                  Daftar gratis di <strong>fonnte.com</strong> lalu tambahkan perangkat &amp; scan QR dari WhatsApp HP toko kamu.
                </li>
                <li>
                  Salin <strong>Device Token</strong> dari Fonnte, lalu masukkan ke Vercel Environment Variables dengan nama <code className="bg-white px-1.5 py-0.5 rounded border border-[#E5E7EB]">FONNTE_TOKEN</code> dan klik Redeploy.
                </li>
                <li>
                  Untuk <strong>Bot Balas Otomatis 24 Jam</strong>, tempel URL Webhook di samping ke kolom <em>Webhook URL</em> di pengaturan perangkat Fonnte.
                </li>
              </ol>
            </div>

            <div className="bg-[#F4F6F8] rounded-xl p-4 space-y-3 border border-[#E5E7EB]">
              <p className="font-bold text-[#111827]">URL Webhook Bot 24 Jam (Fonnte &amp; Meta Cloud API)</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-white px-3 py-2 rounded-lg border border-[#E5E7EB] text-[11px] truncate text-[#111827]">
                  {waStatus?.webhookUrl || "https://sadewo-umkm.vercel.app/api/whatsapp/webhook"}
                </code>
                <button
                  onClick={copyWebhookUrl}
                  className="px-3 py-2 rounded-lg bg-[#111827] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedWebhook ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedWebhook ? "Disalin" : "Salin"}
                </button>
              </div>
              <p className="text-[11px] text-[#4B5563] leading-relaxed">
                Setiap pembeli yang chat ke WA toko kamu akan otomatis dicatat ke daftar pelanggan CRM di bawah dan langsung dibalas AI berdasarkan stok produk real-time.
              </p>
            </div>
          </div>
        )}
      </div>

      {notice && (
        <div className="bg-[#ECFDF3] border border-[#BBF7D0] text-[#00B14F] px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Grid Utama: Broadcast CRM Real + Daftar Pelanggan */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Kiri: Composer & Pengiriman WhatsApp Nyata */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl text-[#111827]">Kirim Promo ke WhatsApp</h2>
                <p className="text-xs text-[#4B5563]">
                  Gunakan <code className="bg-[#F4F6F8] px-1 rounded">{"{nama}"}</code> agar nama tiap pelanggan terisi otomatis.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAiDraft}
                disabled={draftLoading}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#ECFDF3] hover:bg-[#ECFDF3] text-[#00B14F] text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                {draftLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Buatkan Teks AI
              </button>
            </div>

            {/* Filter Segmen */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-2">
                Target Segmen Pelanggan
              </label>
              <div className="flex flex-wrap gap-2">
                {SEGMENTS.map((s) => {
                  const count =
                    s.key === "semua"
                      ? customers.length
                      : customers.filter((c) => c.segment === s.key).length;
                  const active = targetSegment === s.key;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setTargetSegment(s.key)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                        active
                          ? "bg-[#00B14F] text-white border-[#00B14F]"
                          : "bg-[#F4F6F8] text-[#3F3E3B] border-[#E5E7EB] hover:border-[#00B14F]"
                      }`}
                    >
                      {s.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">Judul Kampanye</label>
              <input
                type="text"
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] focus:bg-white focus:border-[#00B14F] text-sm text-[#111827] outline-none"
                placeholder="Contoh: Promo Akhir Pekan Sembako"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">Isi Pesan WhatsApp</label>
              <textarea
                rows={4}
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] focus:bg-white focus:border-[#00B14F] text-sm text-[#111827] outline-none leading-relaxed"
              />
            </div>

            <button
              type="button"
              onClick={handleSendRealWhatsapp}
              disabled={sendingWa || filteredCustomers.length === 0}
              className="w-full py-3 px-4 rounded-xl bg-[#00B14F] hover:bg-[#009944] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-40 cursor-pointer"
            >
              {sendingWa ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {waStatus?.connected
                ? `Kirim Otomatis ke ${filteredCustomers.length} Pelanggan via ${waStatus.provider === "fonnte" ? "Fonnte" : "Cloud API"}`
                : `Siapkan & Kirim ke ${filteredCustomers.length} Pelanggan di WhatsApp`}
            </button>

            {/* Antrean Pengiriman Nyata */}
            {deliveryQueue.length > 0 && (
              <div className="pt-4 border-t border-[#E5E7EB] space-y-2.5">
                <p className="text-xs font-bold text-[#111827]">
                  Status &amp; Antrean Pengiriman ({deliveryQueue.length} Pelanggan)
                </p>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {deliveryQueue.map((item, idx) => {
                    const isDone = item.status === "sent" || openedPhones[item.phone];
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F4F6F8] border border-[#E5E7EB]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#111827] truncate">{item.name}</p>
                          <p className="text-[11px] text-[#4B5563] tabular-nums">
                            +{item.phone} • {isDone ? "Terkirim" : item.detail}
                          </p>
                        </div>
                        {item.status === "sent" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF3] text-[#00B14F] text-[11px] font-semibold shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Terkirim
                          </span>
                        ) : (
                          <a
                            href={item.waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpenedPhones((prev) => ({ ...prev, [item.phone]: true }))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 transition-colors ${
                              openedPhones[item.phone]
                                ? "bg-[#ECFDF3] text-[#00B14F]"
                                : "bg-[#25D366] hover:bg-[#1EB958] text-white"
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            {openedPhones[item.phone] ? "Sudah Dibuka" : "Kirim di WA"}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* AI Penyelamat Chat WA (Closing Assistant) */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F4F6F8] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4 text-[#00B14F]" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-[#111827]">AI Penyelamat Chat Closing</h2>
                <p className="text-xs text-[#4B5563]">
                  Pembeli nawar sadis atau cuma read? Tempel chat atau upload screenshot WA, AI buatkan 3 balasan persuasif.
                </p>
              </div>
            </div>

            <form onSubmit={handleAnalyzeClosing} className="space-y-3">
              <textarea
                rows={2}
                value={closingChatText}
                onChange={(e) => setClosingChatText(e.target.value)}
                placeholder='Contoh: "Kok mahal banget kak, di sebelah cuma 30 ribu..."'
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] focus:bg-white focus:border-[#00B14F] text-xs text-[#111827] outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F4F6F8] hover:bg-[#ECEAE4] border border-[#E5E7EB] text-xs font-semibold text-[#111827] cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5 text-[#00B14F]" />
                  {closingImage ? "Screenshot Siap ✓" : "Upload Screenshot Chat"}
                  <input type="file" accept="image/*" onChange={handleClosingUpload} className="hidden" />
                </label>

                <button
                  type="submit"
                  disabled={closingLoading || (!closingChatText.trim() && !closingImage)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111827] hover:bg-[#2B2B29] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  {closingLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Buatkan Balasan Closing
                </button>
              </div>
            </form>

            {closingResult?.replies && (
              <div className="space-y-2.5 pt-2 border-t border-[#E5E7EB]">
                {closingResult.diagnosis && (
                  <p className="text-xs text-[#4B5563] italic">{closingResult.diagnosis}</p>
                )}
                {closingResult.replies.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#F4F6F8] border border-[#E5E7EB] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#00B14F]">{r.style}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(r.text);
                          setCopiedIdx(i);
                          setTimeout(() => setCopiedIdx(null), 1500);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111827] hover:text-[#00B14F] cursor-pointer"
                      >
                        {copiedIdx === i ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedIdx === i ? "Disalin" : "Salin"}
                      </button>
                    </div>
                    <p className="text-xs text-[#111827] leading-relaxed">{r.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Kanan: Database Pelanggan CRM + Uji Otak Bot 24 Jam */}
        <div className="lg:col-span-5 space-y-6">
          {/* Tambah Pelanggan */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#00B14F]" />
              <h2 className="font-serif text-xl text-[#111827]">Tambah Kontak Pelanggan</h2>
            </div>

            <form onSubmit={handleAddCustomer} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama pelanggan"
                  className="px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] focus:bg-white focus:border-[#00B14F] text-xs outline-none"
                />
                <input
                  type="tel"
                  required
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] focus:bg-white focus:border-[#00B14F] text-xs outline-none tabular-nums"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={segment}
                  onChange={(e) => setSegment(e.target.value as Customer["segment"])}
                  className="px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] text-xs outline-none"
                >
                  <option value="baru">Pelanggan Baru</option>
                  <option value="langganan">Langganan</option>
                  <option value="tidak_aktif">Lama Tidak Belanja</option>
                  <option value="vip">VIP</option>
                </select>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan (opsional)"
                  className="px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] focus:bg-white text-xs outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingCust}
                className="w-full py-2.5 rounded-xl bg-[#111827] hover:bg-[#2B2B29] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {savingCust ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                Simpan ke CRM
              </button>
            </form>

            {/* Daftar Pelanggan Real dengan Tombol Chat WA Langsung */}
            <div className="pt-3 border-t border-[#E5E7EB] space-y-2 max-h-72 overflow-y-auto">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                Daftar Pelanggan ({customers.length})
              </p>
              {customers.length === 0 ? (
                <p className="text-xs text-[#6B7280] py-4 text-center">
                  Belum ada pelanggan. Tambahkan di atas atau biarkan otomatis terisi dari Etalase &amp; Webhook WA.
                </p>
              ) : (
                customers.map((c) => {
                  const cleanWa = normalizeWaNumber(c.whatsapp_number);
                  const quickUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
                    `Halo Kak ${c.name}, ada promo spesial hari ini di ${store?.name || "toko kami"}!`
                  )}`;
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F4F6F8] border border-[#E5E7EB]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-[#111827] truncate">{c.name}</p>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#4B5563]">
                            {c.segment}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#4B5563] tabular-nums">
                          +{cleanWa} • {c.total_orders}× order ({formatRupiah(Number(c.total_spent || 0))})
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={quickUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF3] border border-[#E5E7EB] text-[#00B14F] text-[11px] font-semibold"
                        >
                          Chat WA
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                        {confirmDelCustId === c.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomer(c.id)}
                            className="px-2 py-1.5 rounded-lg bg-red-600 text-white text-[10px] font-bold hover:bg-red-700 cursor-pointer"
                          >
                            Hapus?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelCustId(c.id)}
                            title="Hapus kontak"
                            aria-label="Hapus kontak pelanggan"
                            className="p-1.5 rounded-lg bg-white hover:bg-red-50 border border-[#E5E7EB] text-[#6B7280] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Pratinjau Otak Bot Webhook 24 Jam */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#00B14F]" />
              <h2 className="font-serif text-xl text-[#111827]">Uji Otak Bot WA 24 Jam</h2>
            </div>
            <p className="text-xs text-[#4B5563]">
              Coba ketik pertanyaan seperti pembeli untuk melihat balasan otomatis Webhook berbasis stok asli kamu.
            </p>

            <div className="bg-[#F4F6F8] rounded-xl border border-[#E5E7EB] p-3 space-y-2 h-48 overflow-y-auto">
              {simLog.map((m, idx) => (
                <div key={idx} className={`flex ${m.from === "buyer" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                      m.from === "buyer"
                        ? "bg-[#00B14F] text-white"
                        : "bg-white text-[#111827] border border-[#E5E7EB]"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {simLoading && (
                <div className="text-[11px] text-[#4B5563] flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin text-[#00B14F]" /> Membaca stok database...
                </div>
              )}
            </div>

            <form onSubmit={handleSimulateBot} className="flex gap-2">
              <input
                type="text"
                value={simInput}
                onChange={(e) => setSimInput(e.target.value)}
                placeholder='Contoh: "Minyak goreng ready kak?"'
                className="flex-1 px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] focus:bg-white text-xs outline-none"
              />
              <button
                type="submit"
                disabled={simLoading || !simInput.trim()}
                className="px-3.5 py-2 rounded-xl bg-[#00B14F] text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
              >
                Tes
              </button>
            </form>
          </div>

          {/* Riwayat Kampanye */}
          {campaigns.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                Riwayat Kampanye Terakhir
              </p>
              {campaigns.slice(0, 4).map((cp) => (
                <div key={cp.id} className="p-2.5 rounded-xl bg-[#F4F6F8] border border-[#E5E7EB] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111827] truncate">{cp.title}</p>
                    <p className="text-[11px] text-[#4B5563]">
                      Segmen: {cp.target_segment} • {cp.recipient_count} penerima
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#00B14F] shrink-0">
                    {cp.status === "sent" ? "Terkirim" : "Siap"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
