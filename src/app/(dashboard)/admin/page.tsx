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
} from "lucide-react";
import { formatRupiah, normalizeWaNumber } from "@/lib/format";

interface AdminStats {
  totalStores: number;
  proStores: number;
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
  owner_name: string;
  owner_email: string;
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

export default function AdminOwnerPage() {
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [stores, setStores] = useState<AdminStoreRow[]>([]);
  const [subs, setSubs] = useState<AdminSubRow[]>([]);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-[#4B5563] gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#00B14F]" /> Memuat Panel Owner SADEWO...
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center space-y-2 max-w-lg mx-auto mt-10">
        <ShieldCheck className="w-8 h-8 text-[#00B14F] mx-auto" />
        <h1 className="font-serif text-2xl text-[#111827]">Akses Khusus Owner SADEWO</h1>
        <p className="text-xs text-[#4B5563]">
          Halaman ini hanya dapat diakses oleh akun email admin utama (<code className="bg-[#F4F6F8] px-1 rounded">ADMIN_EMAIL</code> di Vercel).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00B14F]">
            Owner Control Panel • SaaS SADEWO
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#111827] mt-1 tracking-tight">
            Kelola Pelanggan UMKM &amp; Pembayaran
          </h1>
        </div>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#00B14F] text-xs font-semibold text-[#111827] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Muat Ulang
        </button>
      </div>

      {notice && (
        <div className="bg-[#ECFDF3] border border-[#BBF7D0] text-[#00B14F] px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* KPI Ringkasan Bisnis SaaS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Total UMKM Terdaftar</p>
          <p className="text-2xl font-extrabold text-[#111827] mt-1 tabular-nums">{stats?.totalStores ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Toko Berbayar (Pro/B2B)</p>
          <p className="text-2xl font-extrabold text-[#00B14F] mt-1 tabular-nums">{stats?.proStores ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Menunggu Konfirmasi</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">{stats?.pendingInvoices ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-semibold text-[#6B7280] uppercase">Total Pendapatan SaaS</p>
          <p className="text-2xl font-extrabold text-[#00B14F] mt-1 tabular-nums">
            {formatRupiah(stats?.totalRevenueIdr ?? 0)}
          </p>
        </div>
      </div>

      {/* Antrean Tagihan Pembayaran (1-Klik Approve) */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#00B14F]" />
          <h2 className="font-serif text-2xl text-[#111827]">Tagihan Langganan UMKM</h2>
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

      {/* Daftar Seluruh UMKM Terdaftar */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-[#00B14F]" />
          <h2 className="font-serif text-2xl text-[#111827]">Daftar Toko UMKM ({stores.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[10px] uppercase tracking-wider text-[#6B7280]">
                <th className="py-2 pr-3">Nama Toko</th>
                <th className="py-2 pr-3">Pemilik</th>
                <th className="py-2 pr-3">Paket</th>
                <th className="py-2 pr-3">Kuota AI</th>
                <th className="py-2">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {stores.map((st) => (
                <tr key={st.id}>
                  <td className="py-3 pr-3">
                    <p className="font-bold text-[#111827]">{st.name}</p>
                    <p className="text-[11px] text-[#6B7280] capitalize">{st.category}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <p className="text-[#111827]">{st.owner_name}</p>
                    <p className="text-[11px] text-[#4B5563]">{st.owner_email}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#F4F6F8] border border-[#E5E7EB]">
                      {st.subscription_plan}
                    </span>
                  </td>
                  <td className="py-3 pr-3 tabular-nums font-bold text-[#00B14F]">{st.ai_token_balance}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      {st.slug && (
                        <a
                          href={`/toko/${st.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F6F8] hover:bg-[#ECEAE4] text-[11px] font-semibold text-[#111827]"
                        >
                          Etalase <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {st.whatsapp_number && (
                        <a
                          href={`https://wa.me/${normalizeWaNumber(st.whatsapp_number)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECFDF3] text-[#00B14F] text-[11px] font-semibold"
                        >
                          <MessageCircle className="w-3 h-3" /> WA
                        </a>
                      )}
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
