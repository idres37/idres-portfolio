import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import {
  ClientsStrip,
  FeaturedWork,
  FinalCta,
  Hero,
  IndustriesList,
  InstagramGrid,
  ReelsRow,
  ServicesSummary,
  StatsStrip,
  Testimonials,
} from "@/components/sections";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    ...pageMeta({ locale, path: "/", title: t("siteTitle"), description: t("siteDescription"), image: "/og/default.jpg" }),
    title: { absolute: t("siteTitle") },
  };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const featured = getProjects(locale)
    .filter((p) => p.featured)
    .slice(0, 5);

  return (
    <>
      <Hero locale={locale} />
      <FeaturedWork locale={locale} projects={featured} />
      <ClientsStrip locale={locale} />
      <ServicesSummary locale={locale} />
      <StatsStrip locale={locale} />
      <ReelsRow locale={locale} />
      <Testimonials locale={locale} />
      <IndustriesList locale={locale} />
      <InstagramGrid locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}
