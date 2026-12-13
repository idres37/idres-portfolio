import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { getJournal, getPost } from "@/lib/content";
import { lp } from "@/lib/paths";
import { absolute, pageMeta } from "@/lib/seo";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Markdown } from "@/components/Markdown";
import { Picture, imageUrl } from "@/components/Picture";
import { FinalCta } from "@/components/sections";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => getJournal(locale).map((p) => ({ locale, slug: p.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(locale, slug);
  if (!post) return {};
  return pageMeta({ locale, path: `/journal/${slug}`, title: post.title, description: post.excerpt, type: "article", image: imageUrl(post.cover) });
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = getPost(locale, slug);
  if (!post) notFound();
  const t = await getTranslations("journal");
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-LY-u-nu-latn" : "en-GB", { dateStyle: "long" });

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.date,
          inLanguage: locale,
          image: absolute(imageUrl(post.cover)),
          author: { "@id": absolute("/#person"), name: site.name[locale] },
          mainEntityOfPage: absolute(lp(locale, `/journal/${slug}`)),
        }}
      />
      <header className="container-x max-w-3xl pt-14 sm:pt-20">
        <Link href={lp(locale, "/journal")} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
          <Icon name="arrow" size={14} className="-scale-x-100 rtl:scale-x-100" /> {t("title")}
        </Link>
        <time dateTime={post.date} className="mt-8 block text-sm text-muted">
          {fmt.format(new Date(post.date))}
        </time>
        <h1 className="mt-3 text-3xl leading-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted">{post.excerpt}</p>
      </header>
      <div className="container-x mt-10 max-w-5xl">
        <div className="relative aspect-video overflow-hidden rounded-(--radius-card)">
          <Picture src={post.cover} alt={post.coverAlt} sizes="(min-width: 1024px) 1024px, 100vw" fill priority />
        </div>
      </div>
      <div className="container-x max-w-3xl py-14">
        <Markdown source={post.body} className="prose-site text-lg" />
      </div>
      <FinalCta locale={locale} />
    </article>
  );
}
