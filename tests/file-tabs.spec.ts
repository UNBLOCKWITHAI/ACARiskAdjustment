import { expect, test, type Locator } from "@playwright/test";

const labels = ["All 10", "Failed 4", "Overdue 1", "Loaded 4", "Not processed 1"];
const all = [
  "enroll_nov", "med_nov_v3.csv", "med_nov_fix2.csv", "med_nov_fix.csv", "rx_nov.csv",
  "med_nov.csv", "rx_oct_v2.csv", "rx_oct.csv", "med_oct.csv", "enroll_oct.csv",
];
const expected = [
  all,
  ["med_nov_v3.csv", "med_nov_fix.csv", "med_nov.csv", "rx_oct.csv"],
  ["enroll_nov"],
  ["rx_nov.csv", "rx_oct_v2.csv", "med_oct.csv", "enroll_oct.csv"],
  ["med_nov_fix2.csv"],
];

test("filters in order without changing counts or the summary", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  const list = page.getByRole("tablist", { name: "Files by result" });
  const tabs = list.getByRole("tab");
  await expect(tabs).toHaveText(labels);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  const summary = page.getByRole("region", { name: "November: 1 of 3 files ready" });
  const initial = await summary.innerText();
  for (const index of [0, 1, 2, 3, 4, 0]) {
    await tabs.nth(index).click();
    await expect(tabs.nth(index)).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => page.getByRole("rowheader").evaluateAll(rows =>
      rows.map(row => row.firstChild?.textContent))).toEqual(expected[index]);
    await expect(tabs).toHaveText(labels);
    await expect(summary).toHaveText(initial, { useInnerText: true });
    for (const name of ["Reviews", "Schedule"]) {
      await expect(page.getByRole("button", { name }).locator("..")).toHaveText(name + "1");
    }
  }
  await tabs.nth(1).click();
  await page.reload();
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  expect(errors).toEqual([]);
});

async function expectOutline(item: Locator) {
  await expect(item).toBeFocused();
  await expect(item).toHaveCSS("outline-style", "solid");
  await expect(item).toHaveCSS("outline-color", "rgb(255, 105, 0)");
  await expect(item).toHaveCSS("outline-width", "3px");
  await expect(item).toHaveCSS("outline-offset", "2px");
}

test("arrows move focus and Enter or Space selects a result", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("tab").first()).toHaveAttribute("tabindex", "0");
  const tabs = page.getByRole("tab");
  await page.getByRole("link", { name: "Files", exact: true }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expectOutline(tabs.first());
  await page.keyboard.press("ArrowRight");
  await expectOutline(tabs.nth(1));
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("rowheader")).toHaveCount(4);
  await page.keyboard.press("ArrowLeft");
  await expectOutline(tabs.first());
  await page.keyboard.press("Space");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("rowheader")).toHaveCount(10);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expectOutline(page.getByRole("tabpanel"));
});

for (const width of [1440, 1280]) {
  test(`plain full-width tab row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const list = page.getByRole("tablist");
    const container = page.locator('[data-slot="table-container"]');
    await expect(list).toHaveCSS("column-gap", "22px");
    await expect(list).toHaveCSS("border-bottom-width", "1px");
    const row = (await list.boundingBox())!;
    const table = (await container.boundingBox())!;
    expect(table.width).toBe(row.width);
    const filters = (await page.getByRole("group", { name: "File filters" }).boundingBox())!;
    expect(filters.y - row.y - row.height).toBe(16);
    expect(table.y - filters.y - filters.height).toBe(16);
    expect(await list.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    for (const [index, tab] of (await list.getByRole("tab").all()).entries()) {
      await expect(tab).toHaveCSS("height", "44px");
      await expect(tab).toHaveCSS("font-size", "14px");
      await expect(tab).toHaveCSS("font-weight", index === 0 ? "600" : "500");
      await expect(tab.locator("span")).toHaveCSS("font-weight", "400");
      await expect(tab).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(tab).toHaveCSS("border-radius", "0px");
      await expect(tab).toHaveCSS("box-shadow", "none");
    }
  });
}
