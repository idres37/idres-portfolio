import { expect, test } from "@playwright/test";

test.describe("contact form", () => {
  test("shows inline errors and focuses the first invalid field", async ({ page }) => {
    await page.goto("/en/contact/");
    await page.getByTestId("submit").click();
    for (const f of ["name", "contact", "type", "details"]) await expect(page.getByTestId(`err-${f}`)).toBeVisible();
    await expect(page.locator("#cf-name")).toBeFocused();
    await expect(page.locator("#cf-name")).toHaveAttribute("aria-invalid", "true");

    await page.locator("#cf-name").fill("Ahmed");
    await page.locator("#cf-contact").fill("not a phone");
    await page.locator("#cf-details").fill("short");
    await page.getByTestId("submit").click();
    await expect(page.getByTestId("err-name")).toHaveCount(0);
    await expect(page.getByTestId("err-contact")).toBeVisible();
    await expect(page.getByTestId("err-details")).toBeVisible();
  });

  test("submits to Netlify Forms and shows the success state (Arabic)", async ({ page }) => {
    let body = "";
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().endsWith("/__forms.html")) body = r.postData() ?? "";
    });
    await page.goto("/ar/contact/");
    await page.locator("#cf-name").fill("أحمد");
    await page.locator("#cf-contact").fill("+218 91 234 5678");
    await page.locator("#cf-type").selectOption("reels");
    await page.locator("#cf-budget").selectOption("1000-3000");
    await page.locator("#cf-details").fill("أحتاج 8 ريلز شهرياً لمطعمي في بنغازي");
    await page.getByTestId("submit").click();

    await expect(page.getByTestId("form-success")).toBeVisible();
    const sent = new URLSearchParams(body);
    expect(sent.get("form-name")).toBe("contact");
    expect(sent.get("name")).toBe("أحمد");
    expect(sent.get("type")).toBe("reels");
    expect(sent.get("language")).toBe("ar");
    expect(sent.get("bot-field")).toBe("");
  });

  test("shows an error with a WhatsApp fallback when sending fails", async ({ page }) => {
    await page.route("**/__forms.html", (route) => route.fulfill({ status: 500, body: "fail" }));
    await page.goto("/en/contact/");
    await page.locator("#cf-name").fill("Sara");
    await page.locator("#cf-contact").fill("sara@example.com");
    await page.locator("#cf-type").selectOption("photography");
    await page.locator("#cf-details").fill("Product photos for 20 perfumes.");
    await page.getByTestId("submit").click();
    await expect(page.getByTestId("form-error")).toBeVisible();
  });

  test("is prefilled from the quote builder / package links", async ({ page }) => {
    await page.goto("/en/contact/?type=reels&budget=3000-6000&details=Reels%20Starter%20package&package=reels-starter");
    await expect(page.locator("#cf-type")).toHaveValue("reels");
    await expect(page.locator("#cf-budget")).toHaveValue("3000-6000");
    await expect(page.locator("#cf-details")).toHaveValue("Reels Starter package");
  });

  test("honeypot field is present but hidden from people", async ({ page }) => {
    await page.goto("/en/contact/");
    await expect(page.locator('input[name="bot-field"]')).toBeHidden();
  });
});
