import type { Metadata } from "next";
import { Instrument_Serif, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/shared/navbar";
import Footer from "@/components/shared/footer";
import BackToTop from "@/components/shared/back-to-top";
import SmoothScroll from "@/components/shared/smooth-scroll";

// Display face. 400 only by design — never apply font-weight to font-serif,
// the browser will synthesise a fake bold and wreck the contrast.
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
  metadataBase: new URL("https://barelyfairy.vercel.com"),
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
    url: "https://barelyfairy.vercel.com",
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
        <SmoothScroll />
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <BackToTop />
      </body>
    </html>
  );
}
