import { expect, test } from "@playwright/test";

const rows = [
  ["enroll_nov Enrollment, Nov", "Due Dec 7 5:00 PM", "Expected", "Not received", "Overdue 7 days late", "", ""],
  ["med_nov_v3.csv Medical, Nov", "Dec 14 2:05 PM", "Revision, v3", "Failed step 4 of 5", "Failed In review, Dana Lee", "Column renamed", "Now mbr_id. Looks like the same IDs. Checking with IT."],
  ["med_nov_fix2.csv Medical, Nov", "Dec 11 9:12 AM", "Duplicate of v2", "Stopped at 2 of 5", "Not processed", "Sent by mistake", "Ignore this one."],
  ["med_nov_fix.csv Medical, Nov", "Dec 10 4:40 PM", "Revision, v2", "Failed step 4 of 5", "Failed Replaced by v3", "Wrong type or format", "Complete now. ID column still wrong, and amounts have $ signs."],
  ["rx_nov.csv Pharmacy, Nov", "Dec 7 9:02 AM", "New, v1", "Done", "Loaded 18,204 records", "", ""],
  ["med_nov.csv Medical, Nov", "Dec 7 8:47 AM", "New, v1", "Failed steps 3 and 4", "Failed Replaced by v2", "Cut off or incomplete", "Export stopped partway. Asked IT to rerun."],
  ["rx_oct_v2.csv Pharmacy, Oct", "Nov 9 10:30 AM", "Revision, v2", "Done", "Loaded 17,956 records", "", ""],
  ["rx_oct.csv Pharmacy, Oct", "Nov 6 3:18 PM", "New, v1", "Failed step 3 of 5", "Failed Resolved by v2", "Cut off or incomplete", "Upload dropped. Sending again."],
  ["med_oct.csv Medical, Oct", "Nov 5 11:20 AM", "New, v1", "Done", "Loaded 42,611 records", "", ""],
  ["enroll_oct.csv Enrollment, Oct", "Nov 4 8:15 AM", "New, v1", "Done", "Loaded 9,340 records", "", ""],
];

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("rowheader").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  expect(errors).toEqual([]);
});

for (const timezoneId of ["UTC", "Asia/Tokyo"]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });
    test("shows every file in order with the demo wall times", async ({ page }) => {
      const table = page.getByRole("table", { name: "Files" });
      await expect(table.getByRole("columnheader")).toHaveText([
        "File", "Received", "What it is", "Progress", "Result", "Reason", "Latest comment",
      ]);
      await expect(table.getByRole("rowheader")).toHaveCount(10);
      const body = table.locator("tbody tr");
      await expect(body).toHaveCount(10);
      for (const [index, expected] of rows.entries()) {
        await expect(body.nth(index).locator("th,td")).toHaveText(expected, { useInnerText: true });
      }
    });
  });
}

test("shows five progress states and their labels", async ({ page }) => {
  const done = "rgb(28, 138, 99)";
  const waiting = "rgb(223, 225, 229)";
  const failed = "rgb(201, 39, 27)";
  const stopped = "rgb(139, 144, 153)";
  for (const [index, colors] of [
    [0, [waiting, waiting, waiting, waiting, waiting]],
    [1, [done, done, done, failed, waiting]],
    [5, [done, done, failed, failed, waiting]],
    [4, [done, done, done, done, done]],
    [2, [done, stopped, waiting, waiting, waiting]],
  ] as const) {
    const row = page.getByRole("row").filter({ hasText: rows[index][0].split(" ")[0] });
    const progress = row.locator("td").nth(2);
    await expect(progress).toHaveText(rows[index][3]);
    expect(await progress.locator("span").evaluateAll(bars =>
      bars.map(bar => getComputedStyle(bar).backgroundColor))).toEqual(colors);
  }
});

test("uses the specified status words and colors", async ({ page }) => {
  for (const [word, background, foreground] of [
    ["Overdue", "rgb(255, 241, 201)", "rgb(111, 74, 0)"],
    ["Failed", "rgb(253, 232, 230)", "rgb(161, 26, 16)"],
    ["Loaded", "rgb(220, 243, 232)", "rgb(10, 92, 66)"],
    ["Not processed", "rgb(236, 238, 241)", "rgb(71, 75, 82)"],
  ]) {
    const badge = page.getByText(word, { exact: true }).first();
    await expect(badge).toBeVisible();
    await expect(badge).toHaveCSS("background-color", background);
    await expect(badge).toHaveCSS("color", foreground);
  }
});

for (const width of [1440, 1280]) {
  test(`limits horizontal scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const container = page.locator('[data-slot="table-container"]');
    expect(await container.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(width === 1280);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("links to a working page icon", async ({ page }) => {
  const icon = page.locator('link[rel="icon"]').first();
  await expect(icon).toHaveAttribute("href", /\S/);
  const url = await icon.evaluate((link: HTMLLinkElement) => link.href);
  expect((await page.request.get(url)).status()).toBe(200);
});

test("shows the keyboard outline on the first file and scrolls the table at 1280px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const container = page.locator('[data-slot="table-container"]');
  await expect(page.getByRole("tab").first()).toHaveAttribute("tabindex", "0");
  await page.getByRole("link", { name: "Files", exact: true }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const first = page.getByRole("table").getByRole("link").first();
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline-style", "solid");
  await expect(first).toHaveCSS("outline-color", "rgb(255, 105, 0)");
  await expect(first).toHaveCSS("outline-width", "3px");
  await expect(first).toHaveCSS("outline-offset", "2px");
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => container.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
});
