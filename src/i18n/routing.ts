import { defineRouting } from "next-intl/routing";

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Static export: every URL carries its locale (/ar/…, /en/…).
  localePrefix: "always",
});

export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}
