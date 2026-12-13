import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjectsByCategory } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/Section";
import { FinalCta, ReelsRow } from "@/components/sections";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return pageMeta({ locale, path: "/reels", title: t("reelsTitle"), description: t("reelsBody") });
}

export default async function ReelsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tw = await getTranslations("work");
  const caseStudies = getProjectsByCategory(locale, "reels");

  return (
    <>
      <section className="container-x pt-14 pb-20 sm:pt-20">
        <SectionHeading as="h1" title={t("reelsTitle")} intro={t("reelsBody")} />
        <ReelsRow locale={locale} limit={24} heading={false} />
      </section>
      {caseStudies.length > 0 && (
        <section className="container-x pb-20">
          <SectionHeading title={tw("reels")} />
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {caseStudies.map((p) => (
              <li key={p.slug} className="reveal">
                <ProjectCard project={p} locale={locale} categoryLabel={tw(p.category)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <FinalCta locale={locale} />
    </>
  );
}
