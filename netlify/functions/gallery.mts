import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import {
  GALLERY_ID,
  cookieName,
  isExpired,
  readCookie,
  sanitizeComment,
  toPublic,
  verifySession,
  type GalleryManifest,
} from "../../src/lib/gallery-auth";

type Comment = { text: string; name: string; at: string };

/**
 * GET  /api/gallery/:id           → gallery manifest (files + comments) if the session cookie is valid
 * POST /api/gallery/:id/comments  → add a comment / revision note
 * Files themselves live on external storage (R2 / Bunny / Drive) — never in the repo.
 */
const gallery = async (req: Request, ctx: Context) => {
  const secret = process.env.GALLERY_SECRET ?? "";
  if (!secret) return json({ error: "not_configured" }, 503);

  const id = String(ctx.params.id ?? "").toLowerCase();
  if (!GALLERY_ID.test(id)) return json({ error: "not_found" }, 404);
  if (!verifySession(readCookie(req.headers.get("cookie"), cookieName(id)), id, secret)) return json({ error: "unauthorized" }, 401);

  const galleries = getStore("galleries");
  const manifest = (await galleries.get(id, { type: "json" })) as GalleryManifest | null;
  if (!manifest || isExpired(manifest)) return json({ error: "not_found" }, 404);

  const commentsStore = getStore("gallery-comments");
  const comments = ((await commentsStore.get(id, { type: "json" })) as Comment[] | null) ?? [];

  if (req.method === "POST") {
    let input: unknown = null;
    try {
      input = await req.json();
    } catch {}
    const c = sanitizeComment(input);
    if (!c) return json({ error: "invalid" }, 400);
    const next = [...comments, { ...c, at: new Date().toISOString() }].slice(-200);
    await commentsStore.setJSON(id, next);
    return json({ ok: true, comments: next });
  }

  return json({ gallery: toPublic(manifest), comments });
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
  });
}

export default gallery;

export const config: Config = {
  path: ["/api/gallery/:id", "/api/gallery/:id/comments"],
  method: ["GET", "POST"],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
