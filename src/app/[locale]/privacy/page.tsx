import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return pageMeta({ locale, path: "/privacy", title: t("title"), description: t("title") });
}

const body = {
  ar: [
    "يحترم هذا الموقع خصوصيتك. لا نستخدم ملفات تعريف الارتباط (الكوكيز) للتتبع أو الإعلانات.",
    "التحليلات: نستخدم أداة تحليلات تحترم الخصوصية (Plausible أو Umami) تحسب الزيارات بشكل مجهّل دون كوكيز ودون جمع بيانات شخصية.",
    "نموذج التواصل: عند إرسال النموذج تُخزَّن بياناتك (الاسم، وسيلة التواصل، تفاصيل المشروع) على خوادم Cloudflare وتُرسَل إليّ بالبريد الإلكتروني، وتُستخدم فقط للرد على طلبك. يمكنك طلب حذفها في أي وقت.",
    "واتساب: عند الضغط على زر واتساب تنتقل إلى تطبيق واتساب وتخضع لسياسة خصوصيته.",
    "الفيديوهات: مقاطع يوتيوب تُحمَّل عبر youtube-nocookie.com فقط عند الضغط على التشغيل.",
    "المعارض الخاصة: ملفات العملاء محمية بكلمة مرور ولا تُفهرَس في محركات البحث.",
    `للاستفسار أو طلب حذف البيانات: ${site.contact.email}`,
  ],
  en: [
    "This website respects your privacy. We don't use cookies for tracking or advertising.",
    "Analytics: we use privacy-friendly analytics (Plausible or Umami) that count visits anonymously, without cookies or personal data.",
    "Contact form: when you submit the form, your details (name, contact, project details) are stored on Cloudflare servers and emailed to me. They are only used to reply to you. You can ask me to delete them at any time.",
    "WhatsApp: the WhatsApp button opens WhatsApp, which has its own privacy policy.",
    "Videos: YouTube videos load from youtube-nocookie.com only when you press play.",
    "Private galleries: client files are password-protected and never indexed by search engines.",
    `Questions or deletion requests: ${site.contact.email}`,
  ],
};

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  return (
    <section className="container-x max-w-3xl pt-14 pb-24 sm:pt-20">
      <h1 className="h-section">{t("title")}</h1>
      <div className="prose-site mt-8 space-y-4 text-base">
        {body[locale].map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </section>
  );
}
