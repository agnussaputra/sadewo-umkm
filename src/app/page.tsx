import Link from "next/link";
import PublicAiDemo from "@/components/PublicAiDemo";
import { UMKM_SHOWCASE_LIST } from "@/lib/umkm-themes";
import {
  Sparkles,
  Camera,
  Store,
  ArrowRight,
  CheckCircle2,
  Smartphone,
  ShieldCheck,
  TrendingUp,
  Clock,
  Wand2,
  MessageCircle,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-sm font-extrabold text-white shadow-xs">
              S
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">SADEWO</span>
              <span className="hidden rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 sm:inline-block">
                AI untuk Semua UMKM
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
            <a href="#untuk-semua-umkm" className="hover:text-slate-900">Jenis UMKM</a>
            <a href="#fitur-unggulan" className="hover:text-slate-900">Fitur Utama</a>
            <a href="#coba-ai" className="hover:text-slate-900">Coba AI</a>
            <a href="#harga" className="hover:text-slate-900">Harga</a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 sm:text-sm"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 sm:text-sm"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Full-Bleed Hero Section (PNP Urban Co. Visual Standard) */}
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 text-white shadow-2xl">
          {/* Background Editorial Photography */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80"
            alt="Pelaku UMKM Indonesia menggunakan teknologi digital"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-emerald-950/75" />

          <div className="relative z-10 grid items-center gap-8 p-6 sm:p-12 lg:grid-cols-12 lg:p-14">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
                <Smartphone className="h-3.5 w-3.5" />
                Simpel Dipakai di HP • Tanpa Ribet Database
              </div>
              <h1 className="mt-5 text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
                Foto Nota Stok Langsung Update, Poster Iklan Langsung Jadi oleh AI.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                Dirancang khusus agar pemilik warung, kedai kopi, kuliner, toko baju, hingga jasa bisa
                naik kelas tanpa paham IT — tinggal foto nota belanja, buat poster ala Nano Banana, dan bagikan toko online.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400"
                >
                  Mulai Gratis Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/toko/kedai-kopi-sadewo"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  Lihat Contoh Toko Pembeli
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Foto Nota → Auto Update Stok
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Nano Banana Poster AI
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Adaptif Semua Jenis UMKM
                </span>
              </div>
            </div>

            {/* Visual Showcase Collage Card */}
            <div className="lg:col-span-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="relative h-44 overflow-hidden rounded-2xl border border-white/15 shadow-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80"
                    alt="Contoh poster kopi AI"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                      Nano Banana AI
                    </span>
                    <p className="mt-1 text-xs font-bold text-white">Poster Iklan Jadi 1 Klik</p>
                  </div>
                </div>
                <div className="relative h-44 overflow-hidden rounded-2xl border border-white/15 shadow-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=700&q=80"
                    alt="Warung sembako modern"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                      Vision AI
                    </span>
                    <p className="mt-1 text-xs font-bold text-white">Foto Nota → Stok Update</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-emerald-300">Simulasi Nota Warung Terbaca AI</p>
                    <p className="text-sm font-extrabold text-white mt-0.5">
                      Minyak Goreng 2L (+5) • Gula 1kg (+10)
                    </p>
                  </div>
                  <span className="rounded-xl bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                    Stok Masuk!
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cocok Untuk Semua Jenis UMKM — Visual Photo Cards */}
      <section id="untuk-semua-umkm" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
              Adaptif Otomatis Sesuai Usahamu
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Beda Jenis UMKM? Tampilan & AI Langsung Menyesuaikan
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md">
            Saat daftar toko, cukup pilih jenis usahamu. Foto etalase, saran promo, dan pembaca nota AI otomatis menyesuaikan bidang bisnismu.
          </p>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {UMKM_SHOWCASE_LIST.map((item) => (
            <div
              key={item.key}
              className="group overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-44 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.heroImage}
                  alt={item.label}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-base font-extrabold text-white">{item.label}</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs leading-relaxed text-slate-600">{item.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Fitur Unggulan Paling Berguna buat UMKM */}
      <section id="fitur-unggulan" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
            Simpel, Jelas, Langsung Berdampak
          </span>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            3 Langkah Utama yang Paling Memudahkan Pemilik UMKM
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <Camera className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">
              1. Foto Nota Belanja → Stok Update
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Habis beli minyak, gula, atau bahan di warung/agen? Tidak perlu pusing database. Tinggal foto notanya,
              AI otomatis membaca semua barang dan menambah stok tokomu.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <Wand2 className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">
              2. Nano Banana Poster AI Langsung Jadi
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Bukan tempel tulisan di template kaku. AI langsung melukis poster iklan utuh lengkap dengan harga,
              judul promo, dan bisa menggabungkan foto asli produk dari HP-mu.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">
              3. Toko Online + Struk Digital Live
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Otomatis punya halaman toko cantik untuk pembeli dengan Asisten Belanja AI, keranjang belanja HP,
              struk digital, dan stok yang langsung terpotong otomatis.
            </p>
          </div>
        </div>
      </section>

      {/* Indikator Dampak Nyata */}
      <section className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">Hemat Biaya 70%</p>
              <p className="text-xs text-slate-500">Tanpa sewa desainer & admin medsos</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">Hemat 10 Jam/Minggu</p>
              <p className="text-xs text-slate-500">Stok, poster, & balas WA serba cepat</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">100% Data Pribadi Aman</p>
              <p className="text-xs text-slate-500">Setiap UMKM punya ruang data sendiri</p>
            </div>
          </div>
        </div>
      </section>

      {/* Live AI Demo */}
      <PublicAiDemo />

      {/* Harga Simpel */}
      <section id="harga" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-[2rem] bg-slate-900 p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> Mulai Tanpa Kartu Kredit
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold">
              Coba Gratis Hari Ini — Rasakan Kemudahannya di HP
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Paket Gratis selamanya untuk coba Foto Nota AI, Nano Banana Poster, dan Toko Online Instan.
              Upgrade ke Paket UMKM Pro mulai Rp 49.000/bulan kapan saja.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              Daftar Toko Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" />
              Masuk Akun Demo
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <p className="font-bold text-slate-700">SADEWO — Asisten AI Pemasaran & Stok untuk UMKM Indonesia</p>
        <p className="mt-1">Kelompok 6 • Program Studi Sistem Informasi • Universitas Pamulang</p>
      </footer>
    </div>
  );
}
