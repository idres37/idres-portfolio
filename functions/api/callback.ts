import { readCookie } from "../../src/lib/gallery-auth";
import type { Ctx } from "../_lib";

function page(status: "success" | "error", payload: Record<string, string>) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  // The popup answers Decap's handshake and hands the token ONLY to this same origin (the /admin/ page).
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title><body><p>Signing in…</p><script>
(function () {
  var message = ${JSON.stringify(message).replace(/</g, "\\u003c")};
  function receive(e) {
    if (e.origin !== window.location.origin) return;
    window.opener.postMessage(message, e.origin);
    window.removeEventListener("message", receive, false);
    setTimeout(function () { window.close(); }, 300);
  }
  window.addEventListener("message", receive, false);
  if (window.opener) window.opener.postMessage("authorizing:github", window.location.origin);
})();
</script></body>`;
  return new Response(html, {
    status: status === "success" ? 200 : 400,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    },
  });
}

/** Decap CMS login, step 2: GitHub redirects here with ?code&state; we swap the code for a token. */
export const onRequestGet = async ({ request, env }: Ctx) => {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return new Response("OAuth is not configured", { status: 503 });

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expected = readCookie(request.headers.get("cookie"), "oauth_state");
  if (!code || !state || !expected || state !== expected) return page("error", { message: "Invalid or expired login attempt. Close this window and try again." });

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "idres-portfolio-cms" },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${url.origin}/api/callback` }),
  }).catch(() => null);
  const data = (await res?.json().catch(() => null)) as { access_token?: string; error_description?: string } | null;
  if (!data?.access_token) return page("error", { message: data?.error_description ?? "GitHub did not return a token." });
  return page("success", { token: data.access_token, provider: "github" });
};
