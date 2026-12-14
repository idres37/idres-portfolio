import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { site } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { lp, nav } from "@/lib/paths";
import { Icon } from "./Icon";
import { SocialLinks } from "./SocialLinks";

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const year = new Date().getFullYear();
  return (
    <footer data-site-footer className="border-t border-line">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-lg font-semibold">{site.name[locale]}</p>
          <p className="mt-2 max-w-sm text-sm text-muted">{t("builtFor")}</p>
          <SocialLinks className="mt-6" label={tn("socials")} />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-2 text-sm">
          {nav.map((n) => (
            <Link key={n.key} href={lp(n.key === "hire" ? "en" : locale, n.path)} className="py-1 text-muted hover:text-fg">
              {tn(n.key)}
            </Link>
          ))}
          <Link href={lp(locale, "/journal")} className="py-1 text-muted hover:text-fg">
            {tn("journal")}
          </Link>
        </nav>
        <div className="flex flex-col gap-2 text-sm">
          <Link href={lp(locale, "/card")} className="py-1 text-muted hover:text-fg">
            {t("card")}
          </Link>
          <Link href={lp(locale, "/client")} className="inline-flex items-center gap-2 py-1 text-muted hover:text-fg">
            <Icon name="lock" size={14} /> {t("clientArea")}
          </Link>
          <Link href={lp(locale, "/privacy")} className="py-1 text-muted hover:text-fg">
            {t("privacy")}
          </Link>
          {/* Easter egg: the gear room */}
          <Link href={lp(locale, "/gear")} className="mt-2 inline-flex w-fit items-center gap-2 text-muted/50 hover:text-accent" aria-label="Gear">
            <Icon name="camera" size={16} />
          </Link>
        </div>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <span>
          © {year} {site.name[locale]}. {t("rights")}
        </span>
        <span>{site.location.primary[locale]} · {site.location.secondary[locale]}</span>
      </div>
    </footer>
  );
}
