import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests run against the static export (./out) served like Netlify by scripts/serve-out.mjs.
 *   npm run build && npm run test:e2e
 * Browser: the Microsoft Edge already installed on Windows (no download needed).
 * Override with PW_CHANNEL=chrome, or PW_CHANNEL=chromium after `npx playwright install chromium` (CI).
 */
const channel = process.env.PW_CHANNEL ?? "msedge";
const PORT = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    ...(channel === "chromium" ? {} : { channel }),
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"], ...(channel === "chromium" ? {} : { channel }) } },
    { name: "desktop", use: { viewport: { width: 1366, height: 860 } } },
  ],
  webServer: {
    command: "node scripts/serve-out.mjs",
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}/ar/`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
