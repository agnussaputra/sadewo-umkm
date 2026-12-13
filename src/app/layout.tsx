import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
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
  themeColor: "#F4F6F8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#F4F6F8] font-sans text-[#111827] antialiased selection:bg-[#00B14F] selection:text-white">
        {children}
      </body>
    </html>
  );
}
