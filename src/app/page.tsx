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
  ShieldCheck,
  Sparkles,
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

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141413]">
      {/* Architectural Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E3DC] bg-[#F7F6F2]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <SadewoLogo size="md" />
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold text-[#5C5B57] md:flex">
            <a href="#fitur" className="hover:text-[#141413] transition-colors">Fitur Utama</a>
            <a href="#jenis-usaha" className="hover:text-[#141413] transition-colors">Jenis Usaha</a>
            <a href="#harga" className="hover:text-[#141413] transition-colors">Harga Paket</a>
            <a href="#coba-ai" className="hover:text-[#141413] transition-colors">Coba AI</a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-xs font-semibold text-[#5C5B57] hover:text-[#141413] transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#1B4332] hover:bg-[#143326] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E9F5EE] border border-[#B7E4C7] px-3.5 py-1 text-[11px] font-semibold text-[#1B4332]">
              <Sparkles className="h-3.5 w-3.5" />
              Platform Asisten Bisnis AI #1 untuk UMKM Indonesia
            </div>

            <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.06] tracking-tight text-[#141413]">
              Foto nota jadi stok, bicara catat omzet, dan jualan otomatis di WhatsApp.
            </h1>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[#5C5B57] max-w-lg">
              Satu aplikasi ringan di HP untuk pemilik warung, kedai kopi, kuliner, hingga butik. Tanpa ribet Excel—stok selalu rapi, poster iklan 0% typo, dan pelanggan terus kembali lewat WhatsApp CRM.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] px-6 py-3.5 text-xs font-bold text-white shadow-sm transition"
              >
                Buka Akun Gratis (10 Kuota AI)
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/toko/kedai-kopi-sadewo"
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E6E3DC] hover:border-[#141413] px-5 py-3.5 text-xs font-semibold text-[#141413] transition"
              >
                Lihat Contoh Etalase
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[11px] font-medium text-[#5C5B57]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" /> Gratis tanpa kartu kredit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1B4332]" /> Siap pakai di HP &amp; Laptop
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#1B4332]" /> Pembayaran QRIS &amp; Transfer
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E6E3DC] bg-white p-2.5 shadow-sm">
              <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-[#141413]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85"
                  alt="Operasional UMKM modern dengan SADEWO"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div className="bg-white/95 backdrop-blur-sm rounded-xl px-3.5 py-2.5 shadow-md">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B4332]">Otomatisasi Harian</p>
                    <p className="text-xs font-bold text-[#141413] mt-0.5">
                      Scan Nota → Stok &amp; Etalase Sinkron dalam 5 Detik
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Core Capabilities — Clean Editorial Bento */}
      <section id="fitur" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-6">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B4332]">
            5 Mesin Utama dalam 1 Aplikasi
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#141413] mt-1">
            Semua yang dibutuhkan UMKM untuk naik kelas
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-6">
          <div className="md:col-span-2 rounded-2xl bg-white border border-[#E6E3DC] p-6 space-y-3 hover:border-[#1B4332]/40 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B4332] text-white">
              <ScanLine className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="text-base font-bold text-[#141413]">Scan Nota Belanja AI</h3>
            <p className="text-xs leading-relaxed text-[#5C5B57]">
              Foto nota kulakan tulisan tangan maupun struk kasir. Barang, jumlah, dan harga modal langsung terbaca dan memperbarui stok tokomu otomatis.
            </p>
          </div>

          <div className="md:col-span-2 rounded-2xl bg-white border border-[#E6E3DC] p-6 space-y-3 hover:border-[#1B4332]/40 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9F5EE] text-[#1B4332]">
              <ImageIcon className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="text-base font-bold text-[#141413]">Studio Poster 0% Typo</h3>
            <p className="text-xs leading-relaxed text-[#5C5B57]">
              Sulap foto produk dari HP menjadi poster iklan kelas agensi dengan tipografi HD anti-typo—siap unggah ke Instagram, TikTok, dan Status WA.
            </p>
          </div>

          <div className="md:col-span-2 rounded-2xl bg-white border border-[#E6E3DC] p-6 space-y-3 hover:border-[#1B4332]/40 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9F5EE] text-[#1B4332]">
              <Mic className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="text-base font-bold text-[#141413]">Perintah Suara (Voice Agent)</h3>
            <p className="text-xs leading-relaxed text-[#5C5B57]">
              Tangan sedang sibuk melayani pembeli? Cukup ucapkan “Catat penjualan kopi 2” atau “Tambah stok gula 10”, AI langsung mengeksekusi ke sistem.
            </p>
          </div>

          <div className="md:col-span-3 rounded-2xl bg-white border border-[#E6E3DC] p-6 space-y-3 hover:border-[#1B4332]/40 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9F5EE] text-[#1B4332]">
              <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="text-base font-bold text-[#141413]">WhatsApp CRM &amp; Bot 24 Jam</h3>
            <p className="text-xs leading-relaxed text-[#5C5B57]">
              Kirim promo 1-klik ke pelanggan lama langsung di WhatsApp, pakai AI Penyelamat Chat untuk membantu closing, dan hubungkan Fonnte / Cloud API agar bot balas chat otomatis berbasis stok asli 24 jam.
            </p>
          </div>

          <div className="md:col-span-3 rounded-2xl bg-white border border-[#E6E3DC] p-6 space-y-3 hover:border-[#1B4332]/40 transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9F5EE] text-[#1B4332]">
              <Store className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="text-base font-bold text-[#141413]">Etalase Online &amp; Struk Digital</h3>
            <p className="text-xs leading-relaxed text-[#5C5B57]">
              Setiap toko otomatis mendapat link katalog online sendiri dengan AI Personal Shopper. Pembeli pesan sendiri, terima struk digital, dan stok langsung terpotong otomatis.
            </p>
          </div>
        </div>
      </section>

      {/* Adaptive UMKM Showcase */}
      <section id="jenis-usaha" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B4332]">
              Adaptif Semua Sektor
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#141413] mt-1">
              Menyesuaikan setiap jenis usaha
            </h2>
          </div>
          <p className="text-xs text-[#5C5B57] max-w-sm">
            Tampilan etalase, prediksi stok, dan gaya promosi otomatis menyesuaikan bidang bisnis yang kamu pilih.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UMKM_SHOWCASE_LIST.map((item) => (
            <div key={item.key} className="overflow-hidden rounded-2xl bg-white border border-[#E6E3DC] hover:border-[#1B4332]/40 transition-colors">
              <div className="aspect-[16/10] bg-[#EAE7DF] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.heroImage} alt={item.label} className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <h3 className="text-sm font-bold text-[#141413]">{item.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5C5B57]">{item.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Commercial Pricing Section */}
      <section id="harga" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B4332]">
            Harga Transparan &amp; Ramah UMKM
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[#141413] mt-1">
            Mulai gratis, upgrade saat omzet naik
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5B57] mt-2">
            Semua paket sudah termasuk Etalase Toko Online, Scan Nota, dan WhatsApp CRM. Bayar mudah via QRIS, GoPay, OVO, DANA, atau Transfer Bank.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-5 flex flex-col justify-between ${
                tier.highlight
                  ? "bg-[#1B4332] text-white shadow-lg ring-1 ring-[#1B4332]"
                  : "bg-white text-[#141413] border border-[#E6E3DC]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">{tier.name}</h3>
                  {tier.badge && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E9C46A] text-[#141413]">
                      {tier.badge}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold tabular-nums">{tier.price}</span>
                  <span className={`text-[11px] ${tier.highlight ? "text-white/75" : "text-[#5C5B57]"}`}>
                    {tier.period}
                  </span>
                </div>
                <p className={`mt-1.5 text-xs leading-relaxed ${tier.highlight ? "text-white/80" : "text-[#5C5B57]"}`}>
                  {tier.desc}
                </p>

                <ul className="mt-4 space-y-2 text-xs">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                          tier.highlight ? "text-[#E9C46A]" : "text-[#1B4332]"
                        }`}
                      />
                      <span className={tier.highlight ? "text-white/90" : "text-[#3F3E3B]"}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.href}
                className={`mt-6 block text-center py-2.5 px-4 rounded-xl text-xs font-bold transition ${
                  tier.highlight
                    ? "bg-[#E9C46A] hover:bg-[#DFB553] text-[#141413]"
                    : "bg-[#141413] hover:bg-[#2B2B29] text-white"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <PublicAiDemo />

      {/* Final Conversion Banner */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl bg-[#1B4332] text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="font-editorial text-3xl sm:text-4xl leading-tight">
              Siap ubah HP kamu jadi asisten bisnis 24 jam?
            </h2>
            <p className="text-xs sm:text-sm text-white/80">
              Daftar dalam 1 menit, langsung dapat 10 kuota AI gratis dan link Etalase Online yang siap dibagikan ke pelangganmu.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E9C46A] hover:bg-[#DFB553] px-6 py-3.5 text-xs font-bold text-[#141413] transition"
            >
              Daftar UMKM Gratis
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E6E3DC] bg-white py-8 px-4 text-center text-xs text-[#5C5B57]">
        <div className="flex justify-center mb-3">
          <SadewoLogo size="sm" />
        </div>
        <p className="font-semibold text-[#141413]">SADEWO — Asisten Bisnis AI untuk UMKM Indonesia</p>
        <p className="mt-1 text-[11px] text-[#8E8B82]">
          © 2026 SADEWO Teknologi UMKM · Dikembangkan bersama Prodi Sistem Informasi Universitas Pamulang
        </p>
      </footer>
    </div>
  );
}
