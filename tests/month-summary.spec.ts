import { expect, test } from "@playwright/test";

const title = "November: 1 of 3 files ready";
const parts = [
  ["Medical", "Failed", "Version 3 stopped at the layout check", "In review with Dana Lee"],
  ["Enrollment", "Overdue", "Expected Dec 7, 5:00 PM", "Nothing received, 7 days late"],
  ["Pharmacy", "Loaded", "18,204 records", "Loaded Dec 7, first version"],
];

for (const width of [1440, 1280]) {
  test.describe(`November summary at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 }, timezoneId: width === 1280 ? "Asia/Tokyo" : "UTC" });

    test("shows the ordered summary without clipping or browser errors", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 2 })).toHaveText([title]);
      const summary = page.getByRole("region", { name: title, exact: true });
      await expect(summary.getByText("Submission deadline Dec 18, 4 days left", { exact: true })).toBeVisible();
      const items = summary.getByRole("listitem");
      await expect(items).toHaveCount(parts.length);
      for (const [index, lines] of parts.entries()) {
        await expect(items.nth(index).locator("strong, [data-slot=badge], p")).toHaveText(lines);
      }
      await page.evaluate(() => document.fonts.ready);
      expect(await summary.evaluate(el => [el, ...el.querySelectorAll("*")].every(node =>
        node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight
      ))).toBe(true);
      const bottom = await summary.evaluate(el => el.getBoundingClientRect().bottom);
      const top = await page.getByRole("tablist", { name: "Files by result" }).evaluate(el => el.getBoundingClientRect().top);
      expect(top - bottom).toBe(24);
      expect(errors).toEqual([]);
    });
  });
}
