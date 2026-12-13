import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { Insights } from "@/components/client/Insights";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "insights" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

/** Private: /ar/insights/ — needs ADMIN_PASSWORD + Plausible API key (see README). */
export default async function InsightsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("insights");
  const titles = Object.fromEntries(getProjects(locale).map((p) => [p.slug, p.title]));
  return (
    <section className="container-x pt-14 pb-24 sm:pt-20">
      <h1 className="h-section">{t("title")}</h1>
      <p className="mt-3 mb-10 text-muted">{t("intro")}</p>
      <Insights titles={titles} />
    </section>
  );
}
