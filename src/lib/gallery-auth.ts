/**
 * Private client galleries — shared, framework-free auth logic.
 * Used by netlify/functions/gallery*.mts and covered by unit tests.
 *
 *  - Passwords are stored only as scrypt hashes ("scrypt$<N>$<salt>$<hash>").
 *  - A successful login returns an HMAC-signed, expiring session token that the
 *    function sets as an HttpOnly cookie scoped to /api/gallery.
 */
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export type GalleryItem = {
  type: "image" | "video";
  name: string;
  /** small preview (can be the same as full) */
  thumb: string;
  full: string;
  download?: string;
};

export type GalleryManifest = {
  id: string;
  title: string;
  client?: string;
  passwordHash: string;
  /** ISO date; after it the gallery is closed */
  expires?: string;
  zip?: string;
  message?: string;
  items: GalleryItem[];
};

export type PublicGallery = Omit<GalleryManifest, "passwordHash">;

export const GALLERY_ID = /^[a-z0-9][a-z0-9-]{2,63}$/;
const N = 16384;

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password.normalize("NFKC"), salt, 32, { N, r: 8, p: 1 }).toString("hex");
  return `scrypt$${N}$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [alg, n, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password.normalize("NFKC"), salt, expected.length, { N: Number(n) || N, r: 8, p: 1 });
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const b64u = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export function signSession(galleryId: string, secret: string, ttlSeconds = 60 * 60 * 24 * 7, now = Date.now()) {
  if (!secret || secret.length < 32) throw new Error("GALLERY_SECRET must be at least 32 characters");
  const payload = b64u(JSON.stringify({ g: galleryId, exp: Math.floor(now / 1000) + ttlSeconds }));
  const sig = b64u(createHmac("sha256", secret).update(payload).digest());
  return `${payload}.${sig}`;
}

export function verifySession(token: string | undefined, galleryId: string, secret: string, now = Date.now()) {
  if (!token || !secret) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = createHmac("sha256", secret).update(payload).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { g: string; exp: number };
    return data.g === galleryId && data.exp * 1000 > now;
  } catch {
    return false;
  }
}

export const cookieName = (galleryId: string) => `gal_${galleryId.replace(/-/g, "_")}`;

export function sessionCookie(galleryId: string, token: string, maxAge = 60 * 60 * 24 * 7) {
  return `${cookieName(galleryId)}=${token}; Path=/api/gallery; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export function readCookie(header: string | null, name: string) {
  if (!header) return undefined;
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return undefined;
}

export function isExpired(m: Pick<GalleryManifest, "expires">, now = Date.now()) {
  return !!m.expires && new Date(m.expires).getTime() + 86_400_000 < now;
}

export function toPublic(m: GalleryManifest): PublicGallery {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = m;
  return rest;
}

export function sanitizeComment(input: unknown) {
  const o = (input ?? {}) as { text?: unknown; name?: unknown };
  const text = typeof o.text === "string" ? o.text.trim().slice(0, 1000) : "";
  const name = typeof o.name === "string" ? o.name.trim().slice(0, 80) : "";
  return text.length >= 2 ? { text, name } : null;
}
