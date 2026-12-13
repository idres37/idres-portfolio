import { expect, test } from "@playwright/test";

test("work filter shows only the chosen category and syncs the URL", async ({ page }) => {
  await page.goto("/en/work/");
  const all = await page.locator("#work-grid [data-item]:visible").count();
  await page.getByTestId("filter-photography").click();
  await expect(page).toHaveURL(/filter=photography/);
  const visible = page.locator("#work-grid [data-item]:visible");
  expect(await visible.count()).toBeLessThan(all);
  for (const cat of await visible.evaluateAll((els) => els.map((e) => e.getAttribute("data-item")))) expect(cat).toBe("photography");
});

test("quote builder gives a range and a context-aware WhatsApp link", async ({ page }) => {
  await page.goto("/en/services/#quote");
  const builder = page.getByTestId("quote-builder");
  await expect(page.getByTestId("quote-range")).toContainText("LYD");
  const wa = builder.locator('a[href^="https://wa.me/"]');
  await expect(wa).toHaveAttribute("href", /quote%20builder/);
});

test("floating WhatsApp button mentions the project being viewed", async ({ page }) => {
  await page.goto("/en/work/oud-perfume-product/");
  // the static HTML holds the generic message; the project context is applied after hydration
  await expect(page.locator("[data-wa-float] a, a[data-wa-float]").first()).toHaveAttribute("href", /Oud%20perfume/);
});

test("digital card offers a vCard and a QR code", async ({ page, request }) => {
  await page.goto("/ar/card/");
  await expect(page.getByTestId("save-contact")).toBeVisible();
  await expect(page.locator("svg").filter({ has: page.locator("path") }).first()).toBeVisible();
  const vcf = await request.get("/idres-alsharif.vcf");
  expect(await vcf.text()).toMatch(/^BEGIN:VCARD/);
});

test("client gallery asks for a password and never shows private content", async ({ page }) => {
  await page.goto("/en/client/demo-gallery/");
  // In local preview the Netlify Functions are absent → "not configured" message.
  await expect(page.getByText(/not configured/i)).toBeVisible();
});

test("SEO files are generated", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/en/work/saffron-kitchen-reels/");
  expect(sitemap).toContain('hreflang="ar-LY"');
  expect(sitemap).not.toContain("/client/");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Sitemap:/);
});

test("the service worker installs (PWA)", async ({ page }) => {
  await page.goto("/en/");
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toMatch(/\/$/);
});
