import type { Ctx } from "./_lib";

/** "/" → /en/ for English browsers, /ar/ (default) for everyone else. */
export const onRequestGet = ({ request }: Ctx) => {
  const english = /^\s*en\b/i.test(request.headers.get("accept-language") ?? "");
  return new Response(null, {
    status: 302,
    headers: { Location: english ? "/en/" : "/ar/", Vary: "Accept-Language", "Cache-Control": "no-store" },
  });
};
