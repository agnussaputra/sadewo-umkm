import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SADEWO — Asisten Pintar AI untuk UMKM Indonesia",
  description:
    "Platform SaaS berbasis AI untuk semua UMKM Indonesia: bikin iklan & jadwal konten 7 hari otomatis, satukan catatan kasir & marketplace, prediksi stok, dan jaga pelanggan WhatsApp 24 jam.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SADEWO",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1B2420",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className="min-h-screen bg-[#F6F4EF] text-[#1B2420] antialiased selection:bg-[#B05532] selection:text-white">
        {children}
      </body>
    </html>
  );
}
