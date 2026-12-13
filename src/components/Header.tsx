import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { site } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { lp, nav } from "@/lib/paths";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { LanguageSwitcher } from "./client/LanguageSwitcher";
import { MobileMenu } from "./client/MobileMenu";
import { NavLink } from "./client/NavLink";

export async function Header({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const items = nav.map((n) => ({
    // Hire page is English-first: link there from both languages.
    href: n.key === "hire" ? lp("en", n.path) : lp(locale, n.path),
    label: t(n.key),
  }));

  return (
    <header data-site-header className="sticky top-0 z-30 bg-bg/85 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        {t("skip")}
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-20">
        <div className="flex min-w-0 flex-col">
          <Link href={lp(locale)} className="truncate text-base font-semibold sm:text-lg">
            {site.name[locale]}
          </Link>
          <span className="hidden sm:block">
            <AvailabilityBadge locale={locale} />
          </span>
        </div>

        <nav aria-label={t("menu")} className="hidden items-center gap-1 md:flex">
          {items.map((it) => (
            <NavLink key={it.href} href={it.href} label={it.label} />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Link href={lp(locale, "/contact")} className="btn-primary hidden min-h-10 px-5 py-2 lg:inline-flex">
            {t("startProject")}
          </Link>
          <MobileMenu items={items}>
            <AvailabilityBadge locale={locale} withBooking />
          </MobileMenu>
        </div>
      </div>
      <div className="container-x -mt-2 pb-2 sm:hidden">
        <AvailabilityBadge locale={locale} />
      </div>
    </header>
  );
}
