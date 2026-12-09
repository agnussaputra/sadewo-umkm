import Link from "next/link";
import PublicAiDemo from "@/components/PublicAiDemo";
import {
  Sparkles,
  BarChart3,
  PackageCheck,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  Smartphone,
  Clock,
  ShieldCheck,
  Bot,
  TrendingUp,
  Zap,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-sm font-extrabold text-white shadow-xs">
              S
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">SADEWO</span>
              <span className="hidden rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 sm:inline-block">
                AI untuk UMKM
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
            <a href="#coba-ai" className="hover:text-slate-900">Coba AI</a>
            <a href="#pilar" className="hover:text-slate-900">3 Pilar AI</a>
            <a href="#cara-kerja" className="hover:text-slate-900">Cara Kerja</a>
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

      {/* Hero Section — Sleek Modern Gradient */}
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-14">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 text-white shadow-xl sm:p-12 lg:p-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
                <Smartphone className="h-3.5 w-3.5" />
                Asisten Bisnis AI • Siap Pakai di HP & Laptop
              </div>
              <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
                Bikin Poster Iklan, Prediksi Stok, & Balas Chat WA Lebih Cerdas dengan AI.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                SADEWO membantu pemilik warung, kuliner, fesyen, ritel, dan jasa menaikkan omzet tanpa repot
                sewa tim IT atau agensi mahal — cukup satu aplikasi ringan berbahasa sehari-hari.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-emerald-400"
                >
                  Daftar Toko Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  Coba Akun Demo Instan
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Gratis 10 Konten AI/bulan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Untuk Semua Jenis UMKM
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Didukung Groq AI
                </span>
              </div>
            </div>

            {/* Clean App Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/10 bg-white p-5 text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-xs font-extrabold text-white">
                      S
                    </div>
                    <div>
                      <p className="text-xs font-extrabold leading-none">SADEWO AI Dashboard</p>
                      <p className="mt-1 text-[10px] text-slate-500">Pemantauan Real-Time</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                    <Zap className="h-3 w-3" /> Groq AI Aktif
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 p-3.5">
                    <p className="text-[11px] font-semibold text-slate-500">Omzet Hari Ini</p>
                    <p className="mt-1 text-lg font-extrabold text-slate-900">Rp1.480.000</p>
                    <p className="text-[11px] font-bold text-emerald-600">+18% naik</p>
                  </div>
                  <div className="rounded-2xl bg-emerald-50/70 p-3.5">
                    <p className="text-[11px] font-semibold text-emerald-800">Poster & Jadwal</p>
                    <p className="mt-1 text-lg font-extrabold text-slate-900">7 Hari Siap</p>
                    <p className="text-[11px] font-bold text-emerald-700">IG • TikTok • WA</p>
                  </div>
                </div>

                <div className="mt-3.5 rounded-2xl bg-slate-900 p-4 text-white">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    <Bot className="h-3.5 w-3.5" /> Rekomendasi AI Otomatis
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                    &ldquo;Produk terlaris tinggal 6 pcs, perkiraan 7 hari butuh 18 pcs. Klik 1x untuk buat poster bundling & kirim promo WA ke 5 pelanggan lama.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Indikator Dampak Nyata (Slide 6 PPT) */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">Hemat Biaya 70%</p>
              <p className="text-xs text-slate-500">Jauh lebih hemat dari agensi medsos</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">Pangkas 10 Jam/Mgg</p>
              <p className="text-xs text-slate-500">Iklan, stok, & chat WA serba otomatis</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">Multi-Toko Aman</p>
              <p className="text-xs text-slate-500">Setiap UMKM punya ruang data pribadi</p>
            </div>
          </div>
        </div>
      </section>

      {/* Live AI Demo */}
      <PublicAiDemo />

      {/* 3 Pilar Utama + 4 Modul */}
      <section id="pilar" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">3 Pilar Utama Berbasis AI</span>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Solusi Lengkap agar Pemilik UMKM Fokus Jualan
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs transition hover:border-emerald-200">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">01. Studio Poster & Jadwal Iklan AI</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Unggah foto produk dari HP → AI buatkan poster katalog 5 tema profesional (Feed 4:5 & Story 9:16) siap unduh HD,
              caption IG/TikTok/WA, serta jadwal promosi 7 hari otomatis.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs transition hover:border-emerald-200">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <PackageCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">02. AI Pembaca Catatan & Prediksi Stok</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Tulis laporan jualan harian seperti chat biasa atau impor CSV kasir/Shopee/Tokopedia. Sistem otomatis menghitung
              profit, memotong stok, dan memprediksi kebutuhan belanja 7 hari ke depan.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs transition hover:border-emerald-200">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">03. CRM Pelanggan & Bot WhatsApp 24 Jam</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Kelompokkan pembeli otomatis (Baru, Langganan, Tidak Aktif, VIP), buat teks promo WA sesuai segmen pakai AI,
              dan uji bot penjawab harga & stok 24 jam.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs transition hover:border-emerald-200">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">04. Pusat AI & Audit Kesehatan Bisnis</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Tanya langsung ke Manajer Bisnis AI 24 jam, dapatkan Skor Kesehatan Toko (0–100), dan rancang paket bundling
              otomatis yang tetap untung dari data asli toko kamu.
            </p>
          </div>
        </div>
      </section>

      {/* Cara Kerja 4 Langkah */}
      <section id="cara-kerja" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl bg-slate-900 p-7 text-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Cara Kerja SADEWO</p>
          <h2 className="mt-1.5 text-2xl font-extrabold">4 Langkah Cepat Mulai Pakai SADEWO</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { no: "01", title: "Daftar & Buka Toko", desc: "Daftar gratis dalam 1 menit pakai Email OTP atau Google/GitHub." },
              { no: "02", title: "Input Produk & Nota", desc: "Tambahkan barang atau ketik catatan jualan harian seperti chat." },
              { no: "03", title: "AI Bekerja Otomatis", desc: "Buat poster HD, jadwal 7 hari, prediksi stok, dan promo WA." },
              { no: "04", title: "Pantau Omzet di HP", desc: "Lihat untung bersih dan saran belanja setiap hari tanpa ribet." },
            ].map((step) => (
              <div key={step.no} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="text-xs font-extrabold text-emerald-400">LANGKAH {step.no}</span>
                <h3 className="mt-1.5 text-base font-bold">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Paket Harga */}
      <section id="harga" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">Harga Terjangkau UMKM</span>
          <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">Mulai Gratis, Tumbuh Tanpa Batas</h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">01. Freemium & Token</p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                Rp0 <span className="text-sm font-medium text-slate-400">/ Top-Up Rp25rb</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Gratis 10 konten AI & laporan dasar/bln</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Top-Up eceran Rp25rb (+25 token)</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-6 block rounded-xl border border-slate-200 bg-slate-50 py-3 text-center text-sm font-bold text-slate-900 hover:bg-slate-100"
            >
              Mulai Gratis
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border-2 border-emerald-600 bg-white p-6 shadow-lg">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase text-emerald-700">02. Langganan SaaS Pro</p>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                  PALING POPULER
                </span>
              </div>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                Rp149rb <span className="text-sm font-medium text-slate-400">/ bulan</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> +300 token poster & iklan AI/bln</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Prediksi stok penuh & Pusat AI 24 jam</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Promo WA segmen & audit bisnis</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-6 block rounded-xl bg-emerald-600 py-3 text-center text-sm font-bold text-white shadow-xs hover:bg-emerald-700"
            >
              Pilih Paket Pro
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">03. Lisensi B2B & Mitra</p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                Rp499rb <span className="text-sm font-medium text-slate-400">/ bulan</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Multi-cabang waralaba, koperasi, dinas UMKM</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> +1.000 token AI & dukungan prioritas</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-6 block rounded-xl bg-slate-900 py-3 text-center text-sm font-bold text-white hover:bg-slate-800"
            >
              Daftar Mitra B2B
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 text-center">
        <p className="text-xs font-bold text-slate-900">SADEWO — AI Mengubah Data UMKM Menjadi Pertumbuhan Nyata</p>
        <p className="mt-1 text-[11px] text-slate-500">
          Kelompok 6 Technopreneurship • Prodi Sistem Informasi, FILKOM, Universitas Pamulang (05SIFK003)
        </p>
      </footer>
    </div>
  );
}
