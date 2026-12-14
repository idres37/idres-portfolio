import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { SocialLinks } from "@/components/SocialLinks";
import { Icon } from "@/components/Icon";
import { ContactForm } from "@/components/client/ContactForm";
import { WhatsAppButton } from "@/components/client/WhatsApp";
import { SplitWords } from "@/components/SplitWords";
import { CalEmbed } from "@/components/client/CalEmbed";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return pageMeta({ locale, path: "/contact", title: t("title"), description: t("intro") });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");

  return (
    <section className="container-x pt-14 pb-24 sm:pt-20">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <aside className="space-y-10">
          <div>
            <h1 className="h-display reveal">
              <SplitWords text={t("title")} />
            </h1>
            <p className="reveal mt-5 text-lg text-muted">{t("intro")}</p>
          </div>
          <div className="reveal">
            <AvailabilityBadge locale={locale} withBooking />
          </div>
          <WhatsAppButton source="contact" className="w-full sm:w-auto" />

          <dl className="space-y-6 border-t border-line pt-8 text-sm">
            <div>
              <dt className="eyebrow mb-2">{t("location")}</dt>
              <dd className="flex items-center gap-2">
                <Icon name="pin" size={16} className="text-accent" />
                {site.location.primary[locale]} · {site.location.secondary[locale]}
              </dd>
            </div>
            <div>
              <dt className="eyebrow mb-2">Email</dt>
              <dd>
                <a href={`mailto:${site.contact.email}`} className="link-accent" dir="ltr">
                  {site.contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="eyebrow mb-2">{t("socials")}</dt>
              <dd>
                <SocialLinks />
              </dd>
            </div>
          </dl>
        </aside>

        <div className="space-y-10">
          <ContactForm />
          {site.calLink && <CalEmbed calLink={site.calLink} />}
        </div>
      </div>
    </section>
  );
}
