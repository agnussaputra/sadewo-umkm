import Link from "next/link";
import { Sparkles, BarChart3, PackageCheck, MessageCircle, ArrowRight, CheckCircle2 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1E2723]">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#1E2723]/10 bg-[#F6F4EF]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E2723] text-sm font-black text-[#F6F4EF]">
              S
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight">SADEWO</span>
              <span className="ml-2 hidden rounded-full bg-[#E5EDE9] px-2.5 py-0.5 text-xs font-semibold text-[#2D4036] sm:inline-block">
                AI untuk UMKM
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#1E2723] hover:bg-[#ECE8DF]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#1E2723] px-4 py-2 text-sm font-semibold text-[#F6F4EF] hover:bg-[#2D4036]"
            >
              Coba Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <div className="rounded-3xl bg-[#1E2723] p-8 text-[#F6F4EF] sm:p-14">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D8A47F]">
            Asisten Pintar UMKM Indonesia • Kelompok 6 UNPAM
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">
            Bikin Iklan Otomatis, Rapikan Stok, & Jaga Pelanggan WhatsApp dalam Satu Aplikasi.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E5EDE9]/85 sm:text-lg">
            SADEWO membantu pemilik warung, kedai kopi, toko baju, dan UMKM menaikkan omzet tanpa perlu
            sewa tim IT atau agensi iklan mahal. Bahasa sehari-hari, langsung jalan dari HP dan laptop.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#A85534] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#91472A]"
            >
              Coba Demo Instan (Kedai Kopi Sadewo)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
            >
              Daftar Toko Gratis (10 Konten AI/Bln)
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Modul Fitur Utama */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#A85534]">4 Modul Utama SADEWO</p>
          <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Semua Kebutuhan Toko Ada di Satu Tempat</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl bg-[#ECE8DF] p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E2723] text-white">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#A85534]">01. Halaman Utama Pemilik Toko</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#1E2723]/80">
              Tampilan sederhana berbahasa Indonesia sehari-hari. Langsung lihat uang masuk hari ini,
              barang paling laris, dan stok yang harus segera dibeli.
            </p>
          </div>

          <div className="rounded-2xl bg-[#E5EDE9] p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2D4036] text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#2D4036]">02. Pembuat Poster & Tulisan Iklan Otomatis</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#1E2723]/80">
              Cukup unggah foto barang dari HP, AI langsung membuatkan poster katalog siap unduh,
              caption promosi untuk Instagram/TikTok/WhatsApp, dan saran jam unggah.
            </p>
          </div>

          <div className="rounded-2xl bg-[#E5EDE9] p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2D4036] text-white">
              <PackageCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#2D4036]">03. Penghitung Stok & Perkiraan Penjualan</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#1E2723]/80">
              Gabungkan catatan kasir toko dan penjualan online (Shopee/Tokopedia) lewat input cepat
              atau impor CSV untuk menebak kebutuhan stok minggu depan dan barang kurang laku.
            </p>
          </div>

          <div className="rounded-2xl bg-[#ECE8DF] p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A85534] text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#A85534]">04. Pengirim Promo & Balas Chat WA Otomatis</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#1E2723]/80">
              Kelompokkan pembeli (baru, langganan, lama tidak belanja), kirim pesan promo sekali klik,
              dan uji asisten balas pertanyaan harga/stok 24 jam penuh.
            </p>
          </div>
        </div>
      </section>

      {/* Paket Harga */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#A85534]">Skema Langganan Terjangkau</p>
          <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Mulai Gratis, Tumbuh Sesuai Skala Usaha</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-[#1E2723]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase text-[#A85534]">01. Freemium & Token</p>
            <p className="mt-2 text-3xl font-extrabold">Rp0 <span className="text-base font-medium text-neutral-500">/ Rp25rb</span></p>
            <ul className="mt-4 space-y-2 text-sm text-[#1E2723]/80">
              <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#2D4036]" /> Gratis 10 konten AI & laporan kasir dasar per bulan</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#2D4036]" /> Top-Up Token eceran Rp25.000 untuk kampanye musiman</li>
            </ul>
          </div>

          <div className="rounded-2xl border-2 border-[#2D4036] bg-[#E5EDE9] p-6">
            <p className="text-xs font-bold uppercase text-[#2D4036]">02. Langganan SaaS Pro</p>
            <p className="mt-2 text-3xl font-extrabold">Rp149rb <span className="text-base font-medium text-neutral-600">/ bln</span></p>
            <ul className="mt-4 space-y-2 text-sm text-[#1E2723]/85">
              <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#2D4036]" /> Otomasi konten harian (+300 token AI/bln)</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#2D4036]" /> Dasbor prediksi stok penuh & promo WA segmen</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#1E2723]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase text-[#A85534]">03. Lisensi B2B & Mitra</p>
            <p className="mt-2 text-3xl font-extrabold">Rp499rb <span className="text-base font-medium text-neutral-500">/ bln</span></p>
            <ul className="mt-4 space-y-2 text-sm text-[#1E2723]/80">
              <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#2D4036]" /> Dasbor multi-cabang untuk waralaba, koperasi & dinas UMKM</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#2D4036]" /> Kuota besar 1.000 token AI & dukungan prioritas</li>
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#1E2723]/10 py-8 text-center text-xs text-[#1E2723]/60">
        © 2026 SADEWO — AI Mengubah Data UMKM Menjadi Pertumbuhan Nyata • Kelompok 6 Sistem Informasi UNPAM (05SIFK003)
      </footer>
    </div>
  );
}
