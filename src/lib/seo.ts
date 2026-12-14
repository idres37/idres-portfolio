import type { Metadata } from "next";
import { site } from "@/config/site";
import { locales, type Locale } from "@/i18n/routing";
import { socialUrls } from "./social";
import images from "@/generated/images.json";
import { lp } from "./paths";

/** URL of a processed JPEG (nearest available width), or the original file if it wasn't processed. */
function generatedJpg(src: string, width: number) {
  const e = (images as Record<string, { base: string; widths: number[] }>)[src];
  if (!e) return src;
  const w = e.widths.reduce((best, x) => (Math.abs(x - width) < Math.abs(best - width) ? x : best), e.widths[0]);
  return `${e.base}-${w}.jpg`;
}

export const absolute = (path: string) => new URL(path, site.url).toString();

/** hreflang alternates for a path that exists in both locales. */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l === "ar" ? "ar-LY" : "en"] = absolute(lp(l, path));
  languages["x-default"] = absolute(lp("ar", path));
  return { canonical: absolute(lp(locale, path)), languages };
}

export function pageMeta({
  locale,
  path,
  title,
  description,
  noindex,
  type = "website",
  // Page-level openGraph replaces the layout's, so always set an image.
  image = "/og/default.jpg",
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article" | "profile";
}): Metadata {
  return {
    title,
    description,
    alternates: alternates(locale, path),
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type,
      title,
      description,
      url: absolute(lp(locale, path)),
      siteName: site.name[locale],
      locale: locale === "ar" ? "ar_LY" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_LY"],
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/* ───────── schema.org ───────── */

export function personLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": absolute("/#person"),
    name: site.name.en,
    alternateName: site.name.ar,
    jobTitle: locale === "ar" ? "مصوّر وصانع فيديو ومصمم جرافيك" : "Photographer, Videographer & Graphic Designer",
    url: absolute(lp(locale)),
    image: absolute(generatedJpg("/uploads/site/portrait.jpg", 960)),
    email: `mailto:${site.contact.email}`,
    telephone: site.contact.phoneDisplay,
    address: { "@type": "PostalAddress", addressLocality: "Benghazi", addressCountry: "LY" },
    homeLocation: { "@type": "Place", name: "Al-Bayda, Libya" },
    knowsLanguage: ["ar", "en"],
    knowsAbout: ["Photography", "Videography", "Video editing", "Graphic design", "Social media reels", "Branding"],
    sameAs: socialUrls(),
  };
}

export function localBusinessLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": absolute("/#business"),
    name: locale === "ar" ? `${site.name.ar} — تصوير وإنتاج فيديو` : `${site.name.en} — Photography & Video Production`,
    url: absolute(lp(locale)),
    image: absolute(generatedJpg("/uploads/site/showreel-poster.jpg", 1600)),
    telephone: site.contact.phoneDisplay,
    priceRange: "$$",
    founder: { "@id": absolute("/#person") },
    address: {
      "@type": "PostalAddress",
      addressLocality: locale === "ar" ? "بنغازي" : "Benghazi",
      addressRegion: site.location.region,
      addressCountry: site.location.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: site.location.geo.lat, longitude: site.location.geo.lng },
    areaServed: [
      { "@type": "City", name: "Benghazi" },
      { "@type": "City", name: "Al-Bayda" },
      { "@type": "Country", name: "Libya" },
    ],
    sameAs: socialUrls(),
  };
}

export function serviceLd(locale: Locale, items: { name: string; description: string }[]) {
  return items.map((s) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    provider: { "@id": absolute("/#business") },
    areaServed: ["Benghazi", "Al-Bayda", "Libya"],
    inLanguage: locale,
  }));
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
  };
}
