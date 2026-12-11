import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

// Aeonik (lusion.co's grotesk) — self-hosted woff2 in /public/fonts.
// IBM Plex Mono is lusion's exact mono companion.
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plexmono",
  weight: ["400", "500"],
  display: "swap",
});

// Inter variable (wght 100–900 + opsz 14–32) — the variable-weight partner
// for the VariableProximity displays (Aeonik ships static weights only, so
// the proximity weight-morph runs on the closest grotesk). Rest state
// (wght 400/500) reads nearly identical to Aeonik at the same sizes.
const interVar = Inter({
  subsets: ["latin"],
  variable: "--font-inter-var",
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DXPERIENCE — AI-Forward UX & Full-Stack Engineering",
  description:
    "I design and engineer AI-native product experiences — from strategy and research to production React. Case studies in fintech, insurtech, social and entertainment.",
  keywords: [
    "DXPERIENCE",
    "product design",
    "AI UX",
    "full-stack engineering",
    "Next.js",
    "design partner",
    "case studies",
  ],
  authors: [{ name: "DXPERIENCE" }],
  icons: { icon: "/logo.svg" },
  openGraph: {
    title: "DXPERIENCE — AI-Forward UX & Full-Stack Engineering",
    description:
      "I design and engineer AI-native product experiences that ship, scale and convert.",
    type: "website",
    images: [
      {
        url: "/share-image.jpg",
        width: 1200,
        height: 630,
        alt: "DXPERIENCE — AI-Forward UX & Full-Stack Engineering preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/share-image.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        /* Browser extensions (Grammarly etc.) inject data-* attributes onto
           <body> before React hydrates — suppressHydrationWarning keeps that
           harmless attribute drift from reporting as a hydration mismatch. */
        suppressHydrationWarning
        className={`${plexMono.variable} ${interVar.variable} antialiased bg-background text-foreground`}
      >
        {/* Preload the two workhorse Aeonik weights (Regular + Medium) so
            first paint never waits on a font swap */}
        <link
          rel="preload"
          href="/fonts/Aeonik-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/Aeonik-Medium.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
