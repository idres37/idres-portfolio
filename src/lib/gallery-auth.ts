/**
 * Private client galleries — shared, framework-free auth logic (WebCrypto only,
 * so it runs unchanged in Cloudflare Pages Functions and in Node tests).
 * Used by functions/api/gallery*.ts and covered by unit tests.
 *
 *  - Passwords are stored only as keyed hashes: HMAC-SHA256(GALLERY_SECRET, "pw|<gallery>|<password>").
 *    A leaked KV dump alone cannot be brute-forced without the server-side secret.
 *    Rotating GALLERY_SECRET invalidates every gallery password and session (re-upload the galleries).
 *  - A successful login returns an HMAC-signed, expiring session token that the
 *    function sets as an HttpOnly cookie scoped to /api/gallery.
 */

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

const enc = new TextEncoder();

const toHex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

function toB64u(b: ArrayBuffer | Uint8Array) {
  let s = "";
  for (const x of new Uint8Array(b)) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64u(s: string) {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Constant-time comparison of two byte arrays. */
function bytesEqual(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** Constant-time string comparison (both sides are hashed first, so lengths never leak). */
export async function safeEqual(a: string, b: string) {
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  return bytesEqual(new Uint8Array(x), new Uint8Array(y));
}

function requireSecret(secret: string) {
  if (!secret || secret.length < 32) throw new Error("GALLERY_SECRET must be at least 32 characters");
}

export async function hashPassword(galleryId: string, password: string, secret: string) {
  requireSecret(secret);
  return `hmac$${toHex(await hmac(secret, `pw|${galleryId}|${password.normalize("NFKC")}`))}`;
}

export async function verifyPassword(galleryId: string, password: string, stored: string, secret: string) {
  requireSecret(secret);
  const [alg, hash] = stored.split("$");
  if (alg !== "hmac" || !hash || !/^[0-9a-f]{64}$/.test(hash)) return false;
  const actual = await hmac(secret, `pw|${galleryId}|${password.normalize("NFKC")}`);
  return bytesEqual(actual, Uint8Array.from(hash.match(/../g) ?? [], (h) => parseInt(h, 16)));
}

export async function signSession(galleryId: string, secret: string, ttlSeconds = 60 * 60 * 24 * 7, now = Date.now()) {
  requireSecret(secret);
  const payload = toB64u(enc.encode(JSON.stringify({ g: galleryId, exp: Math.floor(now / 1000) + ttlSeconds })));
  return `${payload}.${toB64u(await hmac(secret, `session|${payload}`))}`;
}

export async function verifySession(token: string | undefined, galleryId: string, secret: string, now = Date.now()) {
  if (!token || !secret) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  try {
    const expected = await hmac(secret, `session|${payload}`);
    if (!bytesEqual(fromB64u(sig), expected)) return false;
    const data = JSON.parse(new TextDecoder().decode(fromB64u(payload))) as { g: string; exp: number };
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
