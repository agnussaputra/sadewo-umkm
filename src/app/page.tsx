import Link from "next/link";
import PublicAiDemo from "@/components/PublicAiDemo";
import { UMKM_SHOWCASE_LIST } from "@/lib/umkm-themes";
import { ArrowRight, ScanLine, Image as ImageIcon, Store } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#141413]">
      {/* Minimalist Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E3DC] bg-[#F7F6F2]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141413] text-xs font-extrabold text-white">
              S
            </div>
            <span className="text-base font-bold tracking-tight">SADEWO</span>
          </Link>

          <nav className="hidden items-center gap-8 text-xs font-semibold text-[#6B6860] md:flex">
            <a href="#jenis-usaha" className="hover:text-[#141413]">Jenis Usaha</a>
            <a href="#fitur" className="hover:text-[#141413]">Cara Kerja</a>
            <a href="#coba-ai" className="hover:text-[#141413]">Coba Langsung</a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-xs font-semibold text-[#6B6860] hover:text-[#141413]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A28] transition"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#1B4332]">Asisten Bisnis untuk UMKM Indonesia</p>
            <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.06] tracking-tight text-[#141413]">
              Catat stok dari foto nota, buat poster jadi, dan kelola toko dari HP.
            </h1>
            <p className="text-sm leading-relaxed text-[#6B6860] max-w-lg">
              Dirancang sederhana agar pemilik warung, kedai kopi, kuliner, hingga butik bisa memperbarui stok tanpa paham database, membuat materi promosi utuh, dan melayani pembeli lewat etalase online.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] px-6 py-3 text-xs font-semibold text-white transition"
              >
                Mulai Gratis
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/toko/kedai-kopi-sadewo"
                className="inline-flex items-center gap-2 rounded-xl bg-white hairline hover:border-[#141413] px-5 py-3 text-xs font-semibold text-[#141413] transition"
              >
                Lihat Contoh Etalase
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl hairline bg-white p-2">
              <div className="relative aspect-[16/11] overflow-hidden rounded-xl bg-[#141413]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85"
                  alt="Operasional UMKM modern"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Capabilities — Clean Hairline Cards */}
      <section id="fitur" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white hairline p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B4332] text-white">
              <ScanLine className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h2 className="text-base font-bold text-[#141413]">Scan Nota Belanja</h2>
            <p className="text-xs leading-relaxed text-[#6B6860]">
              Foto nota kulakan dari warung atau agen. Item, jumlah, dan harga modal langsung terbaca dan memperbarui stok tokomu otomatis.
            </p>
          </div>
          <div className="rounded-2xl bg-white hairline p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F0EA] text-[#141413]">
              <ImageIcon className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h2 className="text-base font-bold text-[#141413]">Studio Poster AI</h2>
            <p className="text-xs leading-relaxed text-[#6B6860]">
              Bukan tempelan template kaku. AI merancang poster iklan utuh siap unggah ke Instagram dan WhatsApp, termasuk dari foto produk aslimu.
            </p>
          </div>
          <div className="rounded-2xl bg-white hairline p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F0EA] text-[#141413]">
              <Store className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h2 className="text-base font-bold text-[#141413]">Etalase &amp; Struk Digital</h2>
            <p className="text-xs leading-relaxed text-[#6B6860]">
              Pembeli dapat memilih produk dibantu asisten rekomendasi, langsung memesan, menerima struk digital, dan stok otomatis terpotong.
            </p>
          </div>
        </div>
      </section>

      {/* Adaptive UMKM Showcase */}
      <section id="jenis-usaha" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#141413]">
            Menyesuaikan setiap jenis usaha
          </h2>
          <p className="text-xs text-[#6B6860] max-w-sm">
            Foto etalase, contoh nota, dan saran promosi otomatis menyesuaikan bidang bisnis yang kamu pilih.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UMKM_SHOWCASE_LIST.map((item) => (
            <div key={item.key} className="overflow-hidden rounded-2xl bg-white hairline">
              <div className="aspect-[16/10] bg-[#EAE7DF] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.heroImage} alt={item.label} className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <h3 className="text-sm font-bold text-[#141413]">{item.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B6860]">{item.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PublicAiDemo />

      <footer className="border-t border-[#E6E3DC] bg-white py-8 text-center text-xs text-[#6B6860]">
        <p className="font-semibold text-[#141413]">SADEWO — Asisten Bisnis UMKM Indonesia</p>
        <p className="mt-1">Kelompok 6 · Program Studi Sistem Informasi · Universitas Pamulang</p>
      </footer>
    </div>
  );
}
