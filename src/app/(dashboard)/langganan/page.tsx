"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Zap, Loader2 } from "lucide-react";
import { useSadewoStore } from "@/store/useSadewoStore";
import { formatRupiah } from "@/lib/format";

interface SubHistory {
  id: string;
  plan_code: string;
  amount_idr: number;
  tokens_added: number;
  payment_status: string;
  created_at: string;
}

export default function LanggananPage() {
  const { store, updateTokenBalance } = useSadewoStore();
  const [history, setHistory] = useState<SubHistory[]>([]);
  const [msg, setMsg] = useState("");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  async function loadBilling() {
    const res = await fetch("/api/billing");
    const data = await res.json();
    setHistory(data.history || []);
  }

  useEffect(() => {
    loadBilling();
  }, []);

  async function handleActivate(planCode: "token_25k" | "pro_149k" | "b2b_499k") {
    setLoadingPlan(planCode);
    setMsg("");
    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan_code: planCode }),
      });
      const data = await res.json();
      if (res.ok && data.store) {
        updateTokenBalance(data.store.ai_token_balance, data.store.subscription_plan);
        setMsg(data.message);
        loadBilling();
      }
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Monetisasi & Langganan SaaS</p>
        <h1 className="mt-1 text-2xl font-extrabold">Paket Langganan & Kuota Token AI</h1>
        <p className="text-sm text-slate-900/70">
          Status aktif: <strong className="uppercase">{store?.subscription_plan || "free"}</strong> • Sisa kuota:{" "}
          <strong>{store?.ai_token_balance ?? 0} Token AI</strong>.
        </p>
      </div>

      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">{msg}</div>}

      <div className="grid gap-5 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6">
          <div>
            <p className="text-xs font-bold uppercase text-emerald-700">01. Top-Up Token Eceran</p>
            <p className="mt-2 text-3xl font-extrabold">Rp25rb</p>
            <ul className="mt-4 space-y-2 text-xs text-neutral-700">
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-700" /> Tambah +25 konten iklan AI</li>
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-700" /> Cocok untuk promo musiman / Ramadan</li>
            </ul>
          </div>
          <button
            onClick={() => handleActivate("token_25k")}
            disabled={loadingPlan !== null}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-900 hover:bg-[#DFD9CC]"
          >
            {loadingPlan === "token_25k" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
            Beli Top-Up (Simulasi)
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border-2 border-emerald-600 bg-emerald-50 p-6">
          <div>
            <p className="text-xs font-bold uppercase text-emerald-700">02. Langganan SaaS Pro</p>
            <p className="mt-2 text-3xl font-extrabold">Rp149rb <span className="text-sm font-medium">/ bln</span></p>
            <ul className="mt-4 space-y-2 text-xs text-slate-900/85">
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-700" /> +300 konten iklan & poster AI / bulan</li>
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-700" /> Prediksi stok penuh & bot WA 24 jam</li>
            </ul>
          </div>
          <button
            onClick={() => handleActivate("pro_149k")}
            disabled={loadingPlan !== null}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-[#2D4036]"
          >
            {loadingPlan === "pro_149k" && <Loader2 className="h-4 w-4 animate-spin" />}
            Aktifkan Pro (Simulasi)
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6">
          <div>
            <p className="text-xs font-bold uppercase text-emerald-700">03. Lisensi B2B & Mitra</p>
            <p className="mt-2 text-3xl font-extrabold">Rp499rb <span className="text-sm font-medium">/ bln</span></p>
            <ul className="mt-4 space-y-2 text-xs text-neutral-700">
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-700" /> +1.000 token AI & dasbor multi-cabang</li>
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-700" /> Khusus waralaba, koperasi, & dinas UMKM</li>
            </ul>
          </div>
          <button
            onClick={() => handleActivate("b2b_499k")}
            disabled={loadingPlan !== null}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            {loadingPlan === "b2b_499k" && <Loader2 className="h-4 w-4 animate-spin" />}
            Aktifkan B2B (Simulasi)
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <h2 className="text-sm font-extrabold">Riwayat Aktivasi Paket</h2>
          <div className="mt-3 space-y-2">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs">
                <span className="font-bold uppercase">{h.plan_code} (+{h.tokens_added} token)</span>
                <span className="font-semibold text-emerald-700">{formatRupiah(h.amount_idr)} • {h.payment_status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
