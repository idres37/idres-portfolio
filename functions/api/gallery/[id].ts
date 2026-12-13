import { GALLERY_ID, cookieName, isExpired, readCookie, toPublic, verifySession, type GalleryManifest } from "../../../src/lib/gallery-auth";
import { json, type Ctx } from "../../_lib";

export type Comment = { text: string; name: string; at: string };

/**
 * GET /api/gallery/:id → gallery manifest (files + comments) if the session cookie is valid.
 * Files themselves live on external storage (R2 / Bunny / Drive) — never in the repo.
 */
export const onRequestGet = async ({ request, env, params }: Ctx) => {
  const secret = env.GALLERY_SECRET ?? "";
  if (!secret) return json({ error: "not_configured" }, 503);

  const id = String(params.id ?? "").toLowerCase();
  if (!GALLERY_ID.test(id)) return json({ error: "not_found" }, 404);
  if (!(await verifySession(readCookie(request.headers.get("cookie"), cookieName(id)), id, secret))) return json({ error: "unauthorized" }, 401);

  const manifest = await env.DATA.get<GalleryManifest>(`gallery:${id}`, "json");
  if (!manifest || isExpired(manifest)) return json({ error: "not_found" }, 404);

  const comments = (await env.DATA.get<Comment[]>(`comments:${id}`, "json")) ?? [];
  return json({ gallery: toPublic(manifest), comments }, 200, { "Cache-Control": "private, no-store" });
};
