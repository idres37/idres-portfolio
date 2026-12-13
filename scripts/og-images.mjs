#!/usr/bin/env node
/**
 * Generates 1200×630 Open Graph images:
 *   public/og/<project-slug>.jpg  (cover + title + category)
 *   public/og/default.jpg         (site-wide)
 * plus PWA / favicon PNGs from public/icons/icon.svg.
 *
 * OG text is English (Latin) on purpose: social crawlers' image renderers
 * and server font stacks handle it reliably; Arabic titles still go in og:title.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "og");
const W = 1200;
const H = 630;
fs.mkdirSync(OUT, { recursive: true });

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const cats = { photography: "Photography", video: "Video", reels: "Reels & Social", branding: "Branding", design: "Graphic Design" };

function wrap(text, max = 30) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

function overlay(title, kicker) {
  const lines = wrap(title);
  const fs1 = 62;
  const startY = H - 90 - (lines.length - 1) * fs1 * 1.12;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.15" stop-color="#0e0e10" stop-opacity="0.15"/>
      <stop offset="1" stop-color="#0e0e10" stop-opacity="0.95"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="64" y="64" width="56" height="5" fill="#ffffff"/>
    <text x="64" y="112" font-family="Segoe UI, DejaVu Sans, Helvetica, Arial, sans-serif" font-size="26" letter-spacing="3" fill="#edebe6" fill-opacity="0.75">${esc(kicker.toUpperCase())}</text>
    ${lines
      .map(
        (l, i) =>
          `<text x="64" y="${startY + i * fs1 * 1.12}" font-family="Segoe UI, DejaVu Sans, Helvetica, Arial, sans-serif" font-size="${fs1}" font-weight="600" fill="#edebe6">${esc(l)}</text>`,
      )
      .join("")}
    <text x="64" y="${H - 44}" font-family="Segoe UI, DejaVu Sans, Helvetica, Arial, sans-serif" font-size="24" fill="#ffffff">Idres Alsharif · Benghazi, Libya</text>
  </svg>`);
}

async function og(file, coverPath, title, kicker) {
  const base = fs.existsSync(coverPath)
    ? sharp(coverPath).resize(W, H, { fit: "cover", position: "attention" })
    : sharp({ create: { width: W, height: H, channels: 3, background: "#0e0e10" } });
  await base
    .composite([{ input: overlay(title, kicker) }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT, file));
}

const projDir = path.join(ROOT, "content", "projects");
let n = 0;
for (const f of fs.readdirSync(projDir).filter((x) => x.endsWith(".json"))) {
  const data = JSON.parse(fs.readFileSync(path.join(projDir, f), "utf8"));
  const cover = path.join(ROOT, "public", data.cover);
  await og(f.replace(/\.json$/, ".jpg"), cover, data.en.title, `${cats[data.category] ?? data.category} · ${data.year}`);
  n++;
}
await og("default.jpg", path.join(ROOT, "public", "uploads", "site", "showreel-poster.jpg"), "Photography, video & reels that make businesses seen", "Photographer · Videographer · Designer");

// Icons
const ICON = path.join(ROOT, "public", "icons", "icon.svg");
const svg = fs.readFileSync(ICON);
const icons = [
  ["icon-192.png", 192, 0],
  ["icon-512.png", 512, 0],
  ["apple-touch-icon.png", 180, 0],
  ["favicon-32.png", 32, 0],
  ["icon-maskable-512.png", 512, 0.12],
];
for (const [name, size, pad] of icons) {
  const inner = Math.round(size * (1 - pad * 2));
  const img = await sharp(svg, { density: 384 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: "#141416" } })
    .composite([{ input: img, gravity: "center" }])
    .png()
    .toFile(path.join(ROOT, "public", "icons", name));
}
console.log(`og: ${n} project images + default; ${icons.length} icons`);
