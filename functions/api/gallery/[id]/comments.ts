import { GALLERY_ID, cookieName, isExpired, readCookie, sanitizeComment, verifySession, type GalleryManifest } from "../../../../src/lib/gallery-auth";
import { hit, isThrottled, json, type Ctx } from "../../../_lib";
import type { Comment } from "../[id]";

/** POST /api/gallery/:id/comments → add a comment / revision note (needs the gallery session cookie) */
export const onRequestPost = async ({ request, env, params }: Ctx) => {
  const secret = env.GALLERY_SECRET ?? "";
  if (!secret) return json({ error: "not_configured" }, 503);

  const id = String(params.id ?? "").toLowerCase();
  if (!GALLERY_ID.test(id)) return json({ error: "not_found" }, 404);
  if (!(await verifySession(readCookie(request.headers.get("cookie"), cookieName(id)), id, secret))) return json({ error: "unauthorized" }, 401);
  if (await isThrottled(env, request, "gallery-comment", 20)) return json({ error: "too_many" }, 429);

  const manifest = await env.DATA.get<GalleryManifest>(`gallery:${id}`, "json");
  if (!manifest || isExpired(manifest)) return json({ error: "not_found" }, 404);

  let input: unknown = null;
  try {
    input = await request.json();
  } catch {}
  const c = sanitizeComment(input);
  if (!c) return json({ error: "invalid" }, 400);

  const comments = (await env.DATA.get<Comment[]>(`comments:${id}`, "json")) ?? [];
  const next = [...comments, { ...c, at: new Date().toISOString() }].slice(-200);
  await env.DATA.put(`comments:${id}`, JSON.stringify(next));
  await hit(env, request, "gallery-comment");
  return json({ ok: true, comments: next });
};
