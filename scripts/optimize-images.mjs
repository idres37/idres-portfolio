#!/usr/bin/env node
/**
 * Build-time image pipeline (static export has no image server).
 *  public/uploads/**.{jpg,jpeg,png,webp}  →  public/_img/**-{w}.{avif,webp,jpg}
 *  + src/generated/images.json  (dimensions, widths, tiny blur preview)
 *
 * Incremental: files are only re-encoded when the source is newer.
 * Runs automatically before `dev` and `build`.
 */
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

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : /\.(jpe?g|png|webp)$/i.test(d.name) ? [p] : [];
  });
}

const prev = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const manifest = {};
let encoded = 0;
const started = Date.now();
const files = walk(SRC);

await Promise.all(
  Array.from({ length: 4 }, async (_, worker) => {
    for (let i = worker; i < files.length; i += 4) {
      const file = files[i];
      const rel = path.relative(SRC, file).split(path.sep).join("/");
      const key = `/uploads/${rel}`;
      const base = rel.replace(/\.[^.]+$/, "");
      const srcStat = fs.statSync(file);
      const meta = await sharp(file).metadata();
      const width = meta.autoOrient?.width ?? meta.width;
      const height = meta.autoOrient?.height ?? meta.height;
      const widths = [...new Set(WIDTHS.filter((w) => w < width).concat(Math.min(width, 2000)))].sort((a, b) => a - b);

      for (const w of widths) {
        for (const [ext, enc] of FORMATS) {
          const out = path.join(OUT, `${base}-${w}.${ext}`);
          if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= srcStat.mtimeMs) continue;
          fs.mkdirSync(path.dirname(out), { recursive: true });
          await enc(sharp(file).rotate().resize({ width: w, withoutEnlargement: true })).toFile(out);
          encoded++;
        }
      }

      let blur = prev[key]?.mtime === srcStat.mtimeMs ? prev[key].blur : null;
      if (!blur) {
        const buf = await sharp(file).rotate().resize(16).webp({ quality: 40 }).toBuffer();
        blur = `data:image/webp;base64,${buf.toString("base64")}`;
      }
      manifest[key] = { w: width, h: height, widths, base: `/_img/${base}`, blur, mtime: srcStat.mtimeMs };
    }
  }),
);

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(sorted, null, 1));
console.log(`images: ${files.length} sources, ${encoded} new encodes in ${((Date.now() - started) / 1000).toFixed(1)}s`);
