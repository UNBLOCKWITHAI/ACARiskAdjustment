import { expect, test } from "@playwright/test";

test("shows the File History heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", {
    name: "File History",
    exact: true,
    level: 1,
  })).toBeVisible();
  await expect(page.locator("body")).toHaveText("File History", { useInnerText: true });
});
