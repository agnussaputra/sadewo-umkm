"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Sparkles,
  Crown,
  Building2,
  CreditCard,
  Loader2,
  ShieldCheck,
  MessageCircle,
  ExternalLink,
  Copy,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { useSadewoStore } from "@/store/useSadewoStore";

interface HistoryItem {
  id: string;
  plan_code: string;
  amount_idr: number;
  tokens_added: number;
  payment_status: "pending" | "paid" | "expired";
  valid_until: string | null;
  created_at: string;
}

interface GatewayStatus {
  gatewayMode: "midtrans" | "manual_qris_wa";
  gatewayLabel: string;
  isProduction: boolean;
  webhookUrl: string;
  bankInfo: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    adminWa: string;
  };
}

interface PendingInvoice {
  mode: "midtrans" | "manual_qris_wa";
  orderId: string;
  subscriptionId: string;
  amount: number;
  planLabel: string;
  redirectUrl?: string;
  confirmWaUrl?: string;
  bankInfo?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    adminWa: string;
  };
}

const PLAN_CARDS = [
  {
    code: "token_25k" as const,
    badge: "Tanpa Langganan",
    name: "Top-Up Token Hemat",
    price: 25000,
    period: "sekali bayar",
    tokens: "+50 Kuota AI",
    icon: Sparkles,
    highlight: false,
    features: [
      "Tambah +50 kuota Poster Nano Banana & Scan Nota",
      "Kuota aktif 30 hari, cocok untuk warung mulai coba",
      "Akses penuh Etalase Online & Voice Action Agent",
      "Pembayaran QRIS / Transfer Bank",
    ],
  },
  {
    code: "pro_149k" as const,
    badge: "Paling Laris • UMKM",
    name: "SADEWO Pro UMKM",
    price: 149000,
    period: "/ bulan",
    tokens: "300 Kuota AI / bln",
    icon: Crown,
    highlight: true,
    features: [
      "300 kuota AI/bulan (Poster HD, Scan Nota, Copywriting)",
      "Voice Action Agent catat penjualan & stok lewat suara",
      "WhatsApp CRM Broadcast & Bot 24 Jam (Fonnte / Cloud API)",
      "Prediksi Stok 7 Hari & Radar Promo Anti-Sepi",
      "Prioritas bantuan setup toko & WhatsApp via WA",
    ],
  },
  {
    code: "b2b_499k" as const,
    badge: "Multi-Cabang & Bisnis",
    name: "SADEWO Bisnis B2B",
    price: 499000,
    period: "/ bulan",
    tokens: "1.500 Kuota AI / bln",
    icon: Building2,
    highlight: false,
    features: [
      "1.500 kuota AI/bulan untuk tim marketing & kasir",
      "Cocok untuk toko besar, franchise, & multi-cabang",
      "Bantuan penuh integrasi WhatsApp Business API resmi",
      "Laporan keuangan & margin produk eksekutif",
      "Pendampingan onboarding tim langsung",
    ],
  },
];

