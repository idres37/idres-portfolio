import { expect, test } from "@playwright/test";

test.describe("language & direction", () => {
  test("Arabic is the default, right-to-left", async ({ page }) => {
    await page.goto("/ar/");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("h1")).toBeVisible();
  });

  test("switching language keeps the page, query and flips dir", async ({ page }) => {
    await page.goto("/ar/work/saffron-kitchen-reels/?ref=ig#gallery");
    await page.getByTestId("lang-switch").click();
    await page.waitForURL("**/en/work/saffron-kitchen-reels/?ref=ig#gallery");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    await page.getByTestId("lang-switch").click();
    await page.waitForURL("**/ar/work/saffron-kitchen-reels/?ref=ig#gallery");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("every page has hreflang alternates and a canonical", async ({ page }) => {
    for (const path of ["/ar/", "/en/services/", "/ar/work/corniche-residences/"]) {
      await page.goto(path);
      await expect(page.locator('link[rel="alternate"][hreflang="ar-LY"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path.replace(/\//g, "\\/")}$`));
    }
  });

  test("bare domain redirects by browser language", async ({ request }) => {
    const en = await request.get("/", { headers: { "Accept-Language": "en-GB,en;q=0.9" }, maxRedirects: 0 });
    expect(en.headers().location).toBe("/en/");
    const ar = await request.get("/", { headers: { "Accept-Language": "ar-LY,ar;q=0.9" }, maxRedirects: 0 });
    expect(ar.headers().location).toBe("/ar/");
  });

  test("unknown pages show the localized 404", async ({ page }) => {
    const res = await page.goto("/en/this-does-not-exist/");
    expect(res?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});
