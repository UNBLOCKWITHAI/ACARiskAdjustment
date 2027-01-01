import { expect, test, type Page } from "@playwright/test";

const errors = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", error => messages.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") messages.push(message.text());
  });
});

test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([]);
});

async function visit(page: Page, url = "/") {
  await page.goto(url);
  await expect(page.locator("[data-ready]")).toBeVisible();
  const recent = page.getByRole("list", { name: "Recent" });
  await expect(recent.getByRole("link")).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
}

const preview = (page: Page) => page.getByRole("button", { name: "Preview first 20 rows" });

for (const colorScheme of ["dark", "light"] as const) {
  test(`white backgrounds with ${colorScheme} preference`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await visit(page);
    const white = "rgb(255, 255, 255)";
    await expect(page.locator("body")).toHaveCSS("background-color", white);
    await expect(page.getByRole("textbox", { name: "Search files" })).toHaveCSS("background-color", white);
    for (const name of ["Type", "Month", "Review"]) {
      await expect(page.getByRole("combobox", { name })).toHaveCSS("background-color", white);
    }
    await page.getByRole("table").getByRole("link", { name: "enroll_oct.csv" }).click();
    await expect(preview(page)).toHaveCSS("background-color", white);
  });
}

test("Recent and preview work on IPv4 loopback", async ({ page }) => {
  await visit(page, "http://127.0.0.1:3000/?file=enroll_oct.csv");
  await preview(page).click();
  const dialog = page.getByRole("dialog", { name: "First 20 rows" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("tbody tr")).toHaveCount(20);
});

test("favicon serves the app icon", async ({ page }) => {
  await visit(page);
  const favicon = await page.request.get("/favicon.ico", { maxRedirects: 0 });
  expect(favicon.status()).toBe(200);
  expect(favicon.headers()["content-type"]).toContain("image/svg+xml");
  const icon = await page.request.get("/icon.svg");
  expect(await favicon.body()).toEqual(await icon.body());
});
