import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

const bengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  display: "swap",
  variable: "--font-bengali",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sakorihub.com"),
  title: {
    default: "SakoriHub — Assam & Northeast India Job Openings",
    template: "%s | SakoriHub",
  },
  description:
    "Daily government, private, walk-in and PSU job openings for Assam and Northeast India. Every listing links straight to the official notification — no login, no ads.",
  applicationName: "SakoriHub",
  keywords: [
    "Assam jobs",
    "Northeast India jobs",
    "Assam Govt recruitment",
    "Guwahati walk-in jobs",
    "Assam career",
    "SakoriHub",
  ],
  authors: [{ name: "SakoriHub" }],
  creator: "SakoriHub",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "https://sakorihub.com",
    siteName: "SakoriHub",
    locale: "en_IN",
    title: "SakoriHub — Assam & Northeast India Job Openings",
    description:
      "Verified government and private job openings across Assam and the Northeast, each linking straight to the official notification.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SakoriHub — Assam & Northeast India Job Openings",
    description:
      "Verified government and private job openings across Assam and the Northeast, each linking straight to the official notification.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#047857",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${bengali.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        {children}
        {/* Cloudflare Web Analytics — afterInteractive keeps it off the
            critical path so the beacon never blocks first paint. */}
        <Script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "12e3bb2db3aa4ab7bea318bb377bb46d"}'
          strategy="afterInteractive"
        />
        {/* Vercel Web Analytics — page-view insights for Vercel deployments. */}
        <Analytics />
      </body>
    </html>
  );
}
