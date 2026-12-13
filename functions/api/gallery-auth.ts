import { GALLERY_ID, cookieName, isExpired, sessionCookie, signSession, verifyPassword, type GalleryManifest } from "../../src/lib/gallery-auth";
import { hit, isThrottled, json, type Ctx } from "../_lib";

// Unknown galleries are checked against this, so they cost the same as real ones.
const DUMMY_HASH = `hmac$${"0".repeat(64)}`;

async function readBody(req: Request) {
  try {
    return (await req.json()) as { gallery?: string; password?: string };
  } catch {
    return null;
  }
}

/** POST /api/gallery-auth { gallery, password } → sets the HttpOnly session cookie */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const secret = env.GALLERY_SECRET ?? "";
  if (secret.length < 32) return json({ error: "not_configured" }, 503);
  if (await isThrottled(env, request, "gallery-login", 8)) return json({ error: "too_many" }, 429);

  const body = await readBody(request);
  if (!body) return json({ error: "bad_request" }, 400);
  const id = String(body.gallery ?? "").trim().toLowerCase();
  if (!GALLERY_ID.test(id)) {
    await hit(env, request, "gallery-login");
    return json({ error: "invalid" }, 401);
  }

  const manifest = await env.DATA.get<GalleryManifest>(`gallery:${id}`, "json");
  const password = String(body.password ?? "").slice(0, 200);
  const matches = await verifyPassword(id, password, manifest?.passwordHash ?? DUMMY_HASH, secret);
  if (!matches || !manifest || isExpired(manifest)) {
    await hit(env, request, "gallery-login");
    return json({ error: "invalid" }, 401);
  }
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(id, await signSession(id, secret)) });
};

/** DELETE /api/gallery-auth { gallery } → clears the cookie ("Lock gallery") */
export const onRequestDelete = async ({ request }: Ctx) => {
  const body = await readBody(request);
  const id = String(body?.gallery ?? "").trim().toLowerCase();
  if (!GALLERY_ID.test(id)) return json({ error: "invalid" }, 401);
  return json({ ok: true }, 200, { "Set-Cookie": `${cookieName(id)}=; Path=/api/gallery; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
};
