import type { Ctx } from "../_lib";
import { json } from "../_lib";

/**
 * Decap CMS login WITHOUT a client secret: GitHub's OAuth "device flow".
 * The GitHub OAuth app only needs "Enable Device Flow" ticked; the Worker relays two calls to GitHub
 * (GitHub's endpoints do not allow browser CORS) and never stores anything.
 *
 *   POST /api/auth/device        → { user_code, verification_uri, device_code, interval, expires_in }
 *   POST /api/auth/device/token  { device_code } → { access_token } | { error }
 *
 * The page that drives it is served by /api/auth (see auth.ts) when GITHUB_CLIENT_SECRET is not set.
 */

const SCOPES = new Set(["repo", "public_repo", "user", "user:email", "read:user"]);
const UA = { "User-Agent": "idres-portfolio-cms", Accept: "application/json", "Content-Type": "application/json" };

export function deviceScope(raw: string | null) {
  const asked = (raw ?? "public_repo").split(/[\s,]+/).filter((s) => SCOPES.has(s));
  return (asked.length ? asked : ["public_repo"]).join(" ");
}

export const onRequestPostStart = async ({ request, env }: Ctx) => {
  if (!env.GITHUB_CLIENT_ID) return json({ error: "not_configured" }, 503);
  const body = (await request.json().catch(() => ({}))) as { scope?: string };
  const res = await fetch("https://github.com/login/device/code", {
    method: "POST",
    headers: UA,
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, scope: deviceScope(body.scope ?? null) }),
  }).catch(() => null);
  const data = (await res?.json().catch(() => null)) as Record<string, unknown> | null;
  if (!data || typeof data.device_code !== "string") return json({ error: String(data?.error ?? "github_unreachable") }, 502);
  return json({
    device_code: data.device_code,
    user_code: data.user_code,
    verification_uri: data.verification_uri,
    interval: data.interval,
    expires_in: data.expires_in,
  });
};

export const onRequestPostToken = async ({ request, env }: Ctx) => {
  if (!env.GITHUB_CLIENT_ID) return json({ error: "not_configured" }, 503);
  const body = (await request.json().catch(() => ({}))) as { device_code?: unknown };
  const deviceCode = typeof body.device_code === "string" ? body.device_code : "";
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(deviceCode)) return json({ error: "invalid" }, 400);
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: UA,
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      device_code: deviceCode,
      grant_type: "urn:ietf:params:oauth:grant-type:device_code",
    }),
  }).catch(() => null);
  const data = (await res?.json().catch(() => null)) as { access_token?: string; error?: string; interval?: number } | null;
  if (data?.access_token) return json({ access_token: data.access_token });
  return json({ error: data?.error ?? "github_unreachable", interval: data?.interval });
};

