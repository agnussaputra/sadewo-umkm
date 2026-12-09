import Link from "next/link";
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
  Store,
  Bot,
  TrendingUp,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1B2420]">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#1B2420]/10 bg-[#F6F4EF]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B2420] text-sm font-black text-[#F6F4EF] shadow-xs">
              S
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight">SADEWO</span>
              <span className="ml-2 hidden rounded-full bg-[#E4EDE8] px-2.5 py-0.5 text-[11px] font-bold text-[#2B3F35] sm:inline-block">
                AI untuk Semua UMKM
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-[#1B2420]/75 md:flex">
            <a href="#masalah" className="hover:text-[#1B2420]">Solusi AI</a>
            <a href="#fitur" className="hover:text-[#1B2420]">4 Modul</a>
            <a href="#cara-kerja" className="hover:text-[#1B2420]">Cara Kerja</a>
            <a href="#harga" className="hover:text-[#1B2420]">Harga</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-xs font-bold text-[#1B2420] hover:bg-[#ECE7DD] sm:text-sm"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#1B2420] px-4 py-2 text-xs font-bold text-[#F6F4EF] shadow-xs hover:bg-[#2B3F35] sm:text-sm"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section + Live App Preview */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-14">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#1B2420] p-6 text-[#F6F4EF] shadow-xl sm:p-12 lg:p-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#D9A577]">
                <Smartphone className="h-3.5 w-3.5" />
                Asisten Pintar UMKM • Optimal di HP & Laptop
              </div>
              <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
                Urus Iklan, Stok, & Chat Pelanggan Lebih Cepat dengan Satu Asisten AI.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#E4EDE8]/85 sm:text-base">
                Dibuat khusus untuk pemilik warung, kedai kopi, toko fesyen, ritel, hingga jasa di Indonesia.
                Tidak perlu sewa tim IT atau agensi iklan mahal — SADEWO bekerja otomatis memakai bahasa sehari-hari.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#B05532] px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-[#994728]"
                >
                  Daftar Toko Gratis (10 Konten AI)
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
                >
                  Coba Akun Demo Instan
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#E4EDE8]/75">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#D9A577]" /> Gratis selamanya untuk mulai
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#D9A577]" /> Untuk semua jenis UMKM
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#D9A577]" /> Bisa dipasang di layar HP
                </span>
              </div>
            </div>

            {/* Visual Mockup Aplikasi di HP/Tablet (Tanpa Foto Wajah AI) */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-[#F6F4EF] p-4 text-[#1B2420] shadow-2xl sm:p-5">
                <div className="flex items-center justify-between border-b border-[#1B2420]/10 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1B2420] text-xs font-black text-white">
                      S
                    </div>
                    <div>
                      <p className="text-xs font-extrabold leading-none">SADEWO Copilot</p>
                      <p className="mt-0.5 text-[10px] text-neutral-500">Ringkasan Harian Otomatis</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#E4EDE8] px-2.5 py-0.5 text-[10px] font-bold text-[#2B3F35]">
                    AI Aktif 24 Jam
                  </span>
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-white p-3 shadow-xs">
                    <p className="text-[10px] font-semibold text-neutral-500">Omzet Hari Ini</p>
                    <p className="mt-1 text-base font-extrabold text-[#1B2420]">Rp1.480.000</p>
                    <p className="text-[10px] font-bold text-[#2B3F35]">+18% dari kemarin</p>
                  </div>
                  <div className="rounded-2xl bg-[#E4EDE8] p-3">
                    <p className="text-[10px] font-semibold text-[#2B3F35]">Jadwal Iklan AI</p>
                    <p className="mt-1 text-base font-extrabold text-[#1B2420]">7 Hari Siap</p>
                    <p className="text-[10px] font-bold text-[#B05532]">IG • TikTok • WA</p>
                  </div>
                </div>

                <div className="mt-3 rounded-2xl bg-[#1B2420] p-3.5 text-white">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#D9A577]">
                    <Bot className="h-3.5 w-3.5" /> Saran AI Hari Ini
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#E4EDE8]">
                    &ldquo;Stok barang terlaris tinggal 6 pcs, perkiraan 7 hari butuh 18 pcs. Klik sekali untuk catat belanja & kirim promo WA ke 5 pelanggan lama.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dampak Nyata / Product-Market Fit (Slide 6 PPT) */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#1B2420]/10 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4EDE8] text-[#2B3F35]">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold">Hemat Biaya 70%</p>
                <p className="text-xs text-neutral-600">Jauh lebih hemat dibanding agensi medsos</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-[#1B2420]/10 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECE7DD] text-[#B05532]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold">Pangkas 10 Jam/Mgg</p>
                <p className="text-xs text-neutral-600">Konten, stok, & chat WA dibantu AI otomatis</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-[#1B2420]/10 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4EDE8] text-[#2B3F35]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold">Multi-Toko Aman</p>
                <p className="text-xs text-neutral-600">Setiap UMKM punya ruang data sendiri</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Akar Masalah UMKM yang Diselesaikan AI (Slide 3 PPT) */}
      <section id="masalah" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#B05532]">Kenapa UMKM Butuh SADEWO?</p>
          <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
            Tidak Perlu Repot Memikirkan 3 Beban Utama Ini Lagi
          </h2>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl bg-[#ECE7DD] p-6">
            <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#B05532]">
              Masalah 01
            </span>
            <h3 className="mt-4 text-lg font-extrabold">Promosi Tidak Konsisten</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#1B2420]/80">
              Kehabisan waktu bikin jadwal iklan harian? <strong>AI Autopilot SADEWO</strong> langsung menyusun
              jadwal konten 7 hari, poster katalog, dan caption siap unggah hanya dalam 1 klik.
            </p>
          </div>

          <div className="rounded-3xl bg-[#E4EDE8] p-6">
            <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#2B3F35]">
              Masalah 02
            </span>
            <h3 className="mt-4 text-lg font-extrabold">Catatan Kasir & Online Terpisah</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#1B2420]/80">
              Susah baca pola stok? Cukup ketik catatan jualan harian atau impor CSV Shopee/Tokopedia —
              <strong> AI merapikan data</strong> dan menebak kebutuhan stok minggu depan.
            </p>
          </div>

          <div className="rounded-3xl bg-[#ECE7DD] p-6">
            <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#B05532]">
              Masalah 03
            </span>
            <h3 className="mt-4 text-lg font-extrabold">Keterbatasan Tim Ahli</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#1B2420]/80">
              Belum mampu rekrut analis & admin 24 jam? <strong>SADEWO AI Co-Pilot</strong> siap menjawab
              pertanyaan bisnis pemilik toko dan membalas chat pembeli kapan saja dari HP.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Modul Fitur Utama (Slide 4 PPT) */}
      <section id="fitur" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#B05532]">Isi Aplikasi SADEWO</p>
            <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">4 Modul Lengkap di Satu Dasbor</h2>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold text-[#2B3F35]">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 border border-[#1B2420]/10">
              <Store className="h-3.5 w-3.5 text-[#B05532]" /> Kuliner
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 border border-[#1B2420]/10">
              <Store className="h-3.5 w-3.5 text-[#B05532]" /> Warung & Ritel
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 border border-[#1B2420]/10">
              <Store className="h-3.5 w-3.5 text-[#B05532]" /> Fesyen
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 border border-[#1B2420]/10">
              <Store className="h-3.5 w-3.5 text-[#B05532]" /> Jasa & Waralaba
            </span>
          </div>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-[#1B2420]/10 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B2420] text-white">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold">01. Halaman Utama Pemilik Toko</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Tampilan bersih berbahasa Indonesia sehari-hari. Lihat omzet hari ini, untung bersih, barang paling laris,
              sumber penjualan, dan 3 saran tindakan otomatis dari AI.
            </p>
          </div>

          <div className="rounded-3xl border border-[#1B2420]/10 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2B3F35] text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold">02. Studio Poster & Jadwal Iklan AI</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Unggah foto produk dari HP → langsung jadi poster katalog ukuran Feed 4:5 atau Story 9:16 siap unduh PNG,
              lengkap dengan caption IG/TikTok/WA dan AI Autopilot jadwal 7 hari.
            </p>
          </div>

          <div className="rounded-3xl border border-[#1B2420]/10 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2B3F35] text-white">
              <PackageCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold">03. Penghitung Stok & Prediksi Penjualan</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Catat jualan cukup pakai bahasa chat bebas atau impor CSV kasir/Shopee/Tokopedia. Sistem langsung
              memprediksi kebutuhan stok 7 hari ke depan dan mendeteksi barang kurang laku.
            </p>
          </div>

          <div className="rounded-3xl border border-[#1B2420]/10 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B05532] text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold">04. CRM Promo & Bot Balas Chat WA 24 Jam</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Kelompokkan pembeli (Baru, Langganan, Lama Tidak Belanja, VIP), buat teks promo otomatis dengan AI,
              kirim 1 klik ke WhatsApp, plus uji bot penjawab harga & stok 24 jam.
            </p>
          </div>
        </div>
      </section>

      {/* Alur Kerja 4 Langkah (Slide 4 PPT) */}
      <section id="cara-kerja" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl bg-[#1B2420] p-7 text-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D9A577]">Cara Kerja SADEWO</p>
          <h2 className="mt-1 text-2xl font-extrabold">4 Langkah Sederhana Mulai Naikkan Omzet</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { no: "01", title: "Daftar & Buka Toko", desc: "Daftar gratis dalam 1 menit pakai Email OTP atau Google/GitHub." },
              { no: "02", title: "Masukkan Produk & Catatan", desc: "Input barang atau tempel catatan jualan kasir & marketplace." },
              { no: "03", title: "AI Bekerja Otomatis", desc: "AI susun iklan 7 hari, prediksi stok, dan draf pesan promo WA." },
              { no: "04", title: "Pantau Untung Tiap Hari", desc: "Lihat pertumbuhan omzet dan keputusan belanja langsung dari HP." },
            ].map((step) => (
              <div key={step.no} className="rounded-2xl bg-white/10 p-4">
                <span className="text-xs font-black text-[#D9A577]">LANGKAH {step.no}</span>
                <h3 className="mt-1.5 text-base font-extrabold">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#E4EDE8]/80">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skema Monetisasi (Slide 8 PPT) */}
      <section id="harga" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#B05532]">Harga Transparan untuk UMKM</p>
          <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">Mulai Gratis, Upgrade Saat Usaha Tumbuh</h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-3xl border border-[#1B2420]/10 bg-white p-6">
            <div>
              <p className="text-xs font-bold uppercase text-[#B05532]">01. Freemium & Token</p>
              <p className="mt-2 text-3xl font-extrabold">
                Rp0 <span className="text-sm font-medium text-neutral-500">/ Top-Up Rp25rb</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-neutral-700">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Gratis 10 konten AI & laporan kasir dasar/bln</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Top-Up eceran Rp25rb (+25 token iklan)</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Cocok untuk usaha baru mulai</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-6 block rounded-xl bg-[#ECE7DD] py-3 text-center text-sm font-bold text-[#1B2420] hover:bg-[#e1dacb]"
            >
              Mulai Gratis Sekarang
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border-2 border-[#2B3F35] bg-[#E4EDE8] p-6 shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase text-[#2B3F35]">02. Langganan SaaS Pro</p>
                <span className="rounded-full bg-[#1B2420] px-2.5 py-0.5 text-[10px] font-bold text-[#D9A577]">
                  PALING POPULER
                </span>
              </div>
              <p className="mt-2 text-3xl font-extrabold">
                Rp149rb <span className="text-sm font-medium text-neutral-600">/ bulan</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#1B2420]/90">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Otomasi konten harian (+300 token AI/bln)</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Dasbor prediksi stok 7 hari penuh</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> AI Co-Pilot 24 jam & promo WA segmen</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-6 block rounded-xl bg-[#1B2420] py-3 text-center text-sm font-bold text-white hover:bg-[#2B3F35]"
            >
              Coba Paket Pro
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#1B2420]/10 bg-white p-6">
            <div>
              <p className="text-xs font-bold uppercase text-[#B05532]">03. Lisensi B2B & Mitra</p>
              <p className="mt-2 text-3xl font-extrabold">
                Rp499rb <span className="text-sm font-medium text-neutral-500">/ bulan</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-neutral-700">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Dasbor multi-cabang waralaba & koperasi</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Kuota besar +1.000 token AI per bulan</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2B3F35]" /> Integrasi dinas UMKM & pendampingan</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-6 block rounded-xl bg-[#B05532] py-3 text-center text-sm font-bold text-white hover:bg-[#994728]"
            >
              Daftar Mitra B2B
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#1B2420]/10 bg-white/60 py-8 text-center">
        <p className="text-xs font-bold text-[#1B2420]">
          SADEWO — AI Mengubah Data UMKM Menjadi Pertumbuhan Nyata
        </p>
        <p className="mt-1 text-[11px] text-neutral-500">
          Kelompok 6 Technopreneurship • Program Studi Sistem Informasi, FILKOM, Universitas Pamulang (05SIFK003)
        </p>
      </footer>
    </div>
  );
}
