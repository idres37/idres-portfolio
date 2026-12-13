import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getJournal } from "@/lib/content";
import { lp } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { SectionHeading } from "@/components/Section";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "journal" });
  return pageMeta({ locale, path: "/journal", title: t("title"), description: t("intro") });
}

export default async function JournalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("journal");
  const posts = getJournal(locale);
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-LY-u-nu-latn" : "en-GB", { dateStyle: "long" });

  return (
    <section className="container-x pt-14 pb-24 sm:pt-20">
      <SectionHeading as="h1" title={t("title")} intro={t("intro")} />
      <ul className="grid gap-x-6 gap-y-14 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug} className="reveal">
            <Link href={lp(locale, `/journal/${p.slug}`)} className="group block">
              <span className="zoom-media relative block aspect-video overflow-hidden rounded-(--radius-card)">
                <Picture src={p.cover} alt={p.coverAlt} sizes="(min-width: 768px) 50vw, 100vw" fill />
                {p.bts && <span className="absolute start-3 top-3 rounded-full bg-bg/70 px-3 py-1 text-xs backdrop-blur">{t("bts")}</span>}
              </span>
              <time dateTime={p.date} className="mt-4 block text-sm text-muted">
                {fmt.format(new Date(p.date))}
              </time>
              <h2 className="mt-1 text-xl transition-colors group-hover:text-accent">{p.title}</h2>
              <p className="mt-2 text-muted">{p.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
