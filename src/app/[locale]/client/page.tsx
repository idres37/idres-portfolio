import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { ClientGallery } from "@/components/client/ClientGallery";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "gallery" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

/**
 * /[locale]/client/ and /[locale]/client/<gallery-id>/ (served by a Pages Function, see functions/[locale]/client).
 * The gallery content is fetched from a Cloudflare Pages Function after password check —
 * nothing private is in this static page.
 */
export default async function ClientAreaPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gallery");
  return (
    <section className="container-x pt-14 pb-24 sm:pt-20">
      <h1 className="h-section mb-10">{t("title")}</h1>
      <ClientGallery />
    </section>
  );
}
