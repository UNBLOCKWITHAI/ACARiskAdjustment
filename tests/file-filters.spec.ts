import { expect, test, type Locator, type Page } from "@playwright/test";

const names = [
  "enroll_nov", "med_nov_v3.csv", "med_nov_fix2.csv", "med_nov_fix.csv", "rx_nov.csv",
  "med_nov.csv", "rx_oct_v2.csv", "rx_oct.csv", "med_oct.csv", "enroll_oct.csv",
];
const controls = ["Type", "Month", "Review"];
const search = (page: Page) => page.getByRole("textbox", { name: "Search files" });
const filter = (page: Page, name: string) => page.getByRole("combobox", { name });

async function choose(page: Page, name: string, value: string) {
  await filter(page, name).click();
  await page.getByRole("option", { name: value, exact: true }).click();
  await expect(filter(page, name)).toContainText(value);
}

async function files(page: Page, expected: string[]) {
  await expect.poll(() => page.getByRole("rowheader").evaluateAll(rows =>
    rows.map(row => row.firstChild?.textContent))).toEqual(expected);
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.getByRole("tab").first()).toHaveAttribute("tabindex", "0");
  await page.evaluate(() => document.fonts.ready);
  const summary = page.getByRole("region", { name: "November: 1 of 3 files ready" });
  const initial = await summary.innerText();
  checks = async () => {
    await expect(summary).toHaveText(initial, { useInnerText: true });
    for (const name of ["Reviews", "Schedule"]) {
      await expect(page.getByRole("button", { name }).locator("..")).toHaveText(name + "1");
    }
    expect(errors).toEqual([]);
  };
});
let checks: () => Promise<void>;
test.afterEach(async () => { await checks(); });

for (const [query, type, month, review, counts, indexes] of [
  ["MBR_ID", "", "", "", [1,1,0,0,0], [1]],
  ["oct", "", "", "", [4,1,0,3,0], [6,7,8,9]],
  ["mistake", "", "", "", [0,0,0,0,0], []],
  ["dental", "", "", "", [0,0,0,0,0], []],
  ["", "Medical", "", "", [5,3,0,1,1], [1,2,3,5,8]],
  ["", "Medical", "November", "", [4,3,0,0,1], [1,2,3,5]],
  ["fix", "Medical", "November", "", [2,1,0,0,1], [2,3]],
  ["", "", "", "In review", [1,1,0,0,0], [1]],
  ["", "", "", "Resolved", [1,1,0,0,0], [7]],
  ["", "", "", "Needs review", [0,0,0,0,0], []],
] as const) {
  test(`matches ${[query,type,month,review].filter(Boolean).join(" ")}`, async ({ page }) => {
    if (type) await choose(page, "Type", type);
    if (month) await choose(page, "Month", month);
    if (review) await choose(page, "Review", review);
    if (query) await search(page).pressSequentially(query);
    await expect(page.getByRole("tab")).toHaveText(
      ["All", "Failed", "Overdue", "Loaded", "Not processed"].map((label,i) => label + " " + counts[i]));
    await files(page, indexes.map(i => names[i]));
    if (!indexes.length) {
      await expect(page.getByRole("table")).toHaveCount(0);
      await expect(page.getByText("Try a different search, or clear the filters.")).toBeVisible();
    }
  });
}

test("keeps Overdue selected and clears every choice", async ({ page }) => {
  const overdue = page.getByRole("tab", { name: /Overdue/ });
  await overdue.click();
  await choose(page, "Type", "Medical");
  await expect(overdue).toHaveAttribute("aria-selected", "true");
  await expect(overdue).toHaveText("Overdue 0");
  await expect(page.getByText("No files match")).toBeVisible();
  await choose(page, "Month", "November");
  await choose(page, "Review", "In review");
  await search(page).fill("med");
  await checks();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(search(page)).toBeFocused();
  await expect(search(page)).toHaveValue("");
  await expect(page.locator('[data-slot="select-value"]')).toHaveText(["All", "All", "Any"]);
  await expect(page.getByRole("tab", { name: "All 10" })).toHaveAttribute("aria-selected","true");
  await files(page, names);
});

test("filter menus open below their triggers and highlight the current choice", async ({ page }) => {
  const menu = page.locator('[data-slot="select-content"][data-open]');
  for (const name of controls) {
    const trigger = filter(page, name);
    await trigger.click();
    await expect(menu).toBeVisible();
    await expect(menu).toHaveCSS("background-color", "rgb(255, 255, 255)");
    const box = (await trigger.boundingBox())!;
    await expect.poll(async () => (await menu.boundingBox())?.y).toBeGreaterThanOrEqual(box.y + box.height);
    await expect.poll(async () => (await menu.boundingBox())?.x).toBe(box.x);
    const current = menu.getByRole("option", { selected: true });
    await expect(current).toHaveCSS("background-color", "rgb(241, 242, 244)");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  }
});

test("longest choices fit with room for the arrow", async ({ page }) => {
  for (const [name, value, width] of [
    ["Type", "Enrollment", 158], ["Month", "November", 167], ["Review", "Needs review", 193],
  ] as const) {
    await choose(page, name, value);
    const trigger = filter(page, name);
    await expect(trigger).toHaveCSS("width", width + "px");
    await expect(trigger).toHaveCSS("height", "44px");
    await expect(trigger).toHaveCSS("padding-left", "14px");
    await expect(trigger).toHaveCSS("padding-right", "10px");
    const label = trigger.locator('[data-slot="select-value"]');
    await expect(label).toHaveText(value);
    expect(await label.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    const box = (await label.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual((await trigger.locator("svg").boundingBox())!.x);
  }
});

async function outline(item: Locator) {
  await expect(item).toBeFocused();
  await expect(item).toHaveCSS("outline", "3px solid rgb(255, 105, 0)");
  await expect(item).toHaveCSS("outline-offset", "2px");
  await expect(item).toHaveCSS("box-shadow", "none");
}

test("keyboard opens, selects and dismisses each filter", async ({ page }) => {
  const press = (key: string) => page.keyboard.press(key);
  await page.getByRole("link", { name: "Files", exact: true }).focus();
  await press("Tab");
  await press("Tab");
  await press("Tab");
  await press("Tab");
  await outline(search(page));
  await press("Tab");
  for (const [i, name] of controls.entries()) {
    await press("Tab");
    const item = filter(page, name);
    await outline(item);
    await press("Enter");
    await expect(page.getByRole("listbox")).toBeVisible();
    await expect(page.getByRole("option").first()).toBeFocused();
    await press("End");
    await expect(page.getByRole("option").last()).toHaveAttribute("data-highlighted", "");
    await press("Enter");
    await expect(page.getByRole("listbox")).toHaveCount(0);
    await expect(item).toContainText(["Enrollment","October","Resolved"][i]);
    await expect(item).toBeFocused();
    await press("Enter");
    await expect(page.getByRole("listbox")).toBeVisible();
    await press("Escape");
    await expect(page.getByRole("listbox")).toHaveCount(0);
    await expect(item).toBeFocused();
  }
  await press("Tab");
  await press("Tab");
  await outline(page.getByRole("button", { name: "Clear filters" }));
});
