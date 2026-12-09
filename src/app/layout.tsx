import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WCC Studio — Manajemen & Reservasi Konten Pernikahan",
  description: "Sistem manajemen jadwal, pembayaran, dan portal booking Wedding Content Creator.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${cormorant.variable}`}>
      <body className="antialiased min-h-screen bg-[#FAF8F5] text-stone-900 font-sans">
        {children}
      </body>
    </html>
  );
}
