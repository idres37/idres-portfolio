#!/usr/bin/env node
/**
 * Minimal static server for the `out/` folder that mimics Cloudflare Pages:
 *  - /path/ → /path/index.html
 *  - "/"   → 302 to /ar/ (or /en/ if Accept-Language prefers English)
 *  - POST /api/contact → 200 (stand-in for the contact Pages Function in local tests)
 *  - unknown /ar/* or /en/* → that locale's 404 page
 * Usage: npm run preview  [PORT=3100]
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "out");
const PORT = Number(process.env.PORT || 3100);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".xml": "application/xml",
  ".vcf": "text/vcard; charset=utf-8",
  ".pdf": "application/pdf",
  ".yml": "text/yaml",
  ".rsc": "text/x-component",
};

function send(res, file, status = 200) {
  res.writeHead(status, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    let p = decodeURIComponent(url.pathname);

    if (req.method === "POST") {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        if (p === "/api/contact" && body.includes("name=")) {
          res.writeHead(200, { "Content-Type": "text/plain" });
          res.end("ok");
        } else if (p.startsWith("/api/")) {
          res.writeHead(503, { "Content-Type": "application/json" });
          res.end('{"error":"functions not available in local preview"}');
        } else {
          res.writeHead(404);
          res.end();
        }
      });
      return;
    }

    if (p === "/") {
      const en = /^en\b/i.test(req.headers["accept-language"] || "");
      res.writeHead(302, { Location: en ? "/en/" : "/ar/" });
      return res.end();
    }

    let file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end();
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!p.endsWith("/")) {
        res.writeHead(301, { Location: p + "/" + url.search });
        return res.end();
      }
      file = path.join(file, "index.html");
    } else if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";

    if (fs.existsSync(file) && fs.statSync(file).isFile()) return send(res, file);

    // mirrors functions/[locale]/client (private gallery pages)
    const gal = p.match(/^\/(ar|en)\/client\/[^/]+\/?$/);
    if (gal) return send(res, path.join(ROOT, gal[1], "client", "index.html"));
    // the APIs aren't available locally (Pages Functions) — answer like an unconfigured deploy
    if (p.startsWith("/api/")) {
      res.writeHead(503, { "Content-Type": "application/json" });
      return res.end('{"error":"functions not available in local preview — use `npm run dev:functions`"}');
    }

    const locale = p.startsWith("/en") ? "en" : p.startsWith("/ar") ? "ar" : null;
    const notFound = locale ? path.join(ROOT, locale, "lost", "index.html") : path.join(ROOT, "404.html");
    if (fs.existsSync(notFound)) return send(res, notFound, 404);
    res.writeHead(404);
    res.end("Not found");
  })
  .listen(PORT, () => console.log(`Serving out/ on http://localhost:${PORT}`));
