import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getServicesContent } from "@/lib/content";
import { lp } from "@/lib/paths";
import { faqLd, pageMeta, serviceLd } from "@/lib/seo";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { SectionHeading } from "@/components/Section";
import { PackageFinder } from "@/components/client/PackageFinder";
import { QuoteBuilder } from "@/components/client/QuoteBuilder";
import { WhatsAppButton } from "@/components/client/WhatsApp";
import { FinalCta } from "@/components/sections";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services" });
  return pageMeta({ locale, path: "/services", title: t("title"), description: t("intro") });
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("services");
  const tq = await getTranslations("quote");
  const tc = await getTranslations("cta");
  const { services, packages, process, faq } = getServicesContent();

  return (
    <>
      <JsonLd
        data={[
          ...serviceLd(locale, services.map((s) => ({ name: s.title[locale], description: s.description[locale] }))),
          faqLd(faq.map((f) => ({ q: f.q[locale], a: f.a[locale] }))),
        ]}
      />
      <section className="container-x pt-14 sm:pt-20">
        <SectionHeading as="h1" title={t("title")} intro={t("intro")} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {services.map((s) => (
            <li key={s.id} id={s.id} className="reveal card lift-card scroll-mt-28 p-6">
              <Icon name={s.icon} size={26} className="text-accent" />
              <h2 className="mt-4 text-lg">{s.title[locale]}</h2>
              <p className="mt-2 text-sm text-muted">{s.description[locale]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x section" aria-labelledby="packages-h">
        <SectionHeading id="packages-h" title={t("packages")} />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => (
            <li
              key={p.id}
              className={`reveal card lift-card relative flex flex-col p-7 ${p.highlight ? "border-accent/60" : ""}`}
              data-testid={`package-${p.id}`}
            >
              {p.highlight && (
                <span className="absolute -top-3 start-6 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                  {t("popular")}
                </span>
              )}
              <h3 className="text-xl">{p.name[locale]}</h3>
              <p className="mt-1 text-accent">{p.price[locale]}</p>
              <p className="mt-3 text-sm text-muted">{p.description[locale]}</p>
              <p className="eyebrow mt-6 mb-3">{t("includes")}</p>
              <ul className="flex-1 space-y-2 text-sm">
                {p.includes[locale].map((inc) => (
                  <li key={inc} className="flex gap-2">
                    <Icon name="check" size={16} className="mt-1 shrink-0 text-accent" />
                    {inc}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-col gap-2">
                <Link
                  href={`${lp(locale, "/contact")}?type=${p.service}&package=${encodeURIComponent(p.name[locale])}&details=${encodeURIComponent(`${p.name[locale]} — `)}`}
                  className="btn-primary"
                >
                  {tc("requestQuote")}
                </Link>
                <WhatsAppButton source="package" variant="ghost" ctx={{ type: "package", title: p.name[locale] }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="quote" className="container-x scroll-mt-24 pb-20">
        <SectionHeading title={tq("title")} intro={tq("intro")} />
        <QuoteBuilder />
      </section>

      <section className="container-x pb-20">
        <PackageFinder packages={packages} />
      </section>

      <section className="border-t border-line">
        <div className="container-x section">
          <SectionHeading title={t("process")} />
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((s, i) => (
              <li key={i} className="reveal border-t border-line pt-6" style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
                <span className="text-sm text-accent tabular-nums">0{i + 1}</span>
                <h3 className="mt-2 text-xl">{s.title[locale]}</h3>
                <p className="mt-2 text-sm text-muted">{s.body[locale]}</p>
                <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted">
                  <Icon name="calendar" size={14} /> {s.duration[locale]}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x pb-20" aria-labelledby="faq-h">
        <SectionHeading id="faq-h" title={t("faq")} />
        <div className="divide-y divide-line border-y border-line">
          {faq.map((f, i) => (
            <details key={i} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base sm:text-lg [&::-webkit-details-marker]:hidden">
                {f.q[locale]}
                <span className="text-accent transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-3xl text-muted">{f.a[locale]}</p>
            </details>
          ))}
        </div>
      </section>

      <FinalCta locale={locale} />
    </>
  );
}
