import { getTranslations } from "next-intl/server";
import { site } from "@/config/site";
import type { Locale } from "@/i18n/routing";

export async function AvailabilityBadge({ locale, withBooking = false }: { locale: Locale; withBooking?: boolean }) {
  const t = await getTranslations({ locale, namespace: "availability" });
  const a = site.availability;
  const color = a.status === "available" ? "bg-success" : a.status === "limited" ? "bg-accent" : "bg-danger";
  return (
    <span className="inline-flex flex-col gap-0.5">
      <span className="inline-flex items-center gap-2 text-xs text-muted sm:text-sm" data-testid="availability">
        <span className={`pulse-dot inline-block h-2 w-2 rounded-full ${color}`} aria-hidden="true" />
        {t(a.status, { date: a.from[locale] })}
      </span>
      {withBooking && <span className="text-xs text-muted/80">{t("bookingFor", { period: a.bookingFor[locale] })}</span>}
    </span>
  );
}
