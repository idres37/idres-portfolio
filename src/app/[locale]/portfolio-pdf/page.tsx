import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { getAbout, getProjects } from "@/lib/content";
import { absolute } from "@/lib/seo";
import { lp } from "@/lib/paths";
import { imageUrl } from "@/components/Picture";
import { isRealUrl } from "@/lib/social";
import { PortfolioPdf, type PdfProject } from "@/components/client/PortfolioPdf";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pdf" });
  return { title: t("title"), robots: { index: false, follow: true } };
}

const fmt = (n: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en", { notation: n >= 10000 ? "compact" : "standard" }).format(n);

export default async function PortfolioPdfPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pdf");
  const tw = await getTranslations("work");
  const about = getAbout();

  const projects: PdfProject[] = getProjects(locale).map((p) => ({
    slug: p.slug,
    title: p.title,
    client: p.client,
    year: p.year,
    role: p.role,
    category: tw(p.category),
    summary: p.summary,
    cover: imageUrl(p.cover, 1600),
    coverAlt: p.coverAlt,
    url: absolute(lp(locale, `/work/${p.slug}`)),
    tools: p.tools,
    metrics: p.metrics.slice(0, 3).map((m) => ({ label: m.label, value: `${m.prefix ?? ""}${fmt(m.value, locale)}${m.suffix ?? ""}` })),
    gallery: p.gallery.map((g) => imageUrl(g.src, 960)),
  }));

  return (
    <section className="container-x pt-14 pb-24 sm:pt-20 print:p-0">
      <div className="no-print mb-10">
        <h1 className="h-section">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-muted">{t("intro")}</p>
      </div>
      <PortfolioPdf
        projects={projects}
        header={{
          name: site.name[locale],
          headline: about.hire.headline[locale],
          contact: [
            site.contact.phoneDisplay,
            site.contact.email,
            ...(isRealUrl(site.social.linkedin) ? [site.social.linkedin.replace(/^https?:\/\//, "")] : []),
            site.url.replace(/^https?:\/\//, ""),
          ],
          site: site.url,
        }}
      />
    </section>
  );
}
