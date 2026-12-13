#!/usr/bin/env node
/**
 * Generates clearly-labelled PLACEHOLDER images into public/uploads.
 * Run once: `npm run placeholders`. Existing files are NOT overwritten
 * (pass --force to regenerate), so your real photos are safe.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const UP = path.join(ROOT, "public", "uploads");
const force = process.argv.includes("--force");

// Muted cinematic palettes: [shadow, mid, highlight]
const palettes = {
  amber: ["#1a1209", "#6b4320", "#e0a84f"],
  teal: ["#0b1416", "#1f4b52", "#d98a4e"],
  ember: ["#170b0a", "#6a2418", "#f0a061"],
  olive: ["#11130c", "#4b5230", "#c9b37a"],
  dusk: ["#100d16", "#3d2f52", "#d7a6a0"],
  sea: ["#0a1117", "#24465e", "#e7c49a"],
  stone: ["#121212", "#3b3833", "#cfc6b8"],
};

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function svg({ w, h, pal, label: rawLabel, sub = "", shape = "orbs" }) {
  const label = esc(rawLabel);
  const [a, b, c] = palettes[pal];
  const cx = (0.3 + rnd() * 0.4) * w;
  const cy = (0.3 + rnd() * 0.4) * h;
  const r = Math.max(w, h) * (0.45 + rnd() * 0.25);
  const fs1 = Math.round(Math.min(w, h) * 0.06);
  const fs2 = Math.round(Math.min(w, h) * 0.026);
  const shapes =
    shape === "lines"
      ? Array.from({ length: 7 }, (_, i) => {
          const y = h * (0.2 + i * 0.1);
          return `<line x1="0" y1="${y}" x2="${w}" y2="${y + h * 0.15 * (rnd() - 0.5)}" stroke="${c}" stroke-opacity="${0.05 + rnd() * 0.1}" stroke-width="${2 + rnd() * 6}"/>`;
        }).join("")
      : shape === "frame"
        ? `<rect x="${w * 0.25}" y="${h * 0.2}" width="${w * 0.5}" height="${h * 0.6}" rx="${w * 0.02}" fill="${b}" fill-opacity="0.5" stroke="${c}" stroke-opacity="0.35"/>
           <circle cx="${w * 0.5}" cy="${h * 0.5}" r="${Math.min(w, h) * 0.12}" fill="${c}" fill-opacity="0.35"/>`
        : Array.from({ length: 4 }, () => {
            const x = rnd() * w,
              y = rnd() * h,
              rr = Math.min(w, h) * (0.05 + rnd() * 0.18);
            return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${c}" fill-opacity="${0.06 + rnd() * 0.14}"/>`;
          }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="g" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${c}" stop-opacity="0.85"/>
      <stop offset="0.35" stop-color="${b}"/>
      <stop offset="1" stop-color="${a}"/>
    </radialGradient>
    <linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.55"/>
    </linearGradient>
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${Math.round(rnd() * 99)}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0"/></filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  ${shapes}
  <rect width="100%" height="100%" filter="url(#n)"/>
  <rect width="100%" height="100%" fill="url(#v)"/>
  <text x="${w / 2}" y="${h / 2}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="${fs1}" font-weight="600" fill="#f2efe9" fill-opacity="0.85">${label}</text>
  <text x="${w / 2}" y="${h / 2 + fs2 * 2.2}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="${fs2}" letter-spacing="3" fill="#f2efe9" fill-opacity="0.5">PLACEHOLDER${sub ? " · " + sub : ""}</text>
</svg>`;
}

async function make(rel, opts, post) {
  const out = path.join(UP, rel);
  if (!force && fs.existsSync(out)) return;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let img = sharp(Buffer.from(svg(opts)));
  if (post) img = post(img);
  await img.jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  console.log("  +", path.relative(ROOT, out));
}

const projects = [
  ["saffron-kitchen-reels", "ember", "Saffron Kitchen", 3, true],
  ["al-noor-clinic-brand-film", "sea", "Al-Noor Clinic", 3, false],
  ["corniche-residences", "teal", "Corniche Residences", 3, true],
  ["tannour-makers-documentary", "amber", "The Tannour Makers", 3, true],
  ["layla-omar-wedding-film", "dusk", "Layla & Omar", 2, false],
  ["atlas-coffee-identity", "olive", "Atlas Coffee", 3, false],
  ["oud-perfume-product", "amber", "Oud Perfume", 2, true],
  ["benghazi-book-fair-posters", "ember", "Book Fair", 2, false],
];

const shapes = ["orbs", "lines", "frame"];

console.log("Generating placeholders…");
for (const [slug, pal, label, n, ba] of projects) {
  await make(`projects/${slug}/cover.jpg`, { w: 1800, h: 1200, pal, label, sub: "cover" });
  for (let i = 1; i <= n; i++) {
    const portrait = i === 2;
    await make(`projects/${slug}/g${i}.jpg`, {
      w: portrait ? 1200 : 1800,
      h: portrait ? 1500 : 1200,
      pal,
      label,
      sub: `gallery ${i}`,
      shape: shapes[i % 3],
    });
  }
  if (ba) {
    const s = seed;
    await make(`projects/${slug}/ba-after.jpg`, { w: 1800, h: 1200, pal, label, sub: "after" });
    seed = s; // same composition for "before"
    await make(`projects/${slug}/ba-before.jpg`, { w: 1800, h: 1200, pal, label, sub: "before" }, (img) =>
      img.modulate({ saturation: 0.25, brightness: 0.85 }).linear(0.6, 40),
    );
  }
}

await make("site/showreel-poster.jpg", { w: 1920, h: 1080, pal: "amber", label: "Showreel 2026", sub: "hero poster" });
await make("site/portrait.jpg", { w: 1200, h: 1500, pal: "stone", label: "Idres", sub: "portrait", shape: "frame" });
await make("site/og-default.jpg", { w: 1200, h: 630, pal: "amber", label: "Idres Alsharif", sub: "og" });
for (let i = 1; i <= 3; i++) await make(`site/avatar-${i}.jpg`, { w: 400, h: 400, pal: ["dusk", "sea", "olive"][i - 1], label: "", sub: "" });

const gear = ["sony-a7iv", "sigma-24-70", "pavotube", "fc-120", "godox-v1", "rode-go2", "dji-air-3s"];
for (const g of gear) await make(`gear/${g}.jpg`, { w: 1200, h: 900, pal: "stone", label: g.replace(/-/g, " ").toUpperCase(), sub: "gear", shape: "frame" });

for (let i = 1; i <= 6; i++) await make(`instagram/ig-${i}.jpg`, { w: 1080, h: 1080, pal: Object.keys(palettes)[i % 7], label: `Post ${i}`, sub: "instagram" });
for (let i = 1; i <= 6; i++) await make(`reels/reel-${i}.jpg`, { w: 1080, h: 1920, pal: Object.keys(palettes)[(i + 2) % 7], label: `Reel ${i}`, sub: "9:16", shape: shapes[i % 3] });

await make("journal/reels-restaurants.jpg", { w: 1800, h: 1000, pal: "ember", label: "Restaurant reels", sub: "journal" });
await make("journal/bts-tannour.jpg", { w: 1800, h: 1000, pal: "amber", label: "Behind the scenes", sub: "journal" });

// Client logos as simple SVG wordmarks (replace with real logos, ideally monochrome SVG)
const clients = ["SAFFRON", "AL-NOOR", "CORNICHE", "ATLAS", "OUD HOUSE", "BOOK FAIR"];
fs.mkdirSync(path.join(UP, "clients"), { recursive: true });
clients.forEach((name, i) => {
  const out = path.join(UP, "clients", `client-${i + 1}.svg`);
  if (!force && fs.existsSync(out)) return;
  fs.writeFileSync(
    out,
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60" viewBox="0 0 200 60"><text x="100" y="38" text-anchor="middle" font-family="Georgia, serif" font-size="20" letter-spacing="4" fill="#EDEBE6">${name}</text></svg>\n`,
  );
  console.log("  +", path.relative(ROOT, out));
});

console.log("Done.");
