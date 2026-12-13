import { GALLERY_ID, hashPassword, safeEqual, type GalleryManifest } from "../../../src/lib/gallery-auth";
import { hit, isThrottled, json, type Ctx } from "../../_lib";

/**
 * Gallery management for the owner (used by `npm run gallery:upload`).
 * Authorization: Bearer <ADMIN_PASSWORD>.
 *   PUT    /api/admin/gallery  { id, password, title, items, … } → create/replace (password is hashed server-side)
 *   DELETE /api/admin/gallery  { id }                            → remove the gallery and its comments
 * The plain password is never stored; delivery files stay on external storage, not in the repo.
 */
async function authorize({ request, env }: Ctx) {
  const admin = env.ADMIN_PASSWORD ?? "";
  if (!admin || !env.GALLERY_SECRET) return json({ error: "not_configured" }, 503);
  if (await isThrottled(env, request, "admin", 10)) return json({ error: "too_many" }, 429);
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!(await safeEqual(given, admin))) {
    await hit(env, request, "admin");
    return json({ error: "unauthorized" }, 401);
  }
  return null;
}

export const onRequestPut = async (ctx: Ctx) => {
  const denied = await authorize(ctx);
  if (denied) return denied;

  let data: (Partial<GalleryManifest> & { password?: string }) | null = null;
  try {
    data = await ctx.request.json();
  } catch {}
  const id = String(data?.id ?? "").toLowerCase();
  if (!data || !GALLERY_ID.test(id)) return json({ error: "invalid_id" }, 400);
  if (!data.password || data.password.length < 8) return json({ error: "password_too_short" }, 400);
  if (!Array.isArray(data.items) || data.items.length === 0) return json({ error: "no_items" }, 400);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...rest } = data;
  const passwordHash = await hashPassword(id, data.password, ctx.env.GALLERY_SECRET!);
  await ctx.env.DATA.put(`gallery:${id}`, JSON.stringify({ ...rest, id, passwordHash }));
  return json({ ok: true, id, files: data.items.length });
};

export const onRequestDelete = async (ctx: Ctx) => {
  const denied = await authorize(ctx);
  if (denied) return denied;
  let id = "";
  try {
    id = String(((await ctx.request.json()) as { id?: string }).id ?? "").toLowerCase();
  } catch {}
  if (!GALLERY_ID.test(id)) return json({ error: "invalid_id" }, 400);
  await Promise.all([ctx.env.DATA.delete(`gallery:${id}`), ctx.env.DATA.delete(`comments:${id}`)]);
  return json({ ok: true, id });
};
