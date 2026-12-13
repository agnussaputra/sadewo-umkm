import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SADEWO — Asisten Bisnis AI untuk UMKM Indonesia",
  description:
    "Kelola stok dari foto nota, buat poster promosi jadi oleh AI, kirim promo WhatsApp CRM, dan hadirkan etalase toko online modern untuk UMKM Indonesia.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SADEWO",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#F7F6F2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${instrumentSerif.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#F7F6F2] font-sans text-[#141413] antialiased selection:bg-[#1B4332] selection:text-white">
        {children}
      </body>
    </html>
  );
}
