"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/Icon";

/**
 * Booking calendar (Cal.com) — the iframe loads only when the visitor asks for it,
 * so the contact page stays fast. Set NEXT_PUBLIC_CAL_LINK="username/30min".
 */
export function CalEmbed({ calLink }: { calLink: string }) {
  const t = useTranslations("contact");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const src = `https://cal.com/${calLink}?embed=true&theme=dark&locale=${locale}`;

  return (
    <div className="card p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-xl">
        <Icon name="calendar" className="text-accent" /> {t("book")}
      </h2>
      <p className="mt-2 text-sm text-muted">{t("bookIntro")}</p>
      {open ? (
        <iframe src={src} title={t("book")} className="mt-6 h-[700px] w-full rounded-xl border-0 bg-surface-2" loading="lazy" />
      ) : (
        <button type="button" className="btn-ghost mt-6" onClick={() => setOpen(true)}>
          {t("openCalendar")}
        </button>
      )}
    </div>
  );
}
