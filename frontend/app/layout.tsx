import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";

import { CookieBanner } from "@/components/CookieBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Metrika } from "@/components/Metrika";
import { AuthProvider } from "@/components/AuthProvider";
import { CartProvider } from "@/components/cart/CartProvider";
import { MobileTabBar } from "@/components/nav/MobileTabBar";
import { JsonLd } from "@/components/seo/JsonLd";
import { ToastProvider } from "@/components/ui/Toast";
import { loadCatalogGroups } from "@/lib/catalogNav";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/nav";
import { organizationJsonLd, SITE_URL } from "@/lib/seo";
import { fetchSettings } from "@/lib/settings";

import "./globals.css";

const onest = Onest({
  subsets: ["cyrillic", "latin"],
  variable: "--font-sans-family",
  display: "swap",
});

const description = "Интернет-магазин оргтехники, канцелярии и товаров для офиса.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s — ${SITE_NAME}`,
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description,
    locale: "ru_RU",
    type: "website",
    siteName: SITE_NAME,
    url: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#113963",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, groups] = await Promise.all([fetchSettings(), loadCatalogGroups()]);
  return (
    <html lang="ru">
      <body className={`${onest.variable} flex min-h-dvh flex-col antialiased`}>
        <JsonLd data={organizationJsonLd(settings)} />
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <Header settings={settings} groups={groups} />
              <main className="flex-1 bg-background pb-20 lg:pb-0">{children}</main>
              <Footer settings={settings} groups={groups} />
              <MobileTabBar />
              <CookieBanner />
              <Metrika settings={settings} />
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
