import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import {
  GALLERY_ID,
  cookieName,
  hashPassword,
  isExpired,
  sessionCookie,
  signSession,
  verifyPassword,
  type GalleryManifest,
} from "../../src/lib/gallery-auth";

// Real scrypt hash of a random value: unknown galleries cost the same CPU time as real ones.
const DUMMY_HASH = hashPassword(crypto.randomUUID());

/**
 * POST   /api/gallery-auth { gallery, password } → sets HttpOnly session cookie
 * DELETE /api/gallery-auth { gallery }           → clears it ("Lock gallery")
 */
const galleryAuth = async (req: Request) => {
  const secret = process.env.GALLERY_SECRET ?? "";
  if (!secret) return json({ error: "not_configured" }, 503);

  let body: { gallery?: string; password?: string } = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const id = String(body.gallery ?? "").trim().toLowerCase();
  if (!GALLERY_ID.test(id)) return json({ error: "invalid" }, 401);

  if (req.method === "DELETE") {
    return json({ ok: true }, 200, { "Set-Cookie": `${cookieName(id)}=; Path=/api/gallery; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
  }
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const store = getStore("galleries");
  const manifest = (await store.get(id, { type: "json" })) as GalleryManifest | null;
  // Same response + similar timing whether the gallery exists or not.
  const password = String(body.password ?? "").slice(0, 200);
  const ok = verifyPassword(password, manifest?.passwordHash ?? DUMMY_HASH) && !!manifest;
  if (!ok || !manifest || isExpired(manifest)) return json({ error: "invalid" }, 401);

  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(id, signSession(id, secret)) });
};

function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });
}

export default galleryAuth;

export const config: Config = {
  path: "/api/gallery-auth",
  method: ["POST", "DELETE"],
  // Brute-force protection (Netlify's built-in rate limiting)
  rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
