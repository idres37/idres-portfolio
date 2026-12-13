import type { MetadataRoute } from "next";
import { locales } from "@/i18n/routing";
import { getIndustries, getJournal, getProjects } from "@/lib/content";
import { lp } from "@/lib/paths";
import { absolute } from "@/lib/seo";

export const dynamic = "force-static";

/** Every public page in both languages, with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths: { path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/work", priority: 0.9, freq: "weekly" },
    { path: "/reels", priority: 0.8, freq: "weekly" },
    { path: "/services", priority: 0.9, freq: "monthly" },
    { path: "/about", priority: 0.7, freq: "monthly" },
    { path: "/contact", priority: 0.8, freq: "yearly" },
    { path: "/hire", priority: 0.7, freq: "monthly" },
    { path: "/journal", priority: 0.6, freq: "weekly" },
    { path: "/card", priority: 0.4, freq: "yearly" },
    { path: "/gear", priority: 0.3, freq: "yearly" },
    { path: "/privacy", priority: 0.2, freq: "yearly" },
    ...getProjects("ar").map((p) => ({ path: `/work/${p.slug}`, priority: 0.8, freq: "monthly" as const })),
    ...getIndustries().map((i) => ({ path: `/industries/${i.id}`, priority: 0.8, freq: "monthly" as const })),
    ...getJournal("ar").map((p) => ({ path: `/journal/${p.slug}`, priority: 0.6, freq: "yearly" as const })),
  ];

  return paths.flatMap(({ path, priority, freq }) =>
    locales.map((locale) => ({
      url: absolute(lp(locale, path)),
      lastModified: now,
      changeFrequency: freq,
      priority,
      alternates: {
        languages: {
          "ar-LY": absolute(lp("ar", path)),
          en: absolute(lp("en", path)),
          "x-default": absolute(lp("ar", path)),
        },
      },
    })),
  );
}
