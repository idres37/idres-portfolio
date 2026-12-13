import { site } from "@/config/site";

export type Locale = "ar" | "en";

/** What the visitor is currently looking at — makes the prefilled message context-aware. */
export type WhatsAppContext =
  | { type: "general" }
  | { type: "project"; title: string }
  | { type: "package"; title: string }
  | { type: "industry"; title: string }
  | { type: "quote"; summary: string }
  | { type: "hire" };

const templates: Record<Locale, (c: WhatsAppContext) => string> = {
  ar: (c) => {
    switch (c.type) {
      case "project":
        return `مرحباً إدريس 👋 شاهدت مشروع "${c.title}" على موقعك، وأريد عملاً مشابهاً. هل يمكننا التحدث؟`;
      case "package":
        return `مرحباً إدريس 👋 أنا مهتم بباقة "${c.title}". هل يمكنك إرسال التفاصيل والمواعيد المتاحة؟`;
      case "industry":
        return `مرحباً إدريس 👋 أبحث عن محتوى بصري لـ ${c.title}. هل أنت متاح؟`;
      case "quote":
        return `مرحباً إدريس 👋 استخدمت حاسبة الأسعار في موقعك:\n${c.summary}\nأريد تأكيد السعر والموعد.`;
      case "hire":
        return `مرحباً إدريس 👋 اطلعت على ملفك المهني وأود التحدث معك بخصوص فرصة عمل.`;
      default:
        return `مرحباً إدريس 👋 وصلت من موقعك وأريد الاستفسار عن مشروع تصوير.`;
    }
  },
  en: (c) => {
    switch (c.type) {
      case "project":
        return `Hi Idres 👋 I saw your project "${c.title}" on your website and I'd like something similar. Can we talk?`;
      case "package":
        return `Hi Idres 👋 I'm interested in the "${c.title}" package. Could you send details and available dates?`;
      case "industry":
        return `Hi Idres 👋 I'm looking for visual content for ${c.title}. Are you available?`;
      case "quote":
        return `Hi Idres 👋 I used the quote builder on your website:\n${c.summary}\nI'd like to confirm price and dates.`;
      case "hire":
        return `Hi Idres 👋 I reviewed your professional profile and would like to discuss a job opportunity.`;
      default:
        return `Hi Idres 👋 I found you through your website and I'd like to ask about a project.`;
    }
  },
};

export function whatsappMessage(locale: Locale, ctx: WhatsAppContext = { type: "general" }) {
  return templates[locale](ctx);
}

export function whatsappUrl(locale: Locale, ctx: WhatsAppContext = { type: "general" }, phone: string = site.contact.whatsapp) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(whatsappMessage(locale, ctx))}`;
}
