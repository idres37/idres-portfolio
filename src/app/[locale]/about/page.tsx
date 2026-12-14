import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getAbout, getGear, getJournal } from "@/lib/content";
import { lp } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { Icon } from "@/components/Icon";
import { Picture } from "@/components/Picture";
import { SectionHeading } from "@/components/Section";
import { SplitWords } from "@/components/SplitWords";
import { FinalCta, StatsStrip } from "@/components/sections";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  const about = getAbout();
  return pageMeta({ locale, path: "/about", title: t("title"), description: about.story[locale].slice(0, 155), type: "profile" });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const about = getAbout();
  const gear = getGear();
  const bts = getJournal(locale).filter((p) => p.bts);

  return (
    <>
      <section className="container-x grid gap-12 pt-14 pb-20 sm:pt-20 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-20">
        <div className="reveal relative aspect-[4/5] overflow-hidden rounded-(--radius-card)">
          <Picture src={about.portrait} alt={about.portraitAlt[locale]} sizes="(min-width: 1024px) 45vw, 100vw" fill priority />
        </div>
        <div>
          <h1 className="h-display reveal">
            <SplitWords text={t("title")} />
          </h1>
          <div className="reveal mt-8 space-y-4 text-lg leading-relaxed text-muted">
            {about.story[locale].split("\n\n").map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x section border-t border-line" aria-labelledby="timeline-h">
        <SectionHeading id="timeline-h" title={t("timeline")} />
        <ol className="relative ms-2 border-s border-line">
          {about.timeline.map((item, i) => (
            <li key={item.year} className="reveal relative ps-8 pb-12 last:pb-0" style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
              <span className="absolute -start-[5px] top-2 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
              <p className="text-sm text-accent tabular-nums">{item.year}</p>
              <h3 className="mt-1 text-xl">{item.title[locale]}</h3>
              <p className="mt-2 max-w-xl text-muted">{item.body[locale]}</p>
            </li>
          ))}
        </ol>
      </section>

      {about.experience && (
        <section className="container-x section border-t border-line" aria-labelledby="experience-h">
          <SectionHeading id="experience-h" title={t("experience")} />
          <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
            <div className="reveal">
              <h3 className="eyebrow mb-4">{t("companies")}</h3>
              <ul className="divide-y divide-line border-y border-line">
                {about.experience.companies.map((c) => (
                  <li key={c.name.en} className="grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-x-6">
                    <span className="text-lg">{c.name[locale]}</span>
                    {c.years && (
                      <span className="text-sm text-muted tabular-nums sm:text-end" dir="ltr">
                        {c.years}
                      </span>
                    )}
                    <span className="text-muted sm:col-span-2">{c.role[locale]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-12">
              <div className="reveal">
                <h3 className="eyebrow mb-4">{t("organizations")}</h3>
                <ul className="flex flex-wrap gap-2">
                  {about.experience.organizations.map((o) => (
                    <li key={o} className="chip" dir="ltr">
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="reveal">
                <h3 className="eyebrow mb-4">{t("events")}</h3>
                <ul className="divide-y divide-line border-y border-line">
                  {about.experience.events[locale].map((e) => (
                    <li key={e} className="py-4">
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      <StatsStrip locale={locale} />

      <section className="container-x section grid gap-16 lg:grid-cols-2">
        <div>
          <h2 className="h-section mb-8">{t("skills")}</h2>
          <ul className="flex flex-wrap gap-2">
            {about.skills[locale].map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="h-section mb-8">{t("tools")}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {about.tools.map((tool) => (
              <li key={tool.name} className="flex items-center justify-between py-4">
                <span>{tool.name}</span>
                <span className="text-sm text-muted">{tool.level[locale]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x pb-20" aria-labelledby="gear-h">
        <SectionHeading id="gear-h" title={t("gear")} action={{ href: lp(locale, "/gear"), label: t("gearLink") }} />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {gear.map((g) => (
            <li key={g.name} className="card p-4 text-sm">
              <span className="block text-muted">{g.type[locale]}</span>
              <span className="mt-1 block">{g.name}</span>
            </li>
          ))}
        </ul>
      </section>

      {bts.length > 0 && (
        <section className="container-x pb-20">
          <SectionHeading title={t("bts")} />
          <ul className="grid gap-6 md:grid-cols-2">
            {bts.map((post) => (
              <li key={post.slug} className="reveal">
                <Link href={lp(locale, `/journal/${post.slug}`)} className="group block">
                  <span className="zoom-media relative block aspect-video overflow-hidden rounded-(--radius-card)">
                    <Picture src={post.cover} alt={post.coverAlt} sizes="(min-width: 768px) 50vw, 100vw" fill />
                  </span>
                  <span className="mt-4 flex items-center justify-between gap-4">
                    <span className="text-lg group-hover:text-accent">{post.title}</span>
                    <Icon name="arrow" size={18} className="shrink-0 text-muted rtl:-scale-x-100" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <FinalCta locale={locale} />
    </>
  );
}
