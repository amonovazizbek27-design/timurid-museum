import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { BreakReminder } from "@/components/layout/BreakReminder";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HowToPlayDialog } from "@/components/layout/HowToPlay";
import { OfflineBadge } from "@/components/layout/OfflineBadge";
import { Providers } from "@/components/layout/Providers";
import { SkipLink } from "@/components/layout/SkipLink";
import { Toaster } from "@/components/layout/Toaster";
import { BASE_PATH } from "@/lib/utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://flagmind.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "FlagMind — Guess the Flag, unlimited", template: "%s · FlagMind" },
  description:
    "Free, ad-free geography game. Reveal small round pieces of a hidden flag and guess the country. Unlimited rounds, 195 countries, six modes, English, Russian and Uzbek.",
  applicationName: "FlagMind",
  keywords: ["flag quiz", "guess the flag", "geography game", "flags of the world", "викторина флаги", "bayroqlar oʻyini", "educational game"],
  authors: [{ name: "FlagMind" }],
  category: "education",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "FlagMind",
    title: "FlagMind — Guess the Flag, unlimited",
    description: "Reveal pieces of a hidden flag and guess the country. Free, no ads, no sign-up, works offline.",
    url: "/",
    images: [{ url: `${BASE_PATH}/og.png`, width: 1200, height: 630, alt: "FlagMind" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FlagMind — Guess the Flag, unlimited",
    description: "Reveal pieces of a hidden flag and guess the country. Free, no ads, no sign-up.",
    images: [`${BASE_PATH}/og.png`],
  },
  robots: { index: true, follow: true },
  appleWebApp: { capable: true, title: "FlagMind", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico`, sizes: "any" },
      { url: `${BASE_PATH}/icon.svg`, type: "image/svg+xml" },
    ],
    apple: `${BASE_PATH}/apple-touch-icon.png`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

/** Applies the saved theme / motion / language before the first paint (no flash). */
const bootScript = `(function(){try{var s=(JSON.parse(localStorage.getItem('flagmind-settings')||'{}').state)||{};var t=s.theme||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;if(d)e.classList.add('dark');if(s.motion==='reduce')e.classList.add('motion-reduce');if(s.motion==='full')e.classList.add('motion-full');var m={en:'en',ru:'ru',uz:'uz-Latn','uz-Cyrl':'uz-Cyrl'};if(s.locale&&m[s.locale])e.lang=m[s.locale];}catch(_){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={GeistMono.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <SkipLink />
          <OfflineBadge />
          <Header />
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-6 sm:pt-8">
            {children}
          </main>
          <Footer />
          <HowToPlayDialog />
          <BreakReminder />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
