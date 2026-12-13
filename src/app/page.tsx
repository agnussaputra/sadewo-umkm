import SadewoLogo from "@/components/SadewoLogo";
import Link from "next/link";
import PublicAiDemo from "@/components/PublicAiDemo";
import { UMKM_SHOWCASE_LIST } from "@/lib/umkm-themes";
import {
  ArrowRight,
  ScanLine,
  Image as ImageIcon,
  Store,
  Mic,
  MessageCircle,
  Check,
  X as XIcon,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Clock,
  TrendingUp,
  ChevronDown,
  Lock,
  QrCode,
  Bot,
} from "lucide-react";

const PRICING_TIERS = [
  {
    name: "Starter Gratis",
    price: "Rp 0",
    period: "/ selamanya",
    desc: "Cocok untuk warung & usaha baru yang ingin mulai rapi.",
    cta: "Mulai Gratis",
    href: "/register",
    highlight: false,
    features: [
      "10 Kuota AI gratis setiap bulan",
      "Etalase Toko Online & Struk Digital",
      "Scan Nota Belanja otomatis ke stok",
      "WhatsApp CRM Direct 1-Klik",
    ],
  },
  {
    name: "Top-Up Hemat",
    price: "Rp 25.000",
    period: "sekali bayar",
    desc: "Tambah kuota kapan saja tanpa terikat langganan bulanan.",
    cta: "Coba Top-Up",
    href: "/register",
    highlight: false,
    features: [
      "+50 Kuota Poster & Scan Nota AI",
      "Edit foto produk asli dengan FLUX.2 AI",
      "Tipografi poster HD 0% typo",
      "Bayar mudah via QRIS / Transfer Bank",
    ],
  },
  {
    name: "Pro UMKM",
    price: "Rp 149.000",
    period: "/ bulan",
    desc: "Pilihan utama toko aktif yang ingin omzet naik rutin.",
    cta: "Pilih Paket Pro",
    href: "/register",
    highlight: true,
    badge: "Paling Laris",
    features: [
      "300 Kuota AI/bulan (Poster, Nota, Copywriting)",
      "Voice Action Agent catat penjualan lewat suara",
      "WhatsApp CRM Broadcast & Bot 24 Jam",
      "Prediksi Stok 7 Hari & Radar Promo Anti-Sepi",
      "Prioritas bantuan setup toko via WhatsApp",
    ],
  },
  {
    name: "Bisnis B2B",
    price: "Rp 499.000",
    period: "/ bulan",
    desc: "Untuk toko besar, kedai ramai, & usaha multi-cabang.",
    cta: "Pilih Bisnis B2B",
    href: "/register",
    highlight: false,
    features: [
      "1.500 Kuota AI/bulan untuk seluruh tim",
      "Pendampingan penuh WhatsApp Business API",
      "Laporan margin & omzet eksekutif",
      "Dukungan onboarding tim langsung",
    ],
  },
];

const BEFORE_AFTER = [
  {
    old: "Nota belanja grosir menumpuk & sering hilang, lupa harga modal.",
    now: "Foto nota 3 detik, semua barang & harga modal langsung masuk stok.",
  },
  {
    old: "Bingung bikin poster promosi, desain sering berantakan atau typo.",
    now: "Upload foto asli produk, AI rapikan studio + tipografi HD 0% typo.",
  },
  {
    old: "Pelanggan beli sekali lalu lupa, tidak pernah di-follow up.",
    now: "WhatsApp CRM 1-klik sapa otomatis + pengingat promo pelanggan setia.",
  },
  {
    old: "Stok barang laris mendadak kosong saat jam ramai.",
    now: "Prediksi stok 7 hari otomatis memberi peringatan sebelum habis.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Buka Akun 30 Detik dari HP",
    desc: "Cukup nama usaha, kategori UMKM, dan nomor WhatsApp. Langsung dapat 10 kuota AI gratis.",
  },
  {
    num: "02",
    title: "Foto Nota atau Tambah Produk",
    desc: "Arahkan kamera HP ke nota kulakan—AI membaca nama barang, jumlah, dan modal otomatis.",
  },
  {
    num: "03",
    title: "Bagikan Etalase & Promo WA",
    desc: "Sebarkan link toko online ke WhatsApp & IG. Pesanan masuk langsung tercatat + struk digital.",
  },
];

