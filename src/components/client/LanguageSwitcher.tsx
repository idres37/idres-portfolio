"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";
import { Icon } from "@/components/Icon";

/** Swaps /ar/… ⇄ /en/… keeping the current page, query and hash. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const pathname = usePathname() || `/${locale}/`;
  const target = locale === "ar" ? "en" : "ar";
  const href = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${target}`);

  return (
    <a
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={t("switchLabel")}
      data-testid="lang-switch"
      onClick={(e) => {
        // keep ?query and #hash
        e.preventDefault();
        track("Language Switch", { to: target });
        try {
          localStorage.setItem("preferred-locale", target);
        } catch {}
        window.location.href = href + window.location.search + window.location.hash;
      }}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-3 text-sm text-fg transition-colors hover:border-fg/40 ${className}`}
    >
      <Icon name="globe" size={16} />
      {t("switchTo")}
    </a>
  );
}
