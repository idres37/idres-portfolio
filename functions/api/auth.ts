import type { Ctx } from "../_lib";
import { devicePage, deviceScope } from "./auth-device";

const SCOPES = new Set(["repo", "public_repo", "user", "user:email", "read:user"]);

/**
 * Decap CMS login, step 1: GET /api/auth?provider=github&scope=… → redirect to GitHub.
 * Env: GITHUB_CLIENT_ID (GitHub OAuth app). With GITHUB_CLIENT_SECRET set, the classic web flow is used
 * (redirect to GitHub → /api/callback). Without it, the popup runs GitHub's device flow instead
 * (auth-device.ts), which needs no secret — only "Enable Device Flow" ticked in the OAuth app.
 */
export const onRequestGet = ({ request, env }: Ctx) => {
  if (!env.GITHUB_CLIENT_ID) return new Response("OAuth is not configured", { status: 503 });

  const url = new URL(request.url);
  if (!env.GITHUB_CLIENT_SECRET) return devicePage(deviceScope(url.searchParams.get("scope")));
  const asked = (url.searchParams.get("scope") ?? "public_repo,user").split(/[\s,]+/).filter((s) => SCOPES.has(s));
  const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

  const gh = new URL("https://github.com/login/oauth/authorize");
  gh.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  gh.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  gh.searchParams.set("scope", (asked.length ? asked : ["public_repo", "user"]).join(" "));
  gh.searchParams.set("state", state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: gh.toString(),
      "Set-Cookie": `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "Cache-Control": "no-store",
    },
  });
};
