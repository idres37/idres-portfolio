import { buildVCard } from "@/lib/vcard";

export const dynamic = "force-static";

/** /idres-alsharif.vcf — "Save contact" on the digital business card. */
export function GET() {
  return new Response(buildVCard(), {
    headers: { "Content-Type": "text/vcard; charset=utf-8" },
  });
}
