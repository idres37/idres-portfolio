import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getGear } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { Picture } from "@/components/Picture";
import { SectionHeading } from "@/components/Section";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "gear" });
  return pageMeta({ locale, path: "/gear", title: t("title"), description: t("intro") });
}

/** Easter egg: reached from the small camera icon in the footer. */
export default async function GearPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gear");
  const gear = getGear();

  return (
    <section className="container-x pt-14 pb-24 sm:pt-20">
      <SectionHeading as="h1" title={t("title")} intro={t("intro")} />
      <ul className="grid gap-6 md:grid-cols-2">
        {gear.map((g, i) => (
          <li key={g.name} className="reveal card lift-card overflow-hidden" style={{ ["--reveal-delay" as string]: `${(i % 2) * 80}ms` }}>
            <div className="zoom-media relative aspect-[4/3] overflow-hidden">
              <Picture src={g.image} alt={g.name} sizes="(min-width: 768px) 50vw, 100vw" fill />
            </div>
            <div className="p-6">
              <p className="eyebrow">{g.type[locale]}</p>
              <h2 className="mt-2 text-xl">{g.name}</h2>
              <p className="mt-3 text-sm text-muted">
                <span className="text-fg">{t("why")}: </span>
                {g.why[locale]}
              </p>
              <dl className="mt-5 grid gap-2 border-t border-line pt-4 text-sm">
                {g.specs.map((s) => (
                  <div key={s.value} className="flex justify-between gap-4">
                    <dt className="text-muted">{s.label[locale]}</dt>
                    <dd dir="ltr" className="text-end">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
