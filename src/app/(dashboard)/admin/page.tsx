"use client";

import { useEffect, useState } from "react";
import {
  Store,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  ExternalLink,
  ShieldCheck,
  MessageCircle,
  RefreshCw,
  Search,
  Megaphone,
  Ban,
  Unlock,
  Trash2,
} from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";

interface AdminStats {
  totalStores: number;
  proStores: number;
  blockedStores?: number;
  totalRevenueIdr: number;
  paidInvoices: number;
  pendingInvoices: number;
}

interface AdminStoreRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  whatsapp_number: string;
  subscription_plan: string;
  ai_token_balance: number;
  owner_id: string;
  owner_name: string;
  owner_email: string;
  is_blocked: boolean;
  created_at: string;
}

interface AdminSubRow {
  id: string;
  store_id: string;
  store_name: string;
  owner_email: string;
  whatsapp_number: string;
  plan_code: string;
  amount_idr: number;
  tokens_added: number;
  payment_status: "pending" | "paid" | "expired";
  created_at: string;
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  created_at: string;
}

export default function AdminOwnerPage() {
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [stores, setStores] = useState<AdminStoreRow[]>([]);
  const [subs, setSubs] = useState<AdminSubRow[]>([]);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  const [storeSearch, setStoreSearch] = useState("");
  const [annTitle, setAnnTitle] = useState("");
  const [annMsg, setAnnMsg] = useState("");
  const [savingAnn, setSavingAnn] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 403 || res.status === 401) {
        setForbidden(true);
        return;
      }
      const data = await res.json();
      setStats(data.stats || null);
      setStores(data.stores || []);
      setSubs(data.subscriptions || []);
      setAnnouncement(data.announcement || null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAction(subscriptionId: string, action: "approve" | "reject") {
    setBusyId(subscriptionId);
    setNotice("");
    try {
      const res = await fetch("/api/admin/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId, action }),
      });
      const data = await res.json();
      setNotice(data.message || data.error || "Selesai");
      loadData();
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleBlock(store: AdminStoreRow) {
    setBusyId(store.owner_id);
    setNotice("");
    try {
      const res = await fetch("/api/admin/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_block",
          ownerId: store.owner_id,
          block: !store.is_blocked,
        }),
      });
      const data = await res.json();
      setNotice(data.message || data.error || "Selesai");
      loadData();
    } finally {
      setBusyId(null);
    }
  }

  async function handleBroadcastAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setSavingAnn(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "broadcast_announcement",
          title: annTitle,
          message: annMsg,
        }),
      });
      const data = await res.json();
      setNotice(data.message || data.error || "Selesai");
      if (res.ok) {
        setAnnTitle("");
        setAnnMsg("");
        loadData();
      }
    } finally {
      setSavingAnn(false);
    }
  }

  async function handleClearAnnouncement() {
    setSavingAnn(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_announcement" }),
      });
      const data = await res.json();
      setNotice(data.message || "Pengumuman dimatikan");
      loadData();
    } finally {
      setSavingAnn(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-[#4B5563] gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#00B14F]" /> Memuat Panel Founder SADEWO...
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center space-y-2 max-w-lg mx-auto mt-10">
        <ShieldCheck className="w-8 h-8 text-[#00B14F] mx-auto" />
        <h1 className="text-2xl font-extrabold text-[#111827]">Akses Khusus Founder SADEWO</h1>
        <p className="text-xs text-[#4B5563]">
          Halaman ini hanya dapat diakses oleh akun email Founder (<code className="bg-[#F4F6F8] px-1 rounded">ADMIN_EMAIL</code> di Vercel).
        </p>
      </div>
    );
  }

  const filteredStores = storeSearch.trim()
    ? stores.filter(
        (s) =>
          s.name.toLowerCase().includes(storeSearch.toLowerCase()) ||
          s.owner_email.toLowerCase().includes(storeSearch.toLowerCase()) ||
          (s.owner_name || "").toLowerCase().includes(storeSearch.toLowerCase())
      )
    : stores;

  return (
    <div className="space-y-5 pb-8 animate-fade-up">
      {/* Living Emerald Founder Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00863B] via-[#00B14F] to-[#00C853] p-5 sm:p-6 text-white shadow-lg shadow-[#00B14F]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[#FEF08A]/25 blur-2xl animate-float" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-[#FEF08A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Panel Founder • Kontrol Penuh SaaS SADEWO
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-2 tracking-tight">
            Kelola UMKM, Pembayaran &amp; Pengumuman
          </h1>
        </div>
        <button
          onClick={loadData}
          className="relative z-10 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white text-xs font-extrabold text-[#00883D] shadow-sm cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Muat Ulang
        </button>
      </div>

      {notice && (
        <div className="bg-[#ECFDF3] border border-[#BBF7D0] text-[#00883D] px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* KPI Ringkasan Bisnis SaaS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Total UMKM</p>
          <p className="text-2xl font-extrabold text-[#111827] mt-1 tabular-nums">{stats?.totalStores ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Toko Pro/B2B</p>
          <p className="text-2xl font-extrabold text-[#00B14F] mt-1 tabular-nums">{stats?.proStores ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Tagihan Pending</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">{stats?.pendingInvoices ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Omzet SaaS</p>
          <p className="text-2xl font-extrabold text-[#00B14F] mt-1 tabular-nums">
            {formatRupiah(stats?.totalRevenueIdr ?? 0)}
          </p>
        </div>
      </div>

      {/* Broadcast Pengumuman Global ke Semua UMKM */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#00B14F]" />
            <h2 className="text-base font-extrabold text-[#111827]">Broadcast Pengumuman ke Semua UMKM</h2>
          </div>
          {announcement && (
            <button
              type="button"
              disabled={savingAnn}
              onClick={handleClearAnnouncement}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-[11px] font-bold text-rose-700 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Matikan Pengumuman
            </button>
          )}
        </div>

        {announcement && (
          <div className="rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] p-3 text-xs">
            <p className="font-extrabold text-[#00883D]">Sedang Tayang: {announcement.title}</p>
            <p className="text-[#374151] mt-0.5">{announcement.message}</p>
          </div>
        )}

        <form onSubmit={handleBroadcastAnnouncement} className="grid gap-3 sm:grid-cols-12">
          <input
            type="text"
            required
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Judul (mis: Update Fitur Pesanan Masuk!)"
            className="sm:col-span-4 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] px-3 py-2.5 text-xs font-semibold text-[#111827] focus:bg-white focus:border-[#00B14F] outline-none"
          />
          <input
            type="text"
            required
            value={annMsg}
            onChange={(e) => setAnnMsg(e.target.value)}
            placeholder="Isi pesan singkat yang muncul di Beranda semua toko UMKM..."
            className="sm:col-span-5 rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] px-3 py-2.5 text-xs text-[#111827] focus:bg-white focus:border-[#00B14F] outline-none"
          />
          <button
            type="submit"
            disabled={savingAnn}
            className="sm:col-span-3 rounded-xl bg-[#00B14F] hover:bg-[#009944] py-2.5 px-4 text-xs font-extrabold text-white transition cursor-pointer disabled:opacity-60"
          >
            {savingAnn ? "Mengirim..." : "Tayangkan Sekarang"}
          </button>
        </form>
      </div>

      {/* Antrean Tagihan Pembayaran (1-Klik Approve) */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#00B14F]" />
          <h2 className="text-base font-extrabold text-[#111827]">Riwayat &amp; Tagihan Langganan UMKM</h2>
        </div>

        {subs.length === 0 ? (
          <p className="text-xs text-[#6B7280] py-4 text-center">Belum ada tagihan langganan masuk.</p>
        ) : (
          <div className="space-y-2.5">
            {subs.map((s) => (
              <div
                key={s.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F4F6F8] border border-[#E5E7EB]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-bold text-[#111827]">{s.store_name}</p>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-[#E5E7EB]">
                      {s.plan_code.replace("_", " ")}
                    </span>
                    {s.payment_status === "paid" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#00B14F] bg-[#ECFDF3] px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Lunas
                      </span>
                    ) : s.payment_status === "pending" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                        <Clock className="w-3 h-3" /> Menunggu Verifikasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                        <XCircle className="w-3 h-3" /> Ditolak/Expired
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#4B5563] mt-1 tabular-nums">
                    {s.owner_email} • {formatRupiah(s.amount_idr)} (+{s.tokens_added} kuota) •{" "}
                    {new Date(s.created_at).toLocaleDateString("id-ID")}
                  </p>
                </div>

                {s.payment_status === "pending" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleAction(s.id, "approve")}
                      disabled={busyId === s.id}
                      className="px-3.5 py-2 rounded-xl bg-[#00B14F] hover:bg-[#009944] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                    >
                      {busyId === s.id ? "Memproses..." : "Konfirmasi Lunas"}
                    </button>
                    <button
                      onClick={() => handleAction(s.id, "reject")}
                      disabled={busyId === s.id}
                      className="px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:bg-rose-50 text-rose-700 text-[11px] font-semibold cursor-pointer"
                    >
                      Tolak
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Daftar Seluruh UMKM Terdaftar + Search + Bekukan/Aktifkan */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#00B14F]" />
            <h2 className="text-base font-extrabold text-[#111827]">
              Daftar Toko UMKM ({filteredStores.length})
            </h2>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={storeSearch}
              onChange={(e) => setStoreSearch(e.target.value)}
              placeholder="Cari nama toko / email..."
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F4F6F8] pl-8 pr-3 py-2 text-xs text-[#111827] focus:bg-white focus:border-[#00B14F] outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[10px] uppercase tracking-wider text-[#6B7280]">
                <th className="py-2 pr-3">Nama Toko</th>
                <th className="py-2 pr-3">Pemilik</th>
                <th className="py-2 pr-3">Paket</th>
                <th className="py-2 pr-3">Kuota</th>
                <th className="py-2">Kontrol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredStores.map((st) => (
                <tr key={st.id} className={st.is_blocked ? "opacity-60 bg-rose-50/40" : ""}>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-1.5">
                      <p className="font-bold text-[#111827]">{st.name}</p>
                      {st.is_blocked && (
                        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-700">
                          DIBEKUKAN
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-[#6B7280] capitalize">{st.category}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-[#111827]">{st.owner_name}</p>
                    <p className="text-[10px] text-[#6B7280]">{st.owner_email}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#00883D]">
                      {st.subscription_plan}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-bold tabular-nums">{st.ai_token_balance}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <a
                        href={`/toko/${st.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F4F6F8] hover:bg-[#E5E7EB] px-2 py-1 text-[10px] font-semibold text-[#111827]"
                      >
                        <ExternalLink className="h-3 w-3" /> Etalase
                      </a>
                      {st.whatsapp_number && (
                        <a
                          href={`https://wa.me/${normalizeWaNumber(st.whatsapp_number)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF3] px-2 py-1 text-[10px] font-semibold text-[#00883D]"
                        >
                          <MessageCircle className="h-3 w-3" /> WA
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={busyId === st.owner_id}
                        onClick={() => handleToggleBlock(st)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer ${
                          st.is_blocked
                            ? "bg-emerald-600 text-white"
                            : "bg-rose-50 hover:bg-rose-100 text-rose-700"
                        }`}
                      >
                        {st.is_blocked ? (
                          <>
                            <Unlock className="h-3 w-3" /> Aktifkan
                          </>
                        ) : (
                          <>
                            <Ban className="h-3 w-3" /> Bekukan
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
