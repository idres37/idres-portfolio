/**
 * Shared helpers for the Cloudflare Pages Functions in functions/.
 * Minimal local types, so the project needs no extra @cloudflare/workers-types dependency.
 */

export interface KV {
  get(key: string, type?: "text"): Promise<string | null>;
  get<T = unknown>(key: string, type: "json"): Promise<T | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface Env {
  /** One KV namespace, key prefixes: gallery:<id>, comments:<id>, contact:<time>, rl:… */
  DATA: KV;
  ASSETS: { fetch(input: Request | string | URL): Promise<Response> };
  GALLERY_SECRET?: string;
  ADMIN_PASSWORD?: string;
  // Contact form (all optional)
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  RECAPTCHA_SECRET?: string;
  // Insights (Plausible)
  PLAUSIBLE_API_KEY?: string;
  PLAUSIBLE_API_HOST?: string;
  NEXT_PUBLIC_PLAUSIBLE_DOMAIN?: string;
  // Decap CMS login (GitHub OAuth app)
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}

export type Ctx = {
  request: Request;
  env: Env;
  params: Record<string, string | string[]>;
  next(): Promise<Response>;
  waitUntil(p: Promise<unknown>): void;
};

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...headers },
  });
}

const clientIp = (req: Request) => req.headers.get("cf-connecting-ip") ?? "unknown";

/**
 * Tiny KV-based throttle (approximate: KV is eventually consistent). Reads are cheap, so a request is
 * checked with `isThrottled` first and only failures/submissions are counted with `hit` (KV writes are
 * limited to 1,000/day on the free plan, so normal visits never write).
 */
export async function isThrottled(env: Env, req: Request, bucket: string, limit: number) {
  const key = `rl:${bucket}:${clientIp(req)}:${Math.floor(Date.now() / 60_000)}`;
  return (Number(await env.DATA.get(key)) || 0) >= limit;
}

export async function hit(env: Env, req: Request, bucket: string) {
  const key = `rl:${bucket}:${clientIp(req)}:${Math.floor(Date.now() / 60_000)}`;
  const n = Number(await env.DATA.get(key)) || 0;
  await env.DATA.put(key, String(n + 1), { expirationTtl: 120 });
}