export default function LanggananPage() {
  const { store, updateTokenBalance, setSessionData, user } = useSadewoStore();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [gateway, setGateway] = useState<GatewayStatus | null>(null);
  const [loadingCode, setLoadingCode] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);
  const [pendingInvoice, setPendingInvoice] = useState<PendingInvoice | null>(null);
  const [notice, setNotice] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [showOwnerGuide, setShowOwnerGuide] = useState(false);
  const [canDemoUpgrade, setCanDemoUpgrade] = useState(false);

  async function loadBilling() {
    const [bRes, gRes] = await Promise.all([
      fetch("/api/billing").then((r) => r.json()).catch(() => ({})),
      fetch("/api/billing/checkout").then((r) => r.json()).catch(() => null),
    ]);
    if (bRes.history) setHistory(bRes.history);
    if (typeof bRes.canDemoUpgrade === "boolean") setCanDemoUpgrade(bRes.canDemoUpgrade);
    if (bRes.store && user) setSessionData(user, bRes.store);
    if (gRes && gRes.gatewayMode) setGateway(gRes);
  }

  useEffect(() => {
    loadBilling();
    // Cek jika baru kembali dari Midtrans Snap finish URL
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("payment") === "finish") {
        setNotice("Terima kasih! Pembayaran kamu sedang diverifikasi otomatis oleh Midtrans. Kuota akan segera bertambah.");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCheckout(planCode: "token_25k" | "pro_149k" | "b2b_499k") {
    setLoadingCode(planCode);
    setNotice("");
    setPendingInvoice(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan_code: planCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Gagal membuat tagihan pembayaran.");
        return;
      }

      if (data.mode === "midtrans" && data.redirectUrl) {
        setPendingInvoice(data);
        window.open(data.redirectUrl, "_blank", "noopener,noreferrer");
        setNotice("Halaman pembayaran Midtrans (QRIS / E-Wallet / Transfer VA) sudah dibuka di tab baru.");
      } else {
        setPendingInvoice(data);
        setNotice("Tagihan berhasil dibuat! Lakukan transfer lalu klik Konfirmasi via WhatsApp agar paket langsung aktif.");
      }
      loadBilling();
    } finally {
      setLoadingCode(null);
    }
  }

  async function handleDemoActivate(planCode: "token_25k" | "pro_149k" | "b2b_499k") {
    setDemoLoading(planCode);
    setNotice("");
    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan_code: planCode }),
      });
      const data = await res.json();
      if (res.ok && data.store) {
        updateTokenBalance(data.store.ai_token_balance);
        setNotice(`${data.message} (Mode Uji Coba Instan)`);
        setPendingInvoice(null);
        loadBilling();
      } else {
        setNotice(data.error || "Gagal mengaktifkan paket.");
      }
    } finally {
      setDemoLoading(null);
    }
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1800);
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header Editorial */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 sm:p-6 text-white shadow-lg shadow-[#00B14F]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-up">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#FEF08A]/25 blur-2xl animate-float" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-[#FEF08A]">
            ⭐ Paket &amp; Top-Up Kuota AI
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-2 tracking-tight">
            Pilih Paket untuk Bisnis Kamu
          </h1>
          <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-xl">
            Mulai gratis dengan 10 kuota AI tiap bulan. Upgrade kapan saja lewat QRIS, E-Wallet, atau Transfer Bank.
          </p>
        </div>

        {/* Status Paket Aktif */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] px-4 py-3 flex items-center gap-4 shrink-0">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">Paket Aktif</p>
            <p className="text-sm font-bold text-[#111827] capitalize">
              {store?.subscription_plan === "pro"
                ? "SADEWO Pro UMKM"
                : store?.subscription_plan === "b2b"
                ? "SADEWO Bisnis B2B"
                : "Starter Gratis"}
            </p>
          </div>
          <div className="h-8 w-px bg-[#E5E7EB]" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">Sisa Kuota AI</p>
            <p className="text-sm font-extrabold text-[#00B14F] tabular-nums">
              {store?.ai_token_balance ?? 0} token
            </p>
          </div>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div className="bg-[#ECFDF3] border border-[#BBF7D0] text-[#00B14F] px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Invoice Pembayaran Aktif (Jika baru klik Bayar) */}
      {pendingInvoice && (
        <div className="bg-white rounded-2xl border-2 border-[#00B14F] p-5 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#ECFDF3] text-[#00B14F]">
                Tagihan Siap Dibayar
              </span>
              <h2 className="font-serif text-2xl text-[#111827] mt-1">{pendingInvoice.planLabel}</h2>
              <p className="text-xs text-[#4B5563] tabular-nums">
                No. Invoice: <strong>{pendingInvoice.orderId.slice(0, 18).toUpperCase()}</strong>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[11px] text-[#4B5563]">Total Pembayaran</p>
              <p className="text-2xl font-extrabold text-[#00B14F] tabular-nums">
                {formatRupiah(pendingInvoice.amount)}
              </p>
            </div>
          </div>

          {pendingInvoice.mode === "midtrans" && pendingInvoice.redirectUrl ? (
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E5E7EB]">
              <a
                href={pendingInvoice.redirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#00B14F] hover:bg-[#009944] text-white text-xs font-semibold"
              >
                <CreditCard className="w-4 h-4" />
                Bayar Sekarang via Midtrans (QRIS / GoPay / VA)
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-xs text-[#4B5563]">
                Setelah pembayaran berhasil, kuota &amp; paket kamu langsung aktif otomatis.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-[#E5E7EB]">
              <div className="bg-[#F4F6F8] rounded-xl p-4 border border-[#E5E7EB] space-y-1.5 text-xs">
                <p className="font-bold text-[#111827]">Tujuan Transfer / QRIS</p>
                <p className="text-[#4B5563]">
                  Bank / Metode: <strong className="text-[#111827]">{pendingInvoice.bankInfo?.bankName}</strong>
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[#4B5563]">Rekening:</span>
                  <strong className="text-[#111827] tabular-nums">{pendingInvoice.bankInfo?.accountNumber}</strong>
                  {pendingInvoice.bankInfo?.accountNumber && (
                    <button
                      type="button"
                      onClick={() => copyText("rek", pendingInvoice.bankInfo!.accountNumber)}
                      className="text-[#00B14F] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedKey === "rek" ? "Disalin" : "Salin"}
                    </button>
                  )}
                </div>
                <p className="text-[#4B5563]">
                  Atas Nama: <strong className="text-[#111827]">{pendingInvoice.bankInfo?.accountHolder}</strong>
                </p>
              </div>

              <div className="flex flex-col justify-between gap-3">
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Setelah transfer sesuai nominal, klik tombol di bawah untuk mengirim bukti bayar ke WhatsApp Admin SADEWO agar akun toko langsung diaktifkan.
                </p>
                {pendingInvoice.confirmWaUrl && (
                  <a
                    href={pendingInvoice.confirmWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#1EB958] text-white text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Konfirmasi &amp; Kirim Bukti ke WhatsApp Admin
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3 Kartu Paket Komersial */}
      <div className="grid md:grid-cols-3 gap-5">
        {PLAN_CARDS.map((p) => {
          const Icon = p.icon;
          const isBusy = loadingCode === p.code;
          const isDemoBusy = demoLoading === p.code;
          return (
            <div
              key={p.code}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-all ${
                p.highlight
                  ? "bg-[#00B14F] text-white shadow-lg ring-1 ring-[#00B14F]"
                  : "bg-white text-[#111827] border border-[#E5E7EB]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      p.highlight ? "bg-white/15 text-[#FEF08A]" : "bg-[#F4F6F8] text-[#00B14F]"
                    }`}
                  >
                    {p.badge}
                  </span>
                  <Icon className={`w-5 h-5 ${p.highlight ? "text-[#FEF08A]" : "text-[#00B14F]"}`} />
                </div>

                <h3 className="font-serif text-2xl mt-4">{p.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tabular-nums">
                    {formatRupiah(p.price)}
                  </span>
                  <span className={`text-xs ${p.highlight ? "text-white/75" : "text-[#4B5563]"}`}>
                    {p.period}
                  </span>
                </div>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    p.highlight ? "text-[#ECFDF3]" : "text-[#00B14F]"
                  }`}
                >
                  {p.tokens}
                </p>

                <ul className="mt-5 space-y-2.5 text-xs">
                  {p.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          p.highlight ? "text-[#FEF08A]" : "text-[#00B14F]"
                        }`}
                      />
                      <span className={p.highlight ? "text-white/90" : "text-[#3F3E3B]"}>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  onClick={() => handleCheckout(p.code)}
                  disabled={isBusy || isDemoBusy}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 ${
                    p.highlight
                      ? "bg-[#FEF08A] hover:bg-[#DFB553] text-[#111827]"
                      : "bg-[#111827] hover:bg-[#2B2B29] text-white"
                  }`}
                >
                  {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                  Bayar &amp; Aktifkan Sekarang
                </button>

                {canDemoUpgrade && (
                  <button
                    type="button"
                    onClick={() => handleDemoActivate(p.code)}
                    disabled={isBusy || isDemoBusy}
                    className={`w-full py-2 px-3 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                      p.highlight
                        ? "bg-white/10 hover:bg-white/15 text-white/85"
                        : "bg-[#F4F6F8] hover:bg-[#ECEAE4] text-[#4B5563]"
                    }`}
                  >
                    {isDemoBusy ? "Mengaktifkan..." : "Simulasi Aktifkan Instan (Mode Owner/Demo)"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {canDemoUpgrade && (
        <div className="bg-[#00B14F] text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold">Panel Owner SADEWO Aktif</p>
            <p className="text-[11px] text-white/80">
              Kelola seluruh toko UMKM yang mendaftar dan konfirmasi transfer langganan 1-klik di Panel Owner.
            </p>
          </div>
          <a
            href="/admin"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FEF08A] hover:bg-[#DFB553] text-[#111827] text-xs font-bold shrink-0"
          >
            Buka Panel Owner (/admin)
          </a>
        </div>
      )}

      {/* Status Payment Gateway Komersial + Panduan Owner Jual ke UMKM */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#00B14F] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#111827]">
                Metode Pembayaran Aktif: {gateway?.gatewayLabel || "Memuat..."}
              </p>
              <p className="text-[11px] text-[#4B5563]">
                Mendukung pembayaran otomatis Midtrans (QRIS, GoPay, OVO, DANA, VA Bank) maupun Transfer Bank langsung.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowOwnerGuide((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00B14F] hover:underline cursor-pointer shrink-0"
          >
            {showOwnerGuide ? "Tutup Pengaturan Owner" : "Pengaturan Terima Bayaran (Owner)"}
            {showOwnerGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showOwnerGuide && (
          <div className="pt-3 border-t border-[#E5E7EB] grid md:grid-cols-2 gap-4 text-xs text-[#3F3E3B]">
            <div className="bg-[#F4F6F8] rounded-xl p-4 border border-[#E5E7EB] space-y-1.5">
              <p className="font-bold text-[#111827]">Aktifkan Pembayaran Otomatis Midtrans</p>
              <p>1. Daftar akun merchant di <strong>dashboard.midtrans.com</strong>.</p>
              <p>
                2. Isi <code className="bg-white px-1 rounded border border-[#E5E7EB]">MIDTRANS_SERVER_KEY</code> &amp;{" "}
                <code className="bg-white px-1 rounded border border-[#E5E7EB]">NEXT_PUBLIC_MIDTRANS_CLIENT_KEY</code> di Vercel Environment Variables.
              </p>
              <p>3. Tempel URL Webhook di samping ke menu <em>Settings → Configuration → Payment Notification URL</em> di Midtrans.</p>
            </div>
            <div className="bg-[#F4F6F8] rounded-xl p-4 border border-[#E5E7EB] space-y-2">
              <p className="font-bold text-[#111827]">Webhook Aktivasi Otomatis Midtrans</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-white px-2.5 py-2 rounded-lg border border-[#E5E7EB] text-[11px] truncate">
                  {gateway?.webhookUrl || "https://sadewo-umkm.vercel.app/api/billing/webhook"}
                </code>
                <button
                  type="button"
                  onClick={() => copyText("webhook", gateway?.webhookUrl || "https://sadewo-umkm.vercel.app/api/billing/webhook")}
                  className="px-3 py-2 rounded-lg bg-[#111827] text-white text-[11px] font-semibold cursor-pointer"
                >
                  {copiedKey === "webhook" ? "Disalin" : "Salin"}
                </button>
              </div>
              <p className="text-[11px] text-[#4B5563]">
                Atau isi <code className="bg-white px-1 rounded">SADEWO_PAYMENT_ACCOUNT</code> &amp; <code className="bg-white px-1 rounded">SADEWO_ADMIN_WA</code> di Vercel untuk langsung jualan via transfer bank hari ini.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Riwayat Tagihan & Transaksi Langganan */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-3">
        <h2 className="font-serif text-xl text-[#111827]">Riwayat Tagihan &amp; Aktivasi</h2>
        {history.length === 0 ? (
          <p className="text-xs text-[#6B7280] py-4 text-center">
            Belum ada riwayat pembelian paket atau top-up token.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[11px] text-[#6B7280] uppercase tracking-wider">
                  <th className="py-2.5 pr-4">Paket</th>
                  <th className="py-2.5 pr-4">Nominal</th>
                  <th className="py-2.5 pr-4">Kuota</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-3 pr-4 font-semibold text-[#111827] uppercase">{h.plan_code.replace("_", " ")}</td>
                    <td className="py-3 pr-4 tabular-nums font-medium">{formatRupiah(h.amount_idr)}</td>
                    <td className="py-3 pr-4 tabular-nums text-[#00B14F] font-semibold">+{h.tokens_added} token</td>
                    <td className="py-3 pr-4">
                      {h.payment_status === "paid" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#00B14F] text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Lunas
                        </span>
                      ) : h.payment_status === "pending" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-bold">
                          <Clock className="w-3 h-3" /> Menunggu Bayar
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                          <XCircle className="w-3 h-3" /> Kedaluwarsa
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-[#4B5563] tabular-nums">
                      {new Date(h.created_at).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
