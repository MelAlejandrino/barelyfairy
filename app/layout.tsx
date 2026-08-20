import type { Metadata } from "next";
import { Instrument_Serif, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/shared/navbar";
import Footer from "@/components/shared/footer";
import { SITE_URL } from "@/lib/constant";

// Display face. 400 only by design — never apply a font-weight utility to
// font-serif, the browser will synthesise a fake bold and wreck the contrast.
// Swap candidates that need no other change: Bodoni_Moda, Playfair_Display.
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Barely Fairy",
    template: "%s | Barely Fairy",
  },
  description:
    "Handmade crochet pieces by Mary — amigurumi, flowers, and accessories crafted with care and love from the Philippines.",
  keywords: [
    "crochet",
    "amigurumi",
    "handmade",
    "Philippines",
    "crochet flowers",
    "crochet accessories",
    "Barely Fairy",
  ],
  openGraph: {
    title: "Barely Fairy",
    description:
      "Handmade crochet pieces by Mary — amigurumi, flowers, and accessories crafted with care and love from the Philippines.",
    type: "website",
    url: SITE_URL,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Barely Fairy — Handmade Crochet",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Barely Fairy",
    description: "Handmade crochet pieces crafted with care and love.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body className="flex min-h-svh flex-col">
        {/* Keyboard users land here first: one link, then the page. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-on-primary"
        >
          Skip to content
        </a>
        <Navbar />
        <div id="main" className="flex-1">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
