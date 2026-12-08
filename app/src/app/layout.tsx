import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VALEN & CO. — Curated Lifestyle, Tech & Home Essentials",
    template: "%s | VALEN & CO.",
  },
  description:
    "Discover thoughtfully engineered electronics, tailored apparel, architectural home objects, and outdoor essentials with Cash on Delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-screen font-sans antialiased selection:bg-stone-900 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
