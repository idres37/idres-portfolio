import { site } from "@/config/site";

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
    `X-SOCIALPROFILE;TYPE=instagram:${site.social.instagram}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${site.social.linkedin}`,
    `NOTE:${esc("Photography · Video production · Reels · Branding — Benghazi & Al-Bayda, Libya")}`,
    "END:VCARD",
  ];
  return lines.join("\r\n") + "\r\n";
}
