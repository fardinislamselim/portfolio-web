import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Providers } from "@/components/providers";
import { getSettings } from "@/lib/api";
import type { SiteSetting } from "@/types";
import "./globals.css";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const fallback = {
  siteName: "Md Fardin Islam Selim",
  seoTitle: "Md Fardin Islam Selim — Full Stack Web Developer",
  seoDescription:
    "Full stack web developer in Dhaka building fast, accessible products with Next.js, TypeScript, Node.js and PostgreSQL.",
  keywords: ["full stack developer", "Next.js", "TypeScript", "Node.js", "PostgreSQL"],
  ogImageUrl: "/images/og-cover.svg",
};

export async function generateMetadata(): Promise<Metadata> {
  let settings: SiteSetting | null = null;
  try {
    settings = await getSettings();
  } catch {
    // The public site should still render if the API is briefly unavailable.
  }

  const siteName = settings?.siteName ?? fallback.siteName;
  const title = settings?.seoTitle ?? fallback.seoTitle;
  const description = settings?.seoDescription ?? fallback.seoDescription;
  const ogImage = settings?.ogImageUrl ?? fallback.ogImageUrl;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s — ${siteName}`,
    },
    description,
    keywords: settings?.keywords ?? fallback.keywords,
    authors: [{ name: siteName, url: SITE_URL }],
    creator: siteName,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_URL,
      siteName,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    icons: {
      icon: settings?.faviconUrl ?? "/favicon.svg",
      shortcut: settings?.faviconUrl ?? "/favicon.svg",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    alternates: { canonical: SITE_URL },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
