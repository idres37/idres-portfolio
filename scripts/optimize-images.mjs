#!/usr/bin/env node
/**
 * Build-time image pipeline (static export has no image server).
 *  public/uploads/**.{jpg,jpeg,png,webp}  →  public/_img/**-{w}.{avif,webp,jpg}
 *  + src/generated/images.json  (dimensions, widths, tiny blur preview)
 *
 * Every output name carries a hash of the source file's content
 * (portrait.3fa9c1d2-960.avif), so replacing a photo — even under the same file
 * name — always produces new URLs. That makes the year-long immutable caching
 * (and the service worker) safe: an old cached copy can never be shown for a new photo.
 * Incremental: files are only re-encoded when their hash-named output is missing;
 * outputs that no source refers to any more are deleted.
 * Runs automatically before `dev` and `build`.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "public", "uploads");
const OUT = path.join(ROOT, "public", "_img");
const MANIFEST = path.join(ROOT, "src", "generated", "images.json");
const WIDTHS = [480, 960, 1600];
const FORMATS = [
  ["avif", (s) => s.avif({ quality: 52, effort: 3 })],
  ["webp", (s) => s.webp({ quality: 74 })],
  ["jpg", (s) => s.jpeg({ quality: 78, mozjpeg: true, progressive: true })],
];

function walk(dir, pattern = /\.(jpe?g|png|webp)$/i) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p, pattern) : pattern.test(d.name) ? [p] : [];
  });
}

const prev = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const manifest = {};
let encoded = 0;
const expected = new Set();
const started = Date.now();
const files = walk(SRC);

await Promise.all(
  Array.from({ length: 4 }, async (_, worker) => {
    for (let i = worker; i < files.length; i += 4) {
      const file = files[i];
      const rel = path.relative(SRC, file).split(path.sep).join("/");
      const key = `/uploads/${rel}`;
      const base = rel.replace(/\.[^.]+$/, "");
      const hash = crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
      const stem = `${base}.${hash}`;
      const meta = await sharp(file).metadata();
      const width = meta.autoOrient?.width ?? meta.width;
      const height = meta.autoOrient?.height ?? meta.height;
      const widths = [...new Set(WIDTHS.filter((w) => w < width).concat(Math.min(width, 2000)))].sort((a, b) => a - b);

      for (const w of widths) {
        for (const [ext, enc] of FORMATS) {
          const out = path.join(OUT, `${stem}-${w}.${ext}`);
          expected.add(path.resolve(out));
          if (fs.existsSync(out)) continue;
          fs.mkdirSync(path.dirname(out), { recursive: true });
          await enc(sharp(file).rotate().resize({ width: w, withoutEnlargement: true })).toFile(out);
          encoded++;
        }
      }

      let blur = prev[key]?.hash === hash ? prev[key].blur : null;
      if (!blur) {
        const buf = await sharp(file).rotate().resize(16).webp({ quality: 40 }).toBuffer();
        blur = `data:image/webp;base64,${buf.toString("base64")}`;
      }
      manifest[key] = { w: width, h: height, widths, base: `/_img/${stem}`, blur, hash };
    }
  }),
);

// Drop outputs of earlier versions of a photo (and of deleted photos).
let removed = 0;
for (const out of walk(OUT, /\.(avif|webp|jpe?g)$/i)) {
  if (!expected.has(path.resolve(out))) { fs.unlinkSync(out); removed++; }
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(sorted, null, 1));
console.log(`images: ${files.length} sources, ${encoded} new encodes, ${removed} stale removed, in ${((Date.now() - started) / 1000).toFixed(1)}s`);
