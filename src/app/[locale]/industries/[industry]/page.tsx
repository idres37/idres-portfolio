import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { getIndustries, getProjectsByIndustry } from "@/lib/content";
import { lp } from "@/lib/paths";
import { absolute, breadcrumbLd, pageMeta } from "@/lib/seo";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Picture } from "@/components/Picture";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/Section";
import { WhatsAppButton, WhatsAppContextSetter } from "@/components/client/WhatsApp";
import { IndustriesList, Testimonials } from "@/components/sections";
import { SplitWords } from "@/components/SplitWords";
import Link from "next/link";

type Props = { params: Promise<{ locale: Locale; industry: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => getIndustries().map((i) => ({ locale, industry: i.id })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, industry } = await params;
  const it = getIndustries().find((i) => i.id === industry);
  if (!it) return {};
  return {
    ...pageMeta({ locale, path: `/industries/${industry}`, title: it.seoTitle[locale], description: it.seoDescription[locale] }),
    title: { absolute: it.seoTitle[locale] },
    keywords: it.keywords[locale],
  };
}

export default async function IndustryPage({ params }: Props) {
  const { locale, industry } = await params;
  setRequestLocale(locale);
  const it = getIndustries().find((i) => i.id === industry);
  if (!it) notFound();
  const t = await getTranslations("industry");
  const tw = await getTranslations("work");
  const tc = await getTranslations("cta");
  const samples = getProjectsByIndustry(locale, it.id);

  return (
    <>
      <WhatsAppContextSetter ctx={{ type: "industry", title: it.title[locale] }} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: it.seoTitle[locale],
            description: it.seoDescription[locale],
            serviceType: it.title[locale],
            provider: { "@id": absolute("/#business") },
            areaServed: [{ "@type": "City", name: "Benghazi" }, { "@type": "City", name: "Al-Bayda" }, { "@type": "Country", name: "Libya" }],
            url: absolute(lp(locale, `/industries/${it.id}`)),
          },
          breadcrumbLd([
            { name: site.name[locale], path: lp(locale) },
            { name: it.title[locale], path: lp(locale, `/industries/${it.id}`) },
          ]),
        ]}
      />
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Picture src={it.cover} alt="" sizes="100vw" fill priority />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" />
        </div>
        <div className="container-x pt-28 pb-16 sm:pt-40 sm:pb-24">
          <p className="eyebrow reveal">{it.title[locale]}</p>
          <h1 className="h-display reveal mt-4 max-w-4xl">
            <SplitWords text={it.headline[locale]} />
          </h1>
          <p className="reveal mt-6 max-w-2xl text-lg text-muted">{it.pitch[locale]}</p>
          <div className="reveal mt-8 flex flex-wrap gap-3">
            <WhatsAppButton source={`industry-${it.id}`} ctx={{ type: "industry", title: it.title[locale] }} />
            <Link href={lp(locale, "/services")} className="btn-ghost bg-bg/30 backdrop-blur">
              {tc("requestQuote")}
            </Link>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {it.points[locale].map((pt) => (
            <li key={pt} className="reveal card flex items-start gap-3 p-5">
              <Icon name="check" className="mt-0.5 shrink-0 text-accent" />
              {pt}
            </li>
          ))}
        </ul>
      </section>

      {samples.length > 0 && (
        <section className="container-x pb-20">
          <SectionHeading title={t("samples")} />
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {samples.map((p) => (
              <li key={p.slug} className="reveal">
                <ProjectCard project={p} locale={locale} categoryLabel={tw(p.category)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Testimonials locale={locale} />

      <section className="border-y border-line">
        <div className="container-x section text-center">
          <h2 className="h-section mx-auto max-w-2xl">{t("cta")}</h2>
          <div className="mt-8 flex justify-center">
            <WhatsAppButton source={`industry-${it.id}-final`} ctx={{ type: "industry", title: it.title[locale] }} />
          </div>
        </div>
      </section>

      <IndustriesList locale={locale} exclude={it.id} />
    </>
  );
}
