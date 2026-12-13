import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { categories } from "@/lib/schemas";
import { pageMeta } from "@/lib/seo";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/Section";
import { WorkFilter } from "@/components/client/WorkFilter";
import { FinalCta } from "@/components/sections";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "work" });
  return pageMeta({ locale, path: "/work", title: t("title"), description: t("intro") });
}

export default async function WorkPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("work");
  const projects = getProjects(locale);
  const counts = Object.fromEntries(categories.map((c) => [c, projects.filter((p) => p.category === c).length]));

  return (
    <>
      <section className="container-x pt-14 pb-20 sm:pt-20">
        <SectionHeading as="h1" title={t("title")} intro={t("intro")} />
        <WorkFilter categories={categories} counts={counts}>
          <ul id="work-grid" className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <li key={p.slug} data-item={p.category} className="reveal" style={{ ["--reveal-delay" as string]: `${(i % 3) * 70}ms` }}>
                <ProjectCard project={p} locale={locale} categoryLabel={t(p.category)} priority={i < 2} />
              </li>
            ))}
          </ul>
        </WorkFilter>
      </section>
      <FinalCta locale={locale} />
    </>
  );
}
