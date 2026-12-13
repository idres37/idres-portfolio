import { safeEqual } from "../../src/lib/gallery-auth";
import { hit, isThrottled, json, type Ctx } from "../_lib";

/**
 * POST /api/insights { password } → which projects get the most clicks (last 30 days).
 * Proxies Plausible's Stats API v2 so the API key never reaches the browser.
 * Env: ADMIN_PASSWORD, PLAUSIBLE_API_KEY, NEXT_PUBLIC_PLAUSIBLE_DOMAIN (site id),
 *      optional PLAUSIBLE_API_HOST (self-hosted Plausible).
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const admin = env.ADMIN_PASSWORD ?? "";
  const key = env.PLAUSIBLE_API_KEY ?? "";
  const site = env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "";
  if (!admin || !key || !site) return json({ error: "not_configured" }, 503);
  if (await isThrottled(env, request, "insights", 10)) return json({ error: "too_many" }, 429);

  let password = "";
  try {
    password = String(((await request.json()) as { password?: string }).password ?? "");
  } catch {}
  if (!(await safeEqual(password, admin))) {
    await hit(env, request, "insights");
    return json({ error: "unauthorized" }, 401);
  }

  const host = env.PLAUSIBLE_API_HOST || "https://plausible.io";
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
