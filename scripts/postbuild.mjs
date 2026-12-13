#!/usr/bin/env node
/**
 * Post-export fixes for out/:
 *
 * 1. Next 16.5 static export writes per-segment prefetch payloads as nested
 *    folders (ar/about/__next.$d$locale/about/__PAGE__.txt) while the client
 *    router requests the dotted form (ar/about/__next.$d$locale.about.__PAGE__.txt).
 *    We add the dotted copies so client-side prefetch works on any static host.
 */
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "..", "out");
if (!fs.existsSync(OUT)) {
  console.error("postbuild: out/ not found — run next build first");
  process.exit(1);
}

let flattened = 0;
function walk(dir) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (!d.isDirectory()) continue;
    if (d.name.startsWith("__next.")) flatten(dir, p);
    else if (d.name !== "_next") walk(p);
  }
}
function flatten(pageDir, segDir) {
  const files = [];
  (function collect(dir) {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, d.name);
      if (d.isDirectory()) collect(p);
      else files.push(p);
    }
  })(segDir);
  for (const f of files) {
    const rel = path.relative(pageDir, f).split(path.sep).join(".");
    const target = path.join(pageDir, rel);
    if (!fs.existsSync(target)) {
      fs.copyFileSync(f, target);
      flattened++;
    }
  }
}
walk(OUT);
console.log(`postbuild: ${flattened} prefetch segment files flattened`);

/**
 * 2. Cloudflare Pages serves one root 404.html (with status 404) for every unknown URL.
 *    Write a small self-contained bilingual page that picks its language from the URL (/en/… → English).
 */
const notFound = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>404</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f4f4f5; color: #141416;
    font-family: system-ui, "Segoe UI", Tahoma, sans-serif; padding: 24px; box-sizing: border-box; }
  main { max-width: 520px; width: 100%; background: #fff; border-radius: 20px; padding: 40px 32px; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
  .code { font-size: 72px; font-weight: 700; margin: 0; line-height: 1; }
  h1 { font-size: 22px; margin: 16px 0 8px; }
  p { color: #808088; line-height: 1.7; margin: 0 0 24px; }
  a { display: inline-block; background: #141416; color: #fff; text-decoration: none; padding: 12px 22px; border-radius: 999px; font-weight: 600; }
  [data-l] { display: none; }
  html[lang="ar"] [data-l="ar"], html[lang="en"] [data-l="en"] { display: block; }
  html[lang="ar"] a[data-l="ar"], html[lang="en"] a[data-l="en"] { display: inline-block; }
</style>
</head>
<body>
<main>
  <p class="code">404</p>
  <h1 data-l="ar">الصفحة غير موجودة</h1><h1 data-l="en">Page not found</h1>
  <p data-l="ar">ربما تغيّر الرابط أو حُذفت الصفحة.</p><p data-l="en">The link may have changed or the page was removed.</p>
  <a data-l="ar" href="/ar/">العودة إلى الرئيسية</a><a data-l="en" href="/en/">Back to the home page</a>
</main>
<script>
  if (/^\\/en(\\/|$)/.test(location.pathname)) { document.documentElement.lang = "en"; document.documentElement.dir = "ltr"; }
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT, "404.html"), notFound);
console.log("postbuild: wrote bilingual out/404.html");
