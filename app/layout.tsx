import type { Metadata, Viewport } from "next";
import PixelScript from "@/components/PixelScript";
import "./globals.css";

export const metadata: Metadata = {
  title: "BelajarPas — Kuis Gaya Belajar",
  description:
    "Jawab 8 pertanyaan singkat dan temukan gaya belajarmu: visual, auditori, atau kinestetik, lengkap dengan tips belajar.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        {children}
        <PixelScript />
      </body>
    </html>
  );
}
