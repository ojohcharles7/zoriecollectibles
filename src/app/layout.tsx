import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/config";
import { AppProviders } from "@/components/providers/AppProviders";
import { ThemeScript } from "@/components/providers/ThemeScript";
import { VersionWatcher } from "@/components/providers/VersionWatcher";
import { APP_VERSION } from "@/lib/version";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Zorie Collectibles — Jewellery That Tells Your Story",
    template: "%s — Zorie Collectibles",
  },
  description:
    "Handcrafted bead jewellery, gemstone bracelets and customized name pieces, made with care in Nigeria. Shop securely, pay by transfer.",
  openGraph: {
    type: "website",
    siteName: "Zorie Collectibles",
    title: "Zorie Collectibles — Jewellery That Tells Your Story",
    description:
      "Handcrafted bead jewellery, gemstone bracelets and customized name pieces from Nigeria. Pay securely by transfer.",
    url: SITE_URL,
    images: [{ url: "/logo.png" }],
  },
  twitter: {
    card: "summary",
    title: "Zorie Collectibles — Jewellery That Tells Your Story",
    description:
      "Handcrafted bead jewellery, gemstone bracelets and customized name pieces from Nigeria.",
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/icons/apple-touch-icon-v2.png",
  },
  appleWebApp: {
    capable: true,
    title: "Zorie",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf3ea" },
    { media: "(prefers-color-scheme: dark)", color: "#080605" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${serif.variable} ${sans.variable} antialiased`}>
        <VersionWatcher version={APP_VERSION} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
