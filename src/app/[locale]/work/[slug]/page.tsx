import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/i18n/routing";
import { getProject, getProjectSlugs } from "@/lib/content";
import { lp } from "@/lib/paths";
import { absolute, breadcrumbLd, pageMeta } from "@/lib/seo";
import { site } from "@/config/site";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Markdown } from "@/components/Markdown";
import { Picture, imageUrl } from "@/components/Picture";
import { PlaceholderNote } from "@/components/Section";
import { BeforeAfter } from "@/components/client/BeforeAfter";
import { Counter } from "@/components/client/Counter";
import { VideoLightbox } from "@/components/client/VideoLightbox";
import { SplitWords } from "@/components/SplitWords";
import { WhatsAppButton, WhatsAppContextSetter } from "@/components/client/WhatsApp";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => getProjectSlugs().map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = getProject(locale, slug);
  if (!data) return {};
  const { project } = data;
  return pageMeta({
    locale,
    path: `/work/${slug}`,
    title: project.title,
    description: project.summary,
    type: "article",
    image: `/og/${slug}.jpg`,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const data = getProject(locale, slug);
  if (!data) notFound();
  const { project: p, prev, next } = data;
  const t = await getTranslations("project");
  const tw = await getTranslations("work");
  const tn = await getTranslations("nav");

  const facts = [
    { k: t("client"), v: p.client },
    { k: t("year"), v: String(p.year) },
    { k: t("role"), v: p.role },
    { k: t("tools"), v: p.tools.join(" · ") },
  ];

  const creativeWork = {
    "@context": "https://schema.org",
    "@type": p.video ? "VideoObject" : "CreativeWork",
    name: p.title,
    description: p.summary,
    inLanguage: locale,
    dateCreated: String(p.year),
    creator: { "@id": absolute("/#person") },
    image: absolute(imageUrl(p.cover)),
    url: absolute(lp(locale, `/work/${p.slug}`)),
    genre: tw(p.category),
    ...(p.video
      ? {
          thumbnailUrl: absolute(imageUrl(p.cover)),
          uploadDate: `${p.year}-01-01`,
          ...(p.video.provider === "youtube" ? { embedUrl: `https://www.youtube-nocookie.com/embed/${p.video.id}` } : {}),
        }
      : {}),
  };

  return (
    <article>
      <WhatsAppContextSetter ctx={{ type: "project", title: p.title }} />
      <JsonLd
        data={[
          creativeWork,
          breadcrumbLd([
            { name: site.name[locale], path: lp(locale) },
            { name: tn("work"), path: lp(locale, "/work") },
            { name: p.title, path: lp(locale, `/work/${p.slug}`) },
          ]),
        ]}
      />

      <header className="container-x pt-12 sm:pt-20">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
          <Link href={lp(locale, "/work")} className="inline-flex items-center gap-2 hover:text-fg">
            <Icon name="arrow" size={14} className="-scale-x-100 rtl:scale-x-100" /> {tn("work")}
          </Link>
          <span className="mx-2">/</span>
          <span>{tw(p.category)}</span>
        </nav>
        <PlaceholderNote show={p.placeholder} text={t("placeholder")} />
        <h1 className="h-display reveal max-w-5xl">
          <SplitWords text={p.title} />
        </h1>
        <p className="reveal mt-5 max-w-2xl text-lg text-muted">{p.summary}</p>
      </header>

      <div className="container-x mt-10 sm:mt-14">
        {p.video ? (
          <VideoLightbox video={p.video} title={p.title} className="w-full" triggerLabel={t("watch")}>
            <span className="zoom-media relative block aspect-video overflow-hidden rounded-(--radius-card)">
              <Picture src={p.cover} alt={p.coverAlt} sizes="100vw" fill priority />
            </span>
          </VideoLightbox>
        ) : (
          <div className="relative aspect-[3/2] overflow-hidden rounded-(--radius-card) sm:aspect-video">
            <Picture src={p.cover} alt={p.coverAlt} sizes="100vw" fill priority />
          </div>
        )}
      </div>

      <div className="container-x mt-12 grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <dl className="grid h-fit grid-cols-2 gap-6 border-t border-line pt-6 lg:sticky lg:top-28 lg:grid-cols-1">
          {facts.map((f) => (
            <div key={f.k}>
              <dt className="eyebrow mb-1">{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-14">
          {[
            { h: t("brief"), body: p.brief },
            { h: t("process"), body: p.process },
            { h: t("result"), body: p.result },
          ].map((s) => (
            <section key={s.h} className="reveal">
              <h2 className="mb-4 text-xl sm:text-2xl">{s.h}</h2>
              <Markdown source={s.body} className="prose-site text-base sm:text-lg" />
            </section>
          ))}

          {p.whatIDid.length > 0 && (
            <section className="reveal">
              <h2 className="mb-4 text-xl sm:text-2xl">{t("whatIDid")}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.whatIDid.map((w) => (
                  <li key={w} className="flex items-start gap-3 text-muted">
                    <Icon name="check" size={18} className="mt-1 shrink-0 text-accent" />
                    {w}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {p.metrics.length > 0 && (
        <section aria-label={t("results")} className="mt-20 border-y border-line">
          <dl className="container-x grid grid-cols-2 gap-8 py-14 sm:grid-cols-3">
            {p.metrics.map((m) => (
              <div key={m.label} className="reveal flex flex-col-reverse gap-2">
                <dt className="text-sm text-muted">{m.label}</dt>
                <dd className="text-4xl text-accent sm:text-5xl">
                  <Counter value={m.value} prefix={m.prefix} suffix={m.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {p.beforeAfter.length > 0 && (
        <section className="container-x section pb-0">
          <h2 className="h-section mb-8">{t("beforeAfter")}</h2>
          <div className="grid gap-10">
            {p.beforeAfter.map((ba) => (
              <BeforeAfter
                key={ba.after}
                label={ba.label}
                before={<Picture src={ba.before} alt={`${t("before")} — ${ba.label}`} sizes="100vw" />}
                after={<Picture src={ba.after} alt={`${t("after")} — ${ba.label}`} sizes="100vw" />}
              />
            ))}
          </div>
        </section>
      )}

      {p.gallery.length > 0 && (
        <section className="container-x section">
          <h2 className="sr-only">{t("gallery")}</h2>
          <ul className="columns-1 gap-6 sm:columns-2">
            {p.gallery.map((g) => (
              <li key={g.src} className="reveal mb-6 break-inside-avoid">
                <figure>
                  <div className="overflow-hidden rounded-(--radius-card)">
                    <Picture src={g.src} alt={g.alt} sizes="(min-width: 640px) 50vw, 100vw" />
                  </div>
                  {g.caption && <figcaption className="mt-2 text-sm text-muted">{g.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-x pb-10 text-center">
        <h2 className="h-section">{t("similar")}</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <WhatsAppButton source="project" ctx={{ type: "project", title: p.title }} />
          <Link href={`${lp(locale, "/contact")}?project=${encodeURIComponent(p.title)}`} className="btn-ghost">
            {t("similar")}
          </Link>
        </div>
      </section>

      <nav aria-label={`${t("prev")} / ${t("next")}`} className="mt-16 border-t border-line">
        <div className="container-x grid grid-cols-2 gap-4 py-10">
          <Link href={lp(locale, `/work/${prev.slug}`)} className="group">
            <span className="eyebrow">{t("prev")}</span>
            <span className="mt-2 block text-base transition-colors group-hover:text-accent sm:text-xl">{prev.title}</span>
          </Link>
          <Link href={lp(locale, `/work/${next.slug}`)} className="group text-end">
            <span className="eyebrow">{t("next")}</span>
            <span className="mt-2 block text-base transition-colors group-hover:text-accent sm:text-xl">{next.title}</span>
          </Link>
        </div>
      </nav>
    </article>
  );
}
