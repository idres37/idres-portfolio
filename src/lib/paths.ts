import type { Locale } from "@/i18n/routing";

/** Build a locale-prefixed path with the trailing slash used by the static export. */
export function lp(locale: Locale, path = "/") {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

export const nav = [
  { key: "work", path: "/work" },
  { key: "reels", path: "/reels" },
  { key: "services", path: "/services" },
  { key: "about", path: "/about" },
  { key: "hire", path: "/hire" },
  { key: "contact", path: "/contact" },
] as const;
