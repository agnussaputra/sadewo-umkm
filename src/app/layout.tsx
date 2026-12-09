import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SADEWO — Asisten Pintar AI untuk UMKM Indonesia",
  description:
    "Aplikasi asisten pintar UMKM untuk bikin iklan otomatis, merapikan stok & prediksi penjualan, serta menjaga pelanggan lewat WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen bg-[#F6F4EF] text-[#1E2723]">
        {children}
      </body>
    </html>
  );
}
