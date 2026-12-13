/**
 * Cloudflare Worker entry (Workers + static assets).
 * Everything that is NOT a static file is routed here (see `run_worker_first` in wrangler.toml);
 * all other URLs are served straight from out/ by the assets layer, with no Worker invocation.
 *
 * The handlers themselves live in functions/ (one file per route, Pages-Functions style).
 */
import type { Ctx, Env } from "../functions/_lib";
import { json } from "../functions/_lib";
import * as home from "../functions/index";
import * as clientPage from "../functions/[locale]/client/[[id]]";
import * as galleryAuth from "../functions/api/gallery-auth";
import * as gallery from "../functions/api/gallery/[id]";
import * as galleryComments from "../functions/api/gallery/[id]/comments";
import * as adminGallery from "../functions/api/admin/gallery";
import * as insights from "../functions/api/insights";
import * as contact from "../functions/api/contact";
import * as auth from "../functions/api/auth";
import * as callback from "../functions/api/callback";
import * as authDevice from "../functions/api/auth-device";

type Handler = (ctx: Ctx) => Response | Promise<Response>;
type Methods = Partial<Record<"GET" | "POST" | "PUT" | "DELETE", Handler>>;

type Route = { re: RegExp; keys: string[]; methods: Methods };
const route = (re: RegExp, keys: string[], methods: Methods): Route => ({ re, keys, methods });

const routes: Route[] = [
  route(/^\/$/, [], { GET: home.onRequestGet }),
  route(/^\/(ar|en)\/client(?:\/.*)?$/, ["locale"], { GET: clientPage.onRequestGet }),
  route(/^\/api\/gallery-auth\/?$/, [], { POST: galleryAuth.onRequestPost, DELETE: galleryAuth.onRequestDelete }),
  route(/^\/api\/gallery\/([^/]+)\/comments\/?$/, ["id"], { POST: galleryComments.onRequestPost }),
  route(/^\/api\/gallery\/([^/]+)\/?$/, ["id"], { GET: gallery.onRequestGet }),
  route(/^\/api\/admin\/gallery\/?$/, [], { PUT: adminGallery.onRequestPut, DELETE: adminGallery.onRequestDelete }),
  route(/^\/api\/insights\/?$/, [], { POST: insights.onRequestPost }),
  route(/^\/api\/contact\/?$/, [], { POST: contact.onRequestPost }),
  route(/^\/api\/auth\/?$/, [], { GET: auth.onRequestGet }),
  route(/^\/api\/callback\/?$/, [], { GET: callback.onRequestGet }),
  route(/^\/api\/auth\/device\/?$/, [], { POST: authDevice.onRequestPostStart }),
  route(/^\/api\/auth\/device\/token\/?$/, [], { POST: authDevice.onRequestPostToken }),
];

export default {
  async fetch(request: Request, env: Env, execution: { waitUntil(p: Promise<unknown>): void }): Promise<Response> {
    const { pathname } = new URL(request.url);
    for (const r of routes) {
      const m = pathname.match(r.re);
      if (!m) continue;
      const method = request.method === "HEAD" ? "GET" : request.method;
      const handler = r.methods[method as keyof Methods];
      if (!handler) return json({ error: "method_not_allowed" }, 405, { Allow: Object.keys(r.methods).join(", ") });
      const params: Record<string, string> = {};
      r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      return handler({
        request,
        env,
        params,
        waitUntil: (p) => execution.waitUntil(p),
        next: () => env.ASSETS.fetch(request),
      });
    }
    if (pathname.startsWith("/api/")) return json({ error: "not_found" }, 404);
    return env.ASSETS.fetch(request);
  },
};
