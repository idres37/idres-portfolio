import type { Config } from "@netlify/functions";
import { createHash, timingSafeEqual } from "node:crypto";

/**
 * POST /api/insights { password } → which projects get the most clicks (last 30 days)
 * Proxies Plausible's Stats API v2 so the API key never reaches the browser.
 * Env: ADMIN_PASSWORD, PLAUSIBLE_API_KEY, NEXT_PUBLIC_PLAUSIBLE_DOMAIN (site id),
 *      optional PLAUSIBLE_API_HOST (self-hosted Plausible).
 */
const sha = (s: string) => createHash("sha256").update(s).digest();

const insights = async (req: Request) => {
  const admin = process.env.ADMIN_PASSWORD ?? "";
  const key = process.env.PLAUSIBLE_API_KEY ?? "";
  const site = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "";
  if (!admin || !key || !site) return json({ error: "not_configured" }, 503);

  let password = "";
  try {
    password = String(((await req.json()) as { password?: string }).password ?? "");
  } catch {}
  if (!timingSafeEqual(sha(password), sha(admin))) return json({ error: "unauthorized" }, 401);

  const host = process.env.PLAUSIBLE_API_HOST || "https://plausible.io";
  const query = async (goal: string, prop: string) => {
    const res = await fetch(`${host}/api/v2/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        site_id: site,
        metrics: ["events"],
        date_range: "30d",
        filters: [["is", "event:goal", [goal]]],
        dimensions: [`event:props:${prop}`],
        order_by: [["events", "desc"]],
        pagination: { limit: 50 },
      }),
    });
    if (!res.ok) throw new Error(`plausible ${res.status}`);
    const data = (await res.json()) as { results: { dimensions: string[]; metrics: number[] }[] };
    return data.results.map((r) => ({ key: r.dimensions[0], count: r.metrics[0] }));
  };

  try {
    const [projects, whatsapp] = await Promise.all([query("Project Click", "project"), query("WhatsApp Click", "source")]);
    return json({ projects, whatsapp });
  } catch (e) {
    return json({ error: "upstream", detail: String(e) }, 502);
  }
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

export default insights;

export const config: Config = {
  path: "/api/insights",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
