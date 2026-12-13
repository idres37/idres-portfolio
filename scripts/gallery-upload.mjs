#!/usr/bin/env node
/**
 * Upload (or update) a private client gallery to Netlify Blobs.
 *
 *   npm run gallery:upload -- private-galleries/ahmed-wedding.json
 *
 * The JSON file stays on YOUR computer (private-galleries/ is git-ignored).
 * Put a plain "password" in it — this script hashes it (scrypt) and uploads
 * only the hash. Needs NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN (personal access
 * token from app.netlify.com → User settings → Applications) in your shell or .env.
 */
import fs from "node:fs";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { getStore } from "@netlify/blobs";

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
const { NETLIFY_SITE_ID: siteID, NETLIFY_AUTH_TOKEN: token } = process.env;
if (!siteID || !token) {
  console.error("Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN (see .env.example).");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
const id = String(data.id || path.basename(file, ".json")).toLowerCase();
if (!/^[a-z0-9][a-z0-9-]{2,63}$/.test(id)) {
  console.error(`Invalid gallery id "${id}" — use lowercase letters, numbers and dashes (3–64 chars).`);
  process.exit(1);
}

const store = getStore({ name: "galleries", siteID, token });

if (process.argv.includes("--delete")) {
  await store.delete(id);
  console.log(`Deleted gallery "${id}".`);
  process.exit(0);
}

let passwordHash = data.passwordHash;
if (data.password) {
  const N = 16384;
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(String(data.password).normalize("NFKC"), salt, 32, { N, r: 8, p: 1 }).toString("hex");
  passwordHash = `scrypt$${N}$${salt}$${hash}`;
}
if (!passwordHash) {
  console.error('Add a "password" to the JSON file.');
  process.exit(1);
}
if (!Array.isArray(data.items) || data.items.length === 0) {
  console.error('Add at least one item to "items".');
  process.exit(1);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { password, ...rest } = data;
await store.setJSON(id, { ...rest, id, passwordHash });
console.log(`✓ Gallery "${id}" uploaded (${data.items.length} files).`);
console.log(`  Link for the client:  https://YOUR-DOMAIN/ar/client/${id}/   (send the password separately)`);
