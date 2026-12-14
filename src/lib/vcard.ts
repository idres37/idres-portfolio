import { site } from "@/config/site";
import { socialLinks } from "./social";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");

/** vCard 3.0 (best compatibility with iOS + Android contacts). */
export function buildVCard() {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc("Alsharif")};${esc("Idres")};;;`,
    `FN:${esc(site.name.en)}`,
    `NICKNAME:${esc(site.name.ar)}`,
    `TITLE:${esc("Photographer · Videographer · Graphic Designer")}`,
    `ORG:${esc(site.name.en)}`,
    `TEL;TYPE=CELL,VOICE:+${site.contact.whatsapp}`,
    `EMAIL;TYPE=INTERNET:${site.contact.email}`,
    `URL:${site.url}/`,
    `ADR;TYPE=WORK:;;;Benghazi;;;Libya`,
    ...socialLinks().map((l) => `X-SOCIALPROFILE;TYPE=${l.key}:${l.href}`),
    `NOTE:${esc("Photography · Video production · Reels · Branding — Benghazi & Al-Bayda, Libya")}`,
    "END:VCARD",
  ];
  return lines.join("\r\n") + "\r\n";
}
