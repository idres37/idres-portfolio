"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { whatsappUrl, type Locale, type WhatsAppContext } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { Icon } from "@/components/Icon";
import { setWhatsAppContext, useWhatsAppContext } from "./whatsapp-store";

/** Drop into any page to make the floating button's message context-aware. */
export function WhatsAppContextSetter({ ctx }: { ctx: WhatsAppContext }) {
  const key = JSON.stringify(ctx);
  useEffect(() => {
    setWhatsAppContext(JSON.parse(key));
    return () => setWhatsAppContext({ type: "general" });
  }, [key]);
  return null;
}

export function WhatsAppFloat() {
  const locale = useLocale() as Locale;
  const t = useTranslations("cta");
  const ctx = useWhatsAppContext();
  return (
    <a
      data-wa-float
      href={whatsappUrl(locale, ctx)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("WhatsApp Click", { source: "float", context: ctx.type })}
      className="fixed bottom-5 end-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-accent ps-4 pe-5 text-on-accent shadow-[0_12px_30px_-12px_rgb(20_20_22/0.5)] transition-transform duration-200 hover:scale-[1.03] active:scale-95 no-print float-in"
      aria-label={t("whatsapp")}
    >
      <Icon name="whatsapp" size={24} />
      <span className="hidden text-sm font-semibold sm:inline">{t("whatsapp")}</span>
    </a>
  );
}

/** Inline WhatsApp button with an explicit context (hero, package cards, etc.). */
export function WhatsAppButton({
  ctx = { type: "general" },
  label,
  variant = "primary",
  source,
  className = "",
}: {
  ctx?: WhatsAppContext;
  label?: string;
  variant?: "primary" | "ghost";
  source: string;
  className?: string;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("cta");
  return (
    <a
      href={whatsappUrl(locale, ctx)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("WhatsApp Click", { source, context: ctx.type })}
      className={`${variant === "primary" ? "btn-primary" : "btn-ghost"} ${className}`}
    >
      <Icon name="whatsapp" size={18} />
      {label ?? t("whatsapp")}
    </a>
  );
}
