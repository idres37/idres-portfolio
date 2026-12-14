import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { getAbout } from "@/lib/content";
import { lp } from "@/lib/paths";
import { absolute, pageMeta } from "@/lib/seo";
import { Icon } from "@/components/Icon";
import { Picture } from "@/components/Picture";
import { socialLinks } from "@/lib/social";
import { WhatsAppButton } from "@/components/client/WhatsApp";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "card" });
  return pageMeta({ locale, path: "/card", title: t("title"), description: site.name[locale] });
}

/**
 * /card — the page behind the QR code on the printed business card.
 * One screen, thumb-friendly, no clutter.
 */
export default async function CardPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("card");
  const th = await getTranslations("home");
  const about = getAbout();
  const cardUrl = absolute(lp(locale, "/card"));
  const qr = await QRCode.toString(cardUrl, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#141416", light: "#ffffff" },
  });

  const links = [
    ...socialLinks().map((l) => ({
      href: l.href,
      icon: l.key,
      label: l.key === "instagram" ? `Instagram ${site.social.instagramHandle}` : l.label,
    })),
    { href: `mailto:${site.contact.email}`, icon: "mail", label: site.contact.email },
  ];

  return (
    <section className="container-x flex max-w-md flex-col items-center py-12 text-center">
      <span className="relative h-28 w-28 overflow-hidden rounded-full border border-line">
        <Picture src={about.portrait} alt={about.portraitAlt[locale]} sizes="112px" fill priority imgClassName="object-[50%_4%]" />
      </span>
      <h1 className="mt-5 text-2xl">{site.name[locale]}</h1>
      <p className="mt-1 text-sm text-muted">{th("eyebrow")}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
        <Icon name="pin" size={14} /> {site.location.primary[locale]}
      </p>

      <div className="mt-8 flex w-full flex-col gap-3">
        <a href="/idres-alsharif.vcf" download className="btn-primary w-full" data-testid="save-contact">
          <Icon name="user" size={18} /> {t("save")}
        </a>
        <WhatsAppButton source="card" variant="ghost" className="w-full" />
        {links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
            <Icon name={l.icon} size={18} /> <span dir="ltr">{l.label}</span>
          </a>
        ))}
        <Link href={lp(locale, "/work")} className="btn-ghost w-full">
          {t("portfolio")} <Icon name="arrow" size={16} className="nudge rtl:-scale-x-100" />
        </Link>
      </div>

      <figure className="mt-12">
        <div
          className="mx-auto w-48 overflow-hidden rounded-xl"
          role="img"
          aria-label={`QR: ${cardUrl}`}
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <figcaption className="mt-3 text-xs text-muted">{t("scan")}</figcaption>
      </figure>
    </section>
  );
}
