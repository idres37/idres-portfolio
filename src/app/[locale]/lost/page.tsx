import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { lp } from "@/lib/paths";

/**
 * Locale-aware 404. The host serves a copy of this (scripts/postbuild.mjs → out/404.html) with status 404 for unknown
 * /ar/* and /en/* URLs.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LostPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("notFound");
  const tc = await getTranslations("cta");
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="text-7xl text-accent sm:text-9xl">404</p>
      <h1 className="mt-6 text-3xl sm:text-5xl">{t("title")}</h1>
      <p className="mt-4 max-w-md text-muted">{t("body")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={lp(locale)} className="btn-primary">
          {t("home")}
        </Link>
        <Link href={lp(locale, "/work")} className="btn-ghost">
          {tc("viewWork")}
        </Link>
      </div>
    </section>
  );
}