/** The popup page Decap opens at /api/auth: shows the code, waits for GitHub, then hands the token to /admin/. */
export function devicePage(scope: string) {
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>تسجيل الدخول · Sign in</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f4f5;color:#141416;font:16px/1.6 system-ui,"Segoe UI",Tahoma,sans-serif}
  main{background:#fff;border-radius:24px;padding:32px 28px;max-width:420px;width:calc(100% - 32px);box-shadow:0 1px 2px rgba(0,0,0,.06);text-align:center}
  h1{font-size:20px;margin:0 0 4px}
  p{margin:6px 0;color:#55555c}
  .en{direction:ltr;font-size:14px;color:#77777e}
  .code{font:700 34px/1.2 ui-monospace,Consolas,monospace;letter-spacing:4px;direction:ltr;margin:20px 0 8px;user-select:all}
  button{appearance:none;border:0;border-radius:999px;background:#141416;color:#fff;font:600 16px system-ui,sans-serif;padding:14px 22px;cursor:pointer;width:100%;margin-top:12px}
  button:focus-visible{outline:3px solid #8a8a92;outline-offset:2px}
  .status{margin-top:16px;font-size:14px}
  .err{color:#b42318}
</style>
<main>
  <h1>تسجيل الدخول إلى لوحة التحكم</h1>
  <p class="en">Sign in to the dashboard</p>
  <div id="box"><p>جارٍ التحضير… <span class="en">Preparing…</span></p></div>
  <p id="status" class="status" role="status" aria-live="polite"></p>
</main>
<script nonce="${nonce}">
(function () {
  var scope = ${JSON.stringify(scope).replace(/</g, "\\u003c")};
  var box = document.getElementById("box"), status = document.getElementById("status");
  function say(ar, en, bad) { status.className = "status" + (bad ? " err" : ""); status.innerHTML = ""; status.append(ar, document.createElement("br")); var s = document.createElement("span"); s.className = "en"; s.textContent = en; status.append(s); }
  function post(path, data) { return fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(function (r) { return r.json(); }); }

  function handOver(token) {
    var message = "authorization:github:success:" + JSON.stringify({ token: token, provider: "github" });
    if (!window.opener) { say("تم الدخول. افتح لوحة التحكم من جديد.", "Signed in. Open the dashboard again.", false); return; }
    function receive(e) {
      if (e.origin !== window.location.origin) return;
      window.opener.postMessage(message, e.origin);
      window.removeEventListener("message", receive, false);
      say("تم الدخول ✓", "Signed in ✓", false);
      setTimeout(function () { window.close(); }, 400);
    }
    window.addEventListener("message", receive, false);
    window.opener.postMessage("authorizing:github", window.location.origin);
  }

  post("/api/auth/device", { scope: scope }).then(function (d) {
    if (!d.user_code) { say("تعذّر الاتصال بـ GitHub. أغلق النافذة وحاول مجدداً.", "Could not reach GitHub. Close this window and try again.", true); return; }
    box.innerHTML = "";
    var p1 = document.createElement("p"); p1.textContent = "1. انسخ هذا الرمز:"; box.append(p1);
    var code = document.createElement("div"); code.className = "code"; code.textContent = d.user_code; box.append(code);
    var btn = document.createElement("button"); btn.type = "button"; btn.textContent = "انسخ الرمز وافتح GitHub · Copy & open GitHub"; box.append(btn);
    var p2 = document.createElement("p"); p2.textContent = "2. الصقه في صفحة GitHub واضغط Continue ثم Authorize."; box.append(p2);
    var p3 = document.createElement("p"); p3.className = "en"; p3.textContent = "Paste it on GitHub, press Continue, then Authorize. This window finishes by itself."; box.append(p3);
    btn.addEventListener("click", function () {
      try { navigator.clipboard.writeText(d.user_code); } catch (e) {}
      window.open(d.verification_uri || "https://github.com/login/device", "_blank", "noopener");
      say("بانتظار موافقتك في GitHub…", "Waiting for you on GitHub…", false);
    });

    var wait = Math.max(5, Number(d.interval) || 5) * 1000, deadline = Date.now() + (Number(d.expires_in) || 900) * 1000;
    (function poll() {
      if (Date.now() > deadline) { say("انتهت صلاحية الرمز. أغلق النافذة وحاول مجدداً.", "The code expired. Close this window and try again.", true); return; }
      setTimeout(function () {
        post("/api/auth/device/token", { device_code: d.device_code }).then(function (t) {
          if (t.access_token) { box.innerHTML = ""; handOver(t.access_token); return; }
          if (t.error === "slow_down") wait += 5000;
          if (t.error === "access_denied") { say("تم رفض الدخول في GitHub.", "Access was denied on GitHub.", true); return; }
          if (t.error === "expired_token") { say("انتهت صلاحية الرمز. أغلق النافذة وحاول مجدداً.", "The code expired. Close this window and try again.", true); return; }
          poll();
        }, function () { poll(); });
      }, wait);
    })();
  }, function () { say("تعذّر الاتصال. تحقق من الإنترنت وحاول مجدداً.", "Network error. Check your connection and try again.", true); });
})();
</script></html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  });
}
