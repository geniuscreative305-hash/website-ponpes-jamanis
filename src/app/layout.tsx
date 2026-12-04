import type { Metadata } from "next";
import { Suspense } from "react";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getPublicSiteSettings } from "@/lib/data";
import NavigationLoader from "@/components/public/NavigationLoader";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.tabTitle || settings.siteName,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.metaDescription,
    icons: settings.faviconUrl
      ? {
          icon: settings.faviconUrl,
          shortcut: settings.faviconUrl,
        }
      : undefined,
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: settings.siteName,
      title: settings.tabTitle || settings.siteName,
      description: settings.metaDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.tabTitle || settings.siteName,
      description: settings.metaDescription,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getPublicSiteSettings();
  return (
    <html lang="id" className={`${plusJakarta.variable} ${playfair.variable}`}>
      <head>
        <link rel="dns-prefetch" href="https://public.blob.vercel-storage.com" />
        <link
          rel="preconnect"
          href="https://public.blob.vercel-storage.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <Suspense fallback={null}>
          <NavigationLoader faviconUrl={settings.faviconUrl} />
        </Suspense>
        {children}
      </body>
    </html>
  );
}