const USE_CASE_SCENARIOS = [
  {
    type: "Warung Sembako & Kelontong",
    impact: "Hemat ±1,5 jam/hari rekap belanja",
    story: "Nota belanja agen langsung difoto lewat HP, stok beras/minyak otomatis bertambah dan langsung muncul pengingat saat sisa menipis.",
  },
  {
    type: "Kedai Kopi & Minuman",
    impact: "Poster promo jadi dalam 15 detik",
    story: "Cukup foto gelas minuman dari HP, SADEWO bantu poles tampilan promo bersih tanpa typo lengkap dengan harga dan nomor WA.",
  },
  {
    type: "Kuliner Rumahan & Katering",
    impact: "Order rapi tanpa chat berantakan",
    story: "Pembeli tinggal pilih menu di link Etalase, pilih QRIS/Transfer, lalu langsung dapat struk digital yang terhubung ke WhatsApp toko.",
  },
];

const FAQS = [
  {
    q: "Apakah harus punya laptop atau komputer untuk memakai SADEWO?",
    a: "Tidak perlu sama sekali. SADEWO dirancang khusus untuk HP Android maupun iPhone—bisa langsung dipasang ke layar utama (PWA) seperti aplikasi biasa.",
  },
  {
    q: "Kalau kuota AI gratis 10/bulan habis, apakah data toko saya hilang?",
    a: "Tidak. Semua data stok, catatan transaksi, pelanggan, dan link Etalase Online tetap aktif dan tersimpan aman. Kamu bisa lanjut top-up mulai Rp 25.000 kapan saja tanpa kontrak.",
  },
  {
    q: "Bagaimana keamanan data penjualan dan daftar pelanggan saya?",
    a: "Setiap akun toko terisolasi penuh di database cloud terenkripsi. Hanya pemilik akun yang dapat melihat omzet, modal, dan daftar nomor WhatsApp pelanggannya.",
  },
  {
    q: "Apakah pembayarannya harus pakai kartu kredit?",
    a: "Tidak perlu kartu kredit. Pembelian kuota atau langganan Pro UMKM mendukung QRIS dan Transfer Bank lokal yang biasa dipakai sehari-hari.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#111827] pb-20 md:pb-0">
      {/* Architectural Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-[#F4F6F8]/94 backdrop-blur-md">
        <div className="mx-auto flex h-15 sm:h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <SadewoLogo size="sm" />
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold text-[#4B5563] md:flex">
            <a href="#cara-kerja" className="hover:text-[#111827] transition-colors">Cara Kerja</a>
            <a href="#fitur" className="hover:text-[#111827] transition-colors">Fitur Utama</a>
            <a href="#harga" className="hover:text-[#111827] transition-colors">Harga Paket</a>
            <a href="#faq" className="hover:text-[#111827] transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2 text-xs font-semibold text-[#4B5563] hover:text-[#111827] transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#00B14F] hover:bg-[#009944] px-3.5 sm:px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors"
            >
              Coba Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile-First Commercial Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-14">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF3] border border-[#BBF7D0] px-3 py-1 text-[11px] font-bold text-[#00B14F]">
              <Smartphone className="h-3.5 w-3.5" />
              100% Ringan di HP • Khusus UMKM Indonesia
            </div>

            <h1 className="font-editorial text-[34px] sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-[#111827]">
              Kelola stok, poster iklan, &amp; pelanggan WhatsApp cukup dari satu HP.
            </h1>

            <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#4B5563] max-w-lg">
              Dibuat untuk pemilik warung, kedai kopi, kuliner, hingga butik. Foto nota belanja langsung jadi stok, bicara catat omzet, dan jualan otomatis lewat Etalase Online &amp; WhatsApp CRM.
            </p>

            {/* Primary CTA Stack — Full width on mobile for thumb ergonomics */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <Link
                href="/register"
                className="shimmer-btn inline-flex items-center justify-center gap-2 rounded-full bg-[#00B14F] hover:bg-[#009944] px-6 py-3.5 text-xs sm:text-[13px] font-extrabold text-white shadow-lg shadow-[#00B14F]/25 transition active:scale-[0.97]"
              >
                Buka Akun Gratis (10 Kuota AI)
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#coba-ai"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hairline hover:border-[#111827] px-5 py-3.5 text-xs sm:text-[13px] font-semibold text-[#111827] transition"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#00B14F]" />
                Coba Demo AI Langsung
              </a>
            </div>

            {/* Trust Micro-Badges */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-[11px] font-medium text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#00B14F]" /> Tanpa kartu kredit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#00B14F]" /> Aktif dalam 30 detik
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#00B14F]" /> Data toko tersimpan aman
              </span>
            </div>
          </div>

          {/* Mobile App Command Preview Card — Shows exact value on HP */}
          <div className="lg:col-span-6 animate-fade-up">
            <div className="animate-float mx-auto max-w-md lg:max-w-none rounded-3xl bg-gradient-to-br from-[#00883D] via-[#00B14F] to-[#10C965] p-5 sm:p-6 text-white shadow-xl shadow-[#00B14F]/25 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-semibold text-white/80">Simulasi Tampilan HP Pemilik Toko</span>
                </div>
                <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-bold text-[#FEF08A]">
                  Real-Time Cloud
                </span>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/12 p-4">
                <p className="text-[11px] text-white/75">Penjualan Hari Ini</p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">Rp 1.845.000</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                    <TrendingUp className="h-3 w-3" /> +24%
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-black/20 p-2">
                    <p className="text-[10px] text-white/65">Order WA</p>
                    <p className="text-xs font-bold tabular-nums mt-0.5">18 struk</p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-2">
                    <p className="text-[10px] text-white/65">Nota Scan</p>
                    <p className="text-xs font-bold tabular-nums mt-0.5">4 nota</p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-2">
                    <p className="text-[10px] text-white/65">Stok Aman</p>
                    <p className="text-xs font-bold text-[#FEF08A] tabular-nums mt-0.5">96%</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div className="rounded-xl bg-white text-[#111827] p-3 flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-[#ECFDF3] text-[#00B14F] flex items-center justify-center shrink-0">
                    <ScanLine className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold leading-tight">Scan Nota AI</p>
                    <p className="text-[10px] text-[#6B7280] truncate">Foto nota → stok rapi</p>
                  </div>
                </div>
                <div className="rounded-xl bg-white text-[#111827] p-3 flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                    <Mic className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold leading-tight">Perintah Suara</p>
                    <p className="text-[10px] text-[#6B7280] truncate">Ucapkan → langsung tercatat</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gojek-Style 8-Icon Visual Feature Dock (Instant Visual Scan on HP) */}
      <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
        <div className="rounded-3xl bg-white hairline p-4 sm:p-6 shadow-xs">
          <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-8 sm:gap-3">
            {[
              { label: "Scan Nota", href: "/register", bg: "bg-[#00B14F] text-[#FEF08A]", Icon: ScanLine },
              { label: "Poster AI", href: "/register", bg: "bg-amber-100 text-amber-700", Icon: ImageIcon },
              { label: "Bot WA 24j", href: "/register", bg: "bg-emerald-100 text-emerald-700", Icon: MessageCircle },
              { label: "Suara AI", href: "/register", bg: "bg-sky-100 text-sky-700", Icon: Mic },
              { label: "Etalase", href: "/register", bg: "bg-violet-100 text-violet-700", Icon: Store },
              { label: "Struk QRIS", href: "/register", bg: "bg-rose-100 text-rose-700", Icon: QrCode },
              { label: "Prediksi", href: "/register", bg: "bg-teal-100 text-teal-700", Icon: TrendingUp },
              { label: "Asisten AI", href: "#coba-ai", bg: "bg-[#F1F5F9] text-[#111827]", Icon: Bot },
            ].map(({ label, href, bg, Icon }) => (
              <Link
                key={label}
                href={href}
                className="flex flex-col items-center gap-1.5 active:scale-95 transition group"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${bg} shadow-xs group-hover:scale-105 transition`}>
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </div>
                <span className="text-[11px] font-bold text-[#111827] text-center leading-tight">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Before vs After Comparison — High Conviction for UMKM */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl bg-white hairline p-5 sm:p-8 space-y-6">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#00B14F]">Kenapa UMKM Pindah ke SADEWO</p>
            <h2 className="font-editorial mt-1 text-2xl sm:text-4xl text-[#111827]">
              Berhenti pusing urus catatan manual setiap malam.
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {BEFORE_AFTER.map((row, idx) => (
              <div key={idx} className="rounded-2xl bg-[#F8FAFC] hairline p-4 space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-[#6B7280]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <XIcon className="h-2.5 w-2.5" />
                  </span>
                  <span className="line-through decoration-red-300">{row.old}</span>
                </div>
                <div className="flex items-start gap-2 text-xs font-semibold text-[#111827]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#00B14F] text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span>{row.now}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Steps How It Works */}
      <section id="cara-kerja" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#00B14F]">Semudah Main WhatsApp</p>
          <h2 className="font-editorial mt-1 text-2xl sm:text-4xl text-[#111827]">
            Mulai berjualan lebih rapi dalam 3 langkah.
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((st) => (
            <div key={st.num} className="rounded-2xl bg-white hairline p-5 space-y-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF3] text-xs font-extrabold text-[#00B14F] tabular-nums">
                {st.num}
              </span>
              <h3 className="text-sm font-bold text-[#111827]">{st.title}</h3>
              <p className="text-xs leading-relaxed text-[#4B5563]">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Core Commercial Pillars */}
      <section id="fitur" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 max-w-xl">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#00B14F]">5 Mesin Pertumbuhan Toko</p>
          <h2 className="font-editorial mt-1 text-2xl sm:text-4xl text-[#111827]">
            Semua alat yang dibutuhkan toko modern dalam satu aplikasi.
          </h2>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl bg-white hairline p-5 space-y-2.5">
            <div className="h-10 w-10 rounded-xl bg-[#ECFDF3] text-[#00B14F] flex items-center justify-center">
              <ScanLine className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">Scan Nota Belanja Otomatis</h3>
            <p className="text-xs leading-relaxed text-[#4B5563]">
              Foto nota kulakan dari HP—AI langsung membaca daftar barang, jumlah, dan harga modal ke stok toko plus prediksi 7 hari ke depan.
            </p>
          </div>

          <div className="rounded-2xl bg-white hairline p-5 space-y-2.5">
            <div className="h-10 w-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
              <ImageIcon className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">Studio Poster AI 0% Typo</h3>
            <p className="text-xs leading-relaxed text-[#4B5563]">
              Upload foto produk asli dari HP untuk dipoles FLUX.2 AI, lalu tipografi harga &amp; nomor WA dirender tajam bebas salah eja.
            </p>
          </div>

          <div className="rounded-2xl bg-white hairline p-5 space-y-2.5">
            <div className="h-10 w-10 rounded-xl bg-[#ECFDF3] text-[#00B14F] flex items-center justify-center">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">WhatsApp CRM &amp; Broadcast</h3>
            <p className="text-xs leading-relaxed text-[#4B5563]">
              Simpan otomatis pelanggan, buat draf promo AI sesuai target, dan kirim lewat Direct 1-Klik, Fonnte, atau Meta Cloud API.
            </p>
          </div>

          <div className="rounded-2xl bg-white hairline p-5 space-y-2.5">
            <div className="h-10 w-10 rounded-xl bg-[#F1F5F9] text-[#111827] flex items-center justify-center">
              <Mic className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">Voice Action Agent</h3>
            <p className="text-xs leading-relaxed text-[#4B5563]">
              Tangan sedang sibuk melayani pembeli? Cukup tekan tombol mic dan ucapkan penjualan atau restok—SADEWO langsung mencatat ke database.
            </p>
          </div>

          <div className="rounded-2xl bg-white hairline p-5 space-y-2.5 sm:col-span-2">
            <div className="h-10 w-10 rounded-xl bg-[#00B14F] text-[#FEF08A] flex items-center justify-center">
              <Store className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">Etalase Online Publik + AI Personal Shopper + Struk Digital</h3>
            <p className="text-xs leading-relaxed text-[#4B5563]">
              Setiap toko langsung punya link etalase siap dibagikan ke bio Instagram &amp; Status WA. Pembeli bisa tanya rekomendasi produk ke AI, checkout cepat (QRIS/Transfer/Tunai), dan menerima struk digital real-time.
            </p>
          </div>
        </div>
      </section>

      {/* UMKM Scenarios (Honest, Realistic Use Cases) */}
      <section id="jenis-usaha" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#00B14F]">Cocok untuk Berbagai Jenis Usaha</p>
          <h2 className="font-editorial mt-1 text-2xl sm:text-4xl text-[#111827]">
            Dirancang mengikuti ritme kerja UMKM sehari-hari.
          </h2>
        </div>

        {/* Horizontal swipeable showcase on mobile */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 sm:grid sm:grid-cols-3 lg:grid-cols-5">
          {UMKM_SHOWCASE_LIST.map((item) => (
            <div key={item.key} className="w-56 sm:w-auto shrink-0 overflow-hidden rounded-2xl bg-white hairline">
              <div className="relative aspect-[4/3] bg-[#E5E7EB]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.heroImage} alt={item.label} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <p className="absolute bottom-2.5 left-3 right-3 text-xs font-bold text-white">{item.label}</p>
              </div>
              <div className="p-3">
                <p className="text-[11px] text-[#4B5563] line-clamp-2">{item.tagline}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-3.5 md:grid-cols-3">
          {USE_CASE_SCENARIOS.map((sc) => (
            <div key={sc.type} className="rounded-2xl bg-white hairline p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#111827]">{sc.type}</span>
              </div>
              <span className="inline-block rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[10px] font-bold text-[#00B14F]">
                {sc.impact}
              </span>
              <p className="text-xs leading-relaxed text-[#4B5563]">{sc.story}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Live AI Demo */}
      <section id="coba-ai" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <PublicAiDemo />
      </section>

      {/* Commercial Pricing Section — Horizontal Snap Swipe on Mobile */}
      <section id="harga" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 max-w-xl">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#00B14F]">Harga Transparan untuk UMKM</p>
          <h2 className="font-editorial mt-1 text-2xl sm:text-4xl text-[#111827]">
            Mulai gratis hari ini, upgrade hanya saat usaha makin ramai.
          </h2>
          <p className="mt-1.5 text-xs text-[#6B7280] sm:hidden">
            Geser ke samping untuk melihat semua paket →
          </p>
        </div>

        <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`w-[82vw] max-w-[310px] md:w-auto md:max-w-none shrink-0 snap-center rounded-2xl p-5 flex flex-col justify-between transition ${
                tier.highlight
                  ? "bg-[#00B14F] text-white shadow-lg ring-2 ring-[#FEF08A]/60"
                  : "bg-white hairline text-[#111827]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">{tier.name}</h3>
                  {tier.badge && (
                    <span className="rounded-full bg-[#FEF08A] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111827]">
                      {tier.badge}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold tabular-nums">{tier.price}</span>
                  <span className={`text-[11px] ${tier.highlight ? "text-white/75" : "text-[#6B7280]"}`}>
                    {tier.period}
                  </span>
                </div>
                <p className={`mt-2 text-xs leading-relaxed ${tier.highlight ? "text-white/80" : "text-[#4B5563]"}`}>
                  {tier.desc}
                </p>

                <ul className="mt-4 space-y-2 border-t border-current/10 pt-4 text-xs">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${tier.highlight ? "text-[#FEF08A]" : "text-[#00B14F]"}`}
                      />
                      <span className={tier.highlight ? "text-white/90" : "text-[#374151]"}>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.href}
                className={`mt-6 block rounded-xl py-3 text-center text-xs font-bold transition ${
                  tier.highlight
                    ? "bg-[#FEF08A] text-[#111827] hover:bg-[#FDE047]"
                    : "bg-[#111827] text-white hover:bg-[#1F2937]"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion Khusus Pelaku UMKM */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-6 text-center">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#00B14F]">Pertanyaan Umum</p>
          <h2 className="font-editorial mt-1 text-2xl sm:text-4xl text-[#111827]">
            Masih ragu? Ini jawaban yang sering ditanyakan pemilik toko.
          </h2>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl bg-white hairline px-4 py-3.5 open:border-[#00B14F]/40 transition"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[#111827]">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#6B7280] transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563] border-t border-[#F1F5F9] pt-2.5">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#00883D] via-[#00B14F] to-[#10C965] px-6 py-10 text-center text-white shadow-lg shadow-[#00B14F]/20 space-y-4">
          <h2 className="font-editorial text-3xl sm:text-4xl max-w-xl mx-auto leading-tight">
            Siap bikin toko kamu lebih rapi dan omzet lebih terkontrol hari ini?
          </h2>
          <p className="text-xs sm:text-sm text-white/80 max-w-md mx-auto">
            Daftar gratis dalam 30 detik langsung dari HP. Dapatkan 10 kuota AI untuk langsung coba Scan Nota &amp; Poster Iklan.
          </p>
          <div className="pt-1">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FEF08A] hover:bg-[#FDE047] px-7 py-3.5 text-xs sm:text-sm font-extrabold text-[#111827] shadow-sm transition"
            >
              Mulai Gratis Sekarang <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-[#6B7280]">
          <SadewoLogo size="sm" subtitle="Asisten Bisnis AI UMKM Indonesia" />
          <p className="text-center sm:text-right text-[11px]">
            © {new Date().getFullYear()} SADEWO • Platform Digitalisasi UMKM Indonesia
          </p>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Conversion Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E5E7EB] bg-white/95 px-4 pt-2.5 pb-safe backdrop-blur-md shadow-[0_-4px_20px_rgba(20,20,19,0.06)] md:hidden">
        <div className="flex items-center gap-2.5">
          <a
            href="#harga"
            className="rounded-xl bg-[#F4F6F8] hairline px-3.5 py-2.5 text-xs font-bold text-[#111827]"
          >
            Harga
          </a>
          <Link
            href="/register"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00B14F] py-2.5 text-xs font-bold text-white shadow-xs active:scale-[0.99]"
          >
            Mulai Gratis (10 Kuota AI) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
