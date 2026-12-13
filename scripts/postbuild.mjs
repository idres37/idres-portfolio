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
