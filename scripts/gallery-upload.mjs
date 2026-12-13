#!/usr/bin/env node
/**
 * Upload (or update / delete) a private client gallery on the live site.
 *
 *   npm run gallery:upload -- private-galleries/ahmed-wedding.json
 *   npm run gallery:upload -- private-galleries/ahmed-wedding.json --delete
 *
 * The JSON file stays on YOUR computer (private-galleries/ is git-ignored). Put a plain "password" in it:
 * the server hashes it (HMAC with GALLERY_SECRET) and stores only the hash. Needs SITE_URL and
 * ADMIN_PASSWORD (the same value as on Cloudflare) in your shell or .env.local — see .env.example.
 */
import fs from "node:fs";
import path from "node:path";

// Tiny .env loader (no dependency)
for (const f of [".env.local", ".env"]) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"#]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run gallery:upload -- private-galleries/<id>.json   (add --delete to remove)");
  process.exit(1);
}
const site = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const admin = process.env.ADMIN_PASSWORD;
if (!site || !admin) {
  console.error("Set SITE_URL and ADMIN_PASSWORD (see .env.example).");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
const id = String(data.id || path.basename(file, ".json")).toLowerCase();
if (!/^[a-z0-9][a-z0-9-]{2,63}$/.test(id)) {
  console.error(`Invalid gallery id "${id}" — use lowercase letters, numbers and dashes (3–64 chars).`);
  process.exit(1);
}

const del = process.argv.includes("--delete");
if (!del) {
  if (!data.password || String(data.password).length < 8) {
    console.error('Add a "password" (8+ characters) to the JSON file.');
    process.exit(1);
  }
  if (!Array.isArray(data.items) || data.items.length === 0) {
    console.error('Add at least one item to "items".');
    process.exit(1);
  }
}

const res = await fetch(`${site}/api/admin/gallery`, {
  method: del ? "DELETE" : "PUT",
  headers: { Authorization: `Bearer ${admin}`, "Content-Type": "application/json" },
  body: JSON.stringify(del ? { id } : { ...data, id }),
});
const out = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`Failed (${res.status}): ${out.error || "unknown error"}`);
  process.exit(1);
}
if (del) console.log(`Deleted gallery "${id}".`);
else {
  console.log(`✓ Gallery "${id}" uploaded (${out.files} files).`);
  console.log(`  Link for the client:  ${site}/ar/client/${id}/   (send the password separately)`);
}
