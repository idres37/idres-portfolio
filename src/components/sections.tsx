import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { site } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { getAbout, getIndustries, getServicesContent, getSocial, getTestimonialsContent } from "@/lib/content";
import { lp } from "@/lib/paths";
import type { Project } from "@/lib/schemas";
import { Icon } from "./Icon";
import { Picture } from "./Picture";
import { ProjectCard } from "./ProjectCard";
import { SectionHeading } from "./Section";
import { Counter } from "./client/Counter";
import { VideoLightbox } from "./client/VideoLightbox";
import { SplitWords } from "./SplitWords";
import { HeroViewfinder } from "./client/HeroViewfinder";
import { WhatsAppButton } from "./client/WhatsApp";

/* ───────── Hero ───────── */
export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tc = await getTranslations({ locale, namespace: "cta" });
  const ts = await getTranslations({ locale, namespace: "stats" });
  const about = getAbout();
  const stats = [
    { v: site.stats.projects, suffix: "+", label: ts("projects") },
    { v: site.stats.years, suffix: "", label: t("yearsShort") },
    { v: site.stats.clients, suffix: "+", label: ts("clients") },
  ];
  return (
    <section className="container-x pt-2 sm:pt-4">
      <div className="relative grid overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#ececee] to-[#dcdce0] lg:min-h-[min(78svh,720px)] lg:grid-cols-[1.1fr_1fr]">
        {/* Copy */}
        <div className="relative z-10 flex flex-col justify-center px-6 pb-4 pt-12 sm:px-12 sm:pt-16 lg:py-16 lg:ps-16">
          <p className="eyebrow intro" style={{ ["--d" as string]: "60ms" }}>{t("eyebrow")}</p>
          <h1 className="h-display words-intro mt-5 lg:text-[clamp(3rem,4.6vw,4.5rem)]">
            <span className="block">
              <SplitWords text={t("headline1")} start={150} />
            </span>
            <span className="block text-soft">
              <SplitWords text={t("headline2")} start={330} />
            </span>
          </h1>
          <p className="intro mt-6 max-w-md text-base text-muted sm:text-lg" style={{ ["--d" as string]: "380ms" }}>
            {t("sub")}
          </p>
          <div className="intro mt-8 flex flex-wrap gap-3" style={{ ["--d" as string]: "480ms" }}>
            <Link href={lp(locale, "/work")} className="btn-primary" data-magnetic>
              {tc("viewWork")} <Icon name="arrow" size={16} className="nudge rtl:-scale-x-100" />
            </Link>
            <WhatsAppButton source="hero" variant="ghost" />
            {site.showreel.youtubeId && (
              <VideoLightbox
                video={{ provider: "youtube", id: site.showreel.youtubeId, vertical: false, chapters: [] }}
                title={t("playReel")}
                playIcon={false}
              >
                <span className="btn-ghost">
                  <Icon name="play" size={14} /> {t("playReel")}
                </span>
              </VideoLightbox>
            )}
          </div>
          <dl className="intro mt-10 flex gap-8 sm:gap-12" style={{ ["--d" as string]: "580ms" }}>
            {stats.map((it) => (
              <div key={it.label} className="flex flex-col-reverse gap-1">
                <dt className="text-xs text-muted sm:text-sm">{it.label}</dt>
                <dd className="font-display text-3xl text-fg sm:text-4xl">
                  <Counter value={it.v} suffix={it.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Portrait — multiply blends the photo's white backdrop into the card */}
        <div className="relative min-h-[440px] overflow-hidden sm:min-h-[560px] lg:min-h-0">
          <div className="hero-portrait absolute inset-0 mix-blend-multiply lg:[mask-image:linear-gradient(to_right,transparent,black_22%)] lg:rtl:[mask-image:linear-gradient(to_left,transparent,black_22%)]">
            <Picture
              src={about.portrait}
              alt={about.portraitAlt[locale]}
              sizes="(min-width: 1024px) 45vw, 100vw"
              fill
              priority
              imgClassName="object-[50%_18%] grayscale"
            />
          </div>
          <HeroViewfinder />
          <Link
            href={lp(locale, "/contact")}
            className="glass intro group absolute inset-x-4 bottom-4 flex items-center gap-4 p-4 transition-colors hover:bg-fg/70 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:w-80 sm:p-5"
            style={{ ["--d" as string]: "760ms" }}
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-xs text-white/70">
                <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-[#4ade80]" aria-hidden="true" />
                {t("availableTitle")}
              </span>
              <span className="mt-1.5 block text-sm leading-relaxed text-white/90">{t("availableBody")}</span>
            </span>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-fg transition-transform group-hover:-translate-y-0.5">
              <Icon name="arrow" size={18} className="-rotate-45 rtl:rotate-[225deg]" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────── Featured work ───────── */
export async function FeaturedWork({ locale, projects }: { locale: Locale; projects: Project[] }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tc = await getTranslations({ locale, namespace: "cta" });
  const tw = await getTranslations({ locale, namespace: "work" });
  const [first, ...rest] = projects;
  return (
    <section className="container-x section">
      <SectionHeading title={t("featured")} action={{ href: lp(locale, "/work"), label: tc("seeAll") }} />
      <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
        {first && (
          <div className="reveal md:col-span-2">
            <ProjectCard project={first} locale={locale} categoryLabel={tw(first.category)} aspect="aspect-[4/3] md:aspect-[21/9]" sizes="100vw" />
          </div>
        )}
        {rest.map((p, i) => (
          <div key={p.slug} className="reveal" style={{ ["--reveal-delay" as string]: `${(i % 2) * 90}ms` }}>
            <ProjectCard project={p} locale={locale} categoryLabel={tw(p.category)} sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────── Client logos ───────── */
export async function ClientsStrip({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const { clients } = getTestimonialsContent();
  const row = [...clients, ...clients];
  return (
    <section aria-labelledby="clients-h" className="border-b border-line py-10">
      <h2 id="clients-h" className="container-x eyebrow mb-6">
        {t("clients")}
      </h2>
      <div className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <ul className="marquee-track flex w-max items-center gap-14 px-7">
          {row.map((c, i) => (
            <li key={i} aria-hidden={i >= clients.length ? true : undefined} className="shrink-0 opacity-60 transition-opacity hover:opacity-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.logo} alt={i >= clients.length ? "" : c.name} width={160} height={48} loading="lazy" className="h-10 w-auto" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Services summary ───────── */
export async function ServicesSummary({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const { services } = getServicesContent();
  return (
    <section className="container-x section">
      <SectionHeading title={t("services")} action={{ href: lp(locale, "/services"), label: tn("services") }} />
      <ul className="divide-y divide-line border-y border-line">
        {services.map((s, i) => (
          <li key={s.id} className="reveal" style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
            <Link href={`${lp(locale, "/services")}#${s.id}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 py-6 sm:gap-8">
              <span className="text-accent">
                <Icon name={s.icon} size={26} />
              </span>
              <span>
                <span className="block text-lg sm:text-2xl">{s.title[locale]}</span>
                <span className="mt-1 block text-sm text-muted">{s.description[locale]}</span>
              </span>
              <Icon name="arrow" className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-fg rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Results strip ───────── */
export async function StatsStrip({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "stats" });
  const th = await getTranslations({ locale, namespace: "home" });
  const items = [
    { v: site.stats.projects, suffix: "+", label: t("projects") },
    { v: site.stats.clients, suffix: "+", label: t("clients") },
    { v: site.stats.views, suffix: "+", label: t("views") },
    { v: site.stats.years, suffix: "", label: t("years") },
  ];
  return (
    <section aria-label={th("results")} className="border-y border-line">
      <dl className="container-x grid grid-cols-2 gap-y-10 py-14 sm:py-20 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.label} className="reveal flex flex-col-reverse gap-2 border-line px-2 sm:px-6 lg:border-s lg:first:border-s-0">
            <dt className="text-sm text-muted">{it.label}</dt>
            <dd className="text-4xl text-fg sm:text-5xl">
              <Counter value={it.v} suffix={it.suffix} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ───────── Vertical reels ───────── */
export async function ReelsRow({ locale, limit = 6, heading = true }: { locale: Locale; limit?: number; heading?: boolean }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tc = await getTranslations({ locale, namespace: "cta" });
  const tv = await getTranslations({ locale, namespace: "video" });
  const { reels } = getSocial();
  return (
    <section className={heading ? "container-x section" : ""}>
      {heading && (
        <SectionHeading title={t("reelsTitle")} intro={t("reelsBody")} action={{ href: lp(locale, "/reels"), label: tc("seeAll") }} />
      )}
      <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
        {reels.slice(0, limit).map((r, i) => (
          <li key={i} className="reveal w-[62vw] shrink-0 snap-start sm:w-auto" style={{ ["--reveal-delay" as string]: `${i * 50}ms` }}>
            <VideoLightbox video={r.video} title={r.title[locale]} className="w-full">
              <span className="zoom-media relative block aspect-[9/16] overflow-hidden rounded-[1.4rem] border-4 border-surface-2 bg-surface">
                <Picture src={r.poster} alt={r.title[locale]} sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 62vw" fill />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-sm text-white">
                  <span className="block">{r.title[locale]}</span>
                  {r.views && (
                    <span className="text-xs text-white/75">
                      {tv("views", { count: new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en", { notation: "compact" }).format(r.views) })}
                    </span>
                  )}
                </span>
              </span>
            </VideoLightbox>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Testimonials ───────── */
export async function Testimonials({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tt = await getTranslations({ locale, namespace: "testimonials" });
  const { testimonials } = getTestimonialsContent();
  return (
    <section className="container-x section">
      <SectionHeading title={t("testimonials")} />
      <ul className="grid gap-6 md:grid-cols-3">
        {testimonials.map((q, i) => (
          <li key={q.name} className="reveal card flex flex-col p-7" style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
            <blockquote className="flex-1 text-base leading-relaxed sm:text-lg">“{q.quote[locale]}”</blockquote>
            <div className="mt-6 flex items-center gap-3">
              {q.avatar && (
                <span className="relative h-11 w-11 overflow-hidden rounded-full">
                  <Picture src={q.avatar} alt="" sizes="44px" fill />
                </span>
              )}
              <span>
                <span className="block text-sm font-semibold">{q.name}</span>
                <span className="block text-xs text-muted">{q.role[locale]}</span>
              </span>
            </div>
            {q.video && (
              <div className="mt-5">
                <VideoLightbox video={q.video} title={`${q.name} — ${q.role[locale]}`} triggerLabel={tt("watch")} playIcon={false}>
                  <span className="link-accent inline-flex items-center gap-2 text-sm">
                    <Icon name="play" size={14} /> {tt("watch")}
                  </span>
                </VideoLightbox>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Industries ───────── */
export async function IndustriesList({ locale, exclude }: { locale: Locale; exclude?: string }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const items = getIndustries().filter((i) => i.id !== exclude);
  return (
    <section className="container-x section">
      <SectionHeading title={t("industries")} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((it) => (
          <li key={it.id} className="reveal">
            <Link href={lp(locale, `/industries/${it.id}`)} className="group block">
              <span className="zoom-media relative block aspect-[4/5] overflow-hidden rounded-(--radius-card)">
                <Picture src={it.cover} alt="" sizes="(min-width: 1024px) 20vw, 50vw" fill />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 text-base text-white">{it.title[locale]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Instagram (static curated grid, zero third-party JS) ───────── */
export async function InstagramGrid({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const { instagram } = getSocial();
  return (
    <section className="container-x section">
      <SectionHeading title={t("instagram")} action={{ href: site.social.instagram, label: site.social.instagramHandle }} />
      <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-3">
        {instagram.map((p, i) => (
          <li key={i} className="reveal">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="zoom-media relative block aspect-square overflow-hidden rounded-lg">
              <Picture src={p.image} alt={p.alt[locale]} sizes="(min-width: 640px) 16vw, 33vw" fill />
              {p.kind === "reel" && (
                <span className="absolute end-2 top-2 text-white drop-shadow">
                  <Icon name="play" size={16} />
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Final CTA ───────── */
export async function FinalCta({ locale, ctx }: { locale: Locale; ctx?: Parameters<typeof WhatsAppButton>[0]["ctx"] }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tc = await getTranslations({ locale, namespace: "cta" });
  return (
    <section className="border-t border-line">
      <div className="container-x section text-center">
        <h2 className="h-section reveal mx-auto max-w-2xl">
          <SplitWords text={t("finalTitle")} />
        </h2>
        <p className="reveal mx-auto mt-4 max-w-md text-muted">{t("finalBody")}</p>
        <div className="reveal mt-8 flex flex-wrap justify-center gap-3">
          <WhatsAppButton source="final-cta" ctx={ctx} />
          <Link href={lp(locale, "/contact")} className="btn-ghost" data-magnetic>
            {tc("requestQuote")}
          </Link>
        </div>
      </div>
    </section>
  );
}
