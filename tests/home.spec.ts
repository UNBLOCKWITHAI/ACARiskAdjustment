import { expect, test } from "@playwright/test";

test("shows the File History heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", {
    name: "File History",
    exact: true,
    level: 1,
  })).toBeVisible();
  await expect(page.locator("[data-ready]")).toBeVisible();
  const menu = page.getByRole("navigation");
  await expect(menu.getByRole("listitem")).toHaveText([
    "Files", "Reviews1", "Schedule1", "Schemas", "med_nov_v3.csv", "rx_nov.csv", "Settings",
  ]);
  await expect(menu.locator('[aria-current="page"]')).toHaveText(["Files"]);
  await expect(menu.locator("[data-active]")).toHaveText(["Files"]);
  const disabled = menu.getByRole("button");
  await expect(disabled).toHaveCount(4);
  for (const item of await disabled.all()) {
    await expect(item).toBeDisabled();
    await item.click({ force: true });
    await item.press("Enter");
    await expect(page).toHaveURL("/");
    await expect(menu.locator('[aria-current="page"]')).toHaveText(["Files"]);
  }
  await page.keyboard.press("Control+b");
  await expect(menu).toBeVisible();
});

test("uses Inter on the body and outlines Files on keyboard focus", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("font-family", /^["']?Inter["']?(?:,|$)/);
  await page.keyboard.press("Tab");
  const files = page.getByRole("link", { name: "Files", exact: true });
  await expect(files).toBeFocused();
  await expect(files).toHaveCSS("outline-style", "solid");
  await expect(files).toHaveCSS("outline-width", "3px");
});

for (const width of [1280, 1440]) {
  test(`keeps the layout within ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('[data-slot="sidebar"]')).toHaveCSS("width", "216px");
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
