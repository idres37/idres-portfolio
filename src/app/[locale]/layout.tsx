import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, Inter, Lora, Noto_Naskh_Arabic } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { dirOf, isLocale, locales, type Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppFloat } from "@/components/client/WhatsApp";
import { RevealObserver } from "@/components/client/RevealObserver";
import { Analytics } from "@/components/client/Analytics";
import { ServiceWorkerRegister } from "@/components/client/ServiceWorkerRegister";
import { MotionFX } from "@/components/client/MotionFX";
import { localBusinessLd, personLd } from "@/lib/seo";

// Two weights only (400 + 600), self-hosted by next/font at build time.
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600"],
  variable: "--font-arabic",
  display: "swap",
});
const latin = Inter({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-latin", display: "swap" });
// Serif display faces for headings only.
const serifLatin = Lora({ subsets: ["latin"], weight: ["600"], variable: "--font-serif-latin", display: "swap" });
const serifArabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["600"], variable: "--font-serif-arabic", display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: "#f4f4f5",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(site.url),
    title: { default: t("siteTitle"), template: t("titleTemplate") },
    description: t("siteDescription"),
    applicationName: site.name[locale],
    authors: [{ name: site.name.en, url: site.url }],
    creator: site.name.en,
    manifest: `/${locale}/manifest.webmanifest`,
    icons: {
      icon: [
        { url: "/icons/icon.svg", type: "image/svg+xml" },
        { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    openGraph: { images: [{ url: "/og/default.jpg", width: 1200, height: 630 }] },
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir={dirOf(locale as Locale)} className={`${arabic.variable} ${latin.variable} ${serifLatin.variable} ${serifArabic.variable}`}>
      <head>
        {/* Enables reveal-on-scroll only when JS runs (content stays visible without JS). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');" +
              "(function(){var r=function(){var h=document.querySelectorAll('.hero-portrait');for(var i=0;i<h.length;i++)h[i].classList.add('is-ready')};" +
              "var f=function(e){var t=e.target;if(t&&t.closest&&t.closest('.hero-portrait'))r()};" +
              "document.addEventListener('load',f,true);document.addEventListener('error',f,true);setTimeout(r,4000)})()",
          }}
        />
      </head>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Header locale={locale} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer locale={locale} />
          <WhatsAppFloat />
          <RevealObserver />
          <MotionFX />
          <Analytics />
          <ServiceWorkerRegister />
        </NextIntlClientProvider>
        <JsonLd data={[personLd(locale), localBusinessLd(locale)]} />
      </body>
    </html>
  );
}
