import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { getAbout, getGear, getProjects } from "@/lib/content";
import { isRealUrl } from "@/lib/social";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="eyebrow mb-3 border-b border-line pb-1">{children}</h2>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const about = getAbout();
  return { ...pageMeta({ locale, path: "/cv", title: "CV", description: about.hire.summary[locale] }), robots: { index: false, follow: true } };
}

/**
 * One-page printable CV. `npm run cv:pdf` prints /en/cv/ to public/cv/idres-alsharif-cv.pdf
 * (the file behind the "Download CV" button). Edit the content in content/about.json.
 */
export default async function CvPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("hire");
  const ta = await getTranslations("about");
  const about = getAbout();
  const gear = getGear();
  const featured = getProjects(locale).filter((p) => p.featured).slice(0, 3);

  return (
    <article className="container-x max-w-4xl py-14 print:max-w-none print:p-0 print:text-[10.5pt]" data-cv>
      <header className="flex flex-col gap-2 border-b border-line pb-6">
        <h1 className="text-4xl print:text-3xl">{site.name[locale]}</h1>
        <p className="text-lg text-muted">{about.hire.headline[locale]}</p>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted" dir="ltr">
          <span>{site.contact.phoneDisplay}</span>
          <span>{site.contact.email}</span>
          {isRealUrl(site.social.linkedin) && <span>{site.social.linkedin.replace(/^https?:\/\/(www\.)?/, "")}</span>}
          <span>{site.url.replace(/^https?:\/\//, "")}</span>
          <span>{site.location.primary[locale]}</span>
        </p>
      </header>

      <div className="mt-8 grid gap-10 md:grid-cols-[2fr_1fr] print:mt-5 print:grid-cols-[2fr_1fr] print:gap-8">
        <div className="space-y-8 print:space-y-5">
          <section>
            <H>{t("profile")}</H>
            <p>{about.hire.summary[locale]}</p>
          </section>
          <section>
            <H>{t("results")}</H>
            <ul className="list-disc space-y-1 ps-5">
              {about.hire.results[locale].map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
          <section>
            <H>{ta("timeline")}</H>
            <ol className="space-y-3 print:space-y-2">
              {[...about.timeline].reverse().map((e) => (
                <li key={e.year} className="print-avoid grid grid-cols-[5rem_1fr] gap-3">
                  <span className="text-sm text-muted tabular-nums">{e.year}</span>
                  <span>
                    <strong className="font-semibold">{e.title[locale]}</strong>
                    <span className="block text-sm text-muted">{e.body[locale]}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <H>{t("selected")}</H>
            <ul className="space-y-2">
              {featured.map((p) => (
                <li key={p.slug} className="print-avoid">
                  <strong className="font-semibold">{p.title}</strong> <span className="text-sm text-muted">— {p.client}{locale === "ar" ? "، " : ", "}{p.year}</span>
                  <span className="block text-sm text-muted print:hidden">{p.summary}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="space-y-8 print:space-y-5">
          <section>
            <H>{t("roles")}</H>
            <ul className="space-y-1 text-sm">{about.hire.roles[locale].map((r) => <li key={r}>{r}</li>)}</ul>
          </section>
          <section>
            <H>{t("tools")}</H>
            <ul className="space-y-1 text-sm">
              {about.tools.map((tool) => (
                <li key={tool.name} className="flex justify-between gap-2">
                  <span>{tool.name}</span>
                  <span className="text-muted">{tool.level[locale]}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <H>{t("skills")}</H>
            <ul className="space-y-1 text-sm">{about.skills[locale].map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
          <section>
            <H>{t("languages")}</H>
            <ul className="space-y-1 text-sm">{about.hire.languages[locale].map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
          <section className="print:hidden">
            <H>{ta("gear")}</H>
            <ul className="space-y-1 text-sm">{gear.map((g) => <li key={g.name}>{g.name}</li>)}</ul>
          </section>
        </aside>
      </div>
    </article>
  );
}
