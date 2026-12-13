import type { Ctx } from "../../_lib";

/**
 * Private client galleries: /ar/client/<gallery-id>/ (and /en/…) is served by the single static
 * client page; the page reads the id from the URL and talks to /api/gallery/<id>.
 */
export const onRequestGet = async ({ request, params, next, env }: Ctx) => {
  const locale = String(params.locale);
  if (locale !== "ar" && locale !== "en") return next();
  const res = await env.ASSETS.fetch(new URL(`/${locale}/client/`, request.url));
  const headers = new Headers(res.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("Cache-Control", "no-store");
  return new Response(res.body, { status: res.status, headers });
};
