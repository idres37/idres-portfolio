import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { lp } from "@/lib/paths";

/** Served by the service worker when a page isn't cached and there is no network. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OfflinePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("offline");
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-start justify-center py-24">
      <h1 className="text-3xl sm:text-5xl">{t("title")}</h1>
      <p className="mt-4 max-w-md text-muted">{t("body")}</p>
      <p className="mt-6 text-sm text-muted" dir="ltr">
        WhatsApp: {site.contact.phoneDisplay}
      </p>
      <Link href={lp(locale)} className="btn-ghost mt-8">
        {site.name[locale]}
      </Link>
    </section>
  );
}
