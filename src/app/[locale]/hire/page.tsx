import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { getAbout, getProjects } from "@/lib/content";
import { lp } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { Icon } from "@/components/Icon";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/Section";
import { TrackClick } from "@/components/client/TrackClick";
import { VideoLightbox } from "@/components/client/VideoLightbox";
import { WhatsAppButton, WhatsAppContextSetter } from "@/components/client/WhatsApp";
import { Picture } from "@/components/Picture";
import { isRealUrl } from "@/lib/social";
import { SplitWords } from "@/components/SplitWords";
import { StatsStrip } from "@/components/sections";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "hire" });
  const about = getAbout();
  return pageMeta({ locale, path: "/hire", title: `${t("title")} — ${about.hire.headline[locale]}`, description: about.hire.summary[locale], type: "profile" });
}

export default async function HirePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("hire");
  const tc = await getTranslations("cta");
  const tw = await getTranslations("work");
  const about = getAbout();
  const { hire } = about;
  const selected = getProjects(locale)
    .filter((p) => p.featured)
    .slice(0, 4);

  return (
    <>
      <WhatsAppContextSetter ctx={{ type: "hire" }} />
      <section className="container-x pt-14 pb-16 sm:pt-20">
        <p className="eyebrow reveal">{t("eyebrow")}</p>
        <h1 className="h-display reveal mt-4 max-w-4xl">
          <SplitWords text={hire.headline[locale]} />
        </h1>
        <p className="reveal mt-6 max-w-2xl text-lg text-muted">{hire.summary[locale]}</p>
        <p className="reveal mt-3 max-w-2xl text-sm text-muted">{t("relocation")}</p>

        <div className="reveal mt-10 flex flex-wrap gap-3">
          <TrackClick event="CV Download" props={{ locale }}>
            <a href={site.cvPdf} download className="btn-primary" data-testid="cv-download">
              <Icon name="download" size={18} /> {tc("downloadCv")}
            </a>
          </TrackClick>
          {isRealUrl(site.social.linkedin) && (
            <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Icon name="linkedin" size={18} /> {t("linkedin")}
            </a>
          )}
          <WhatsAppButton source="hire" ctx={{ type: "hire" }} variant="ghost" />
          <Link href={lp(locale, "/portfolio-pdf")} className="btn-ghost">
            {t("buildPdf")}
          </Link>
        </div>
      </section>

      {site.introVideoYoutubeId && (
        <section className="container-x pb-16">
          <VideoLightbox
            video={{ provider: "youtube", id: site.introVideoYoutubeId, vertical: false, chapters: [] }}
            title={t("intro")}
            className="w-full"
          >
            <span className="relative block aspect-video overflow-hidden rounded-(--radius-card)">
              <Picture src={about.portrait} alt="" sizes="100vw" fill />
            </span>
          </VideoLightbox>
        </section>
      )}

      <StatsStrip locale={locale} />

      <section className="container-x section grid gap-14 lg:grid-cols-2">
        <div>
          <h2 className="h-section mb-6">{t("results")}</h2>
          <ul className="space-y-4">
            {hire.results[locale].map((r) => (
              <li key={r} className="flex gap-3 text-lg">
                <Icon name="check" className="mt-1.5 shrink-0 text-accent" />
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <h2 className="eyebrow mb-4">{t("roles")}</h2>
            <ul className="space-y-2">
              {hire.roles[locale].map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow mb-4">{t("languages")}</h2>
            <ul className="space-y-2">
              {hire.languages[locale].map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow mb-4">{t("tools")}</h2>
            <ul className="space-y-2">
              {about.tools.map((tool) => (
                <li key={tool.name} className="flex justify-between gap-3">
                  <span>{tool.name}</span>
                  <span className="text-sm text-muted">{tool.level[locale]}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow mb-4">{t("skills")}</h2>
            <ul className="space-y-2 text-sm text-muted">
              {about.skills[locale].map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-x pb-24">
        <SectionHeading title={t("selected")} action={{ href: lp(locale, "/work"), label: tc("seeAll") }} />
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
          {selected.map((p) => (
            <li key={p.slug} className="reveal">
              <ProjectCard project={p} locale={locale} categoryLabel={tw(p.category)} sizes="(min-width: 640px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
