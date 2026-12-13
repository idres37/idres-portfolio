/**
 * Prints the /en/cv/ page to public/cv/idres-alsharif-cv.pdf with Playwright's Chromium.
 *   npm run build && npm run cv:pdf      (uses the static export in ./out)
 * Pass --locale ar to print the Arabic CV to public/cv/idres-alsharif-cv-ar.pdf.
 * Uses the Microsoft Edge installed on Windows (PW_CHANNEL=chrome to use Chrome; =chromium after `npx playwright install chromium`).
 */
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const locale = process.argv.includes("--locale") ? process.argv[process.argv.indexOf("--locale") + 1] : "en";
const out = `public/cv/idres-alsharif-cv${locale === "en" ? "" : `-${locale}`}.pdf`;
const port = 3199;

const server = spawn(process.execPath, ["scripts/serve-out.mjs"], { env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
try {
  await new Promise((r) => setTimeout(r, 800));
  const channel = process.env.PW_CHANNEL ?? "msedge";
  const browser = await chromium.launch(channel === "chromium" ? {} : { channel });
  const page = await browser.newPage();
  await page.goto(`http://localhost:${port}/${locale}/cv/`, { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  await mkdir("public/cv", { recursive: true });
  await page.pdf({ path: out, format: "A4", printBackground: false, margin: { top: "14mm", bottom: "14mm", left: "14mm", right: "14mm" } });
  await browser.close();
  console.log(`✓ ${out}`);
} finally {
  server.kill();
}
