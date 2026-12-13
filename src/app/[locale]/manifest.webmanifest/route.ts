import { locales, type Locale } from "@/i18n/routing";
import { site } from "@/config/site";

export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/** PWA manifest per language (installable, opens in the visitor's language). */
export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const manifest = {
    name: locale === "ar" ? `${site.name.ar} — تصوير وفيديو` : `${site.name.en} — Photo & Video`,
    short_name: site.name[locale],
    description: locale === "ar" ? "تصوير، فيديو، ريلز وهويات بصرية في بنغازي" : "Photography, video, reels & branding in Benghazi",
    lang: locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    start_url: `/${locale}/?source=pwa`,
    scope: "/",
    display: "standalone",
    background_color: "#f4f4f5",
    theme_color: "#f4f4f5",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: locale === "ar" ? "الأعمال" : "Work", url: `/${locale}/work/` },
      { name: locale === "ar" ? "تواصل" : "Contact", url: `/${locale}/contact/` },
      { name: locale === "ar" ? "بطاقة العمل" : "Business card", url: `/${locale}/card/` },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { "Content-Type": "application/manifest+json" },
  });
}
