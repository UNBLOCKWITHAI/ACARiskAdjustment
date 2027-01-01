import { expect, test, type Page, type Locator } from "@playwright/test";

const green = "rgb(28, 138, 99)";
const red = "rgb(201, 39, 27)";
const gray = "rgb(223, 225, 229)";
const stopped = "rgb(139, 144, 153)";
const panel = (page: Page) => page.getByRole("region", { name: "File details" });
const narrow = (page: Page) => page.getByRole("list", { name: "Files", exact: true });
const recent = (page: Page) => page.getByRole("list", { name: "Recent" }).getByRole("link");
const search = (page: Page) => page.getByRole("textbox", { name: "Search files" });
const close = (page: Page) => page.getByRole("button", { name: "Close details" });
const full = (page: Page) => page.getByRole("table").getByRole("link");

async function ready(page: Page) {
  await expect(page.locator("[data-ready]")).toBeVisible();
  await expect(recent(page)).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
}

async function visit(page: Page, name = "") {
  await page.goto(name ? "/?file=" + name : "/");
  await ready(page);
}

const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", error => messages.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") messages.push(message.text());
  });
});

test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});

for (const [name, result, subtitle, words, colors] of [
  ["enroll_nov", "Overdue", "Enrollment, November. Expected Dec 7, 5:00 PM",
    Array(5).fill("Waiting"), Array(5).fill(gray)],
  ["med_nov_v3.csv", "Failed", "Medical, November. Version 3, uploaded by Dana Lee",
    ["2:05 PM", "2:05 PM", "2:06 PM", "Failed", "Skipped"], [green, green, green, red, gray]],
  ["med_nov_fix2.csv", "Not processed", "Medical, November. Uploaded by Sam Ortiz",
    ["9:12 AM", "Duplicate", "Skipped", "Skipped", "Skipped"], [green, stopped, gray, gray, gray]],
  ["med_nov.csv", "Failed", "Medical, November. Version 1, uploaded by Dana Lee",
    ["8:47 AM", "8:47 AM", "Failed", "Failed", "Skipped"], [green, green, red, red, gray]],
  ["rx_oct.csv", "Failed", "Pharmacy, October. Version 1, uploaded by Dana Lee",
    ["3:18 PM", "3:18 PM", "Failed", "3:19 PM", "Skipped"], [green, green, red, green, gray]],
  ["rx_oct_v2.csv", "Loaded", "Pharmacy, October. Version 2, uploaded by Dana Lee",
    ["10:30 AM", "10:30 AM", "10:31 AM", "10:31 AM", "10:32 AM"], Array(5).fill(green)],
] as const) {
  test("details for " + name, async ({ page }) => {
    await visit(page, name);
    const details = panel(page);
    await expect(details.getByRole("heading", { level: 2 })).toHaveText(name);
    await expect(details.locator("header h2 + p")).toHaveText(subtitle);
    await expect(details.locator('header [data-slot="badge"]')).toHaveText(result);
    await expect(close(page)).not.toBeFocused();
    await expect(details.locator("header").getByRole("button")).toHaveCount(1);
    await expect(narrow(page).locator('[aria-current="true"]')).toContainText(name);
    const steps = details.locator("header").getByRole("listitem");
    await expect(steps.locator(":scope > span:first-of-type")).toHaveText(["Received", "Identified", "File check", "Layout check", "Loaded"]);
    await expect(steps.locator(":scope > span:last-child")).toHaveText([...words]);
    for (const [i, color] of colors.entries()) {
      await expect(steps.nth(i).locator("div span").first()).toHaveCSS("background-color", color);
      await expect(steps.nth(i).locator("div span").last()).toHaveCSS("background-color", color === green ? green : gray);
    }
  });
}

test("row, keyboard, Recent, address and Back", async ({ page }) => {
  await visit(page);
  await page.getByRole("row").filter({ hasText: "med_nov_v3.csv" }).getByRole("cell").last().click();
  await expect(close(page)).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  const duplicate = narrow(page).getByRole("link").nth(2);
  await duplicate.click();
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("med_nov_fix2.csv");
  await expect(duplicate).toBeFocused();
  await expect(recent(page)).toHaveText(["med_nov_fix2.csv", "med_nov_v3.csv"]);
  await page.keyboard.press("Escape");
  await expect(full(page).nth(2)).toBeFocused();
  await expect(page).toHaveURL("/");
  await page.goBack();
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("med_nov_fix2.csv");
  await recent(page).last().click();
  await expect(page).toHaveURL("/?file=med_nov_v3.csv");
  await page.goBack();
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("med_nov_fix2.csv");
  await page.getByRole("link", { name: "Files", exact: true }).click();
  await expect(page).toHaveURL("/");
  await full(page).first().press("Enter");
  await expect(close(page)).toBeFocused();
  await expect(page).toHaveURL("/?file=enroll_nov");
  await visit(page, "rx_oct.csv");
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("rx_oct.csv");
});

test("preserves choices and restores focus", async ({ page }) => {
  await visit(page);
  await page.getByRole("tab", { name: /Failed/ }).click();
  await search(page).fill("nov");
  await full(page).first().click();
  await expect(narrow(page).getByRole("link")).toContainText(["med_nov_v3.csv", "med_nov_fix.csv", "med_nov.csv"]);
  await expect(narrow(page).getByRole("link")).toHaveCount(3);
  await close(page).click();
  await expect(full(page).first()).toBeFocused();
  await expect(search(page)).toHaveValue("nov");
  await expect(page.getByRole("tab", { selected: true })).toHaveText("Failed 3");
  await page.getByRole("combobox", { name: "Type" }).click();
  await page.getByRole("option", { name: "Medical" }).click();
  await full(page).first().click();
  await expect(close(page)).toBeFocused();
  await search(page).fill("missing");
  await expect(page.getByText("No files match")).toBeVisible();
  await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(search(page)).toBeFocused();
  await expect(page.getByRole("combobox", { name: "Type" })).toContainText("Medical");
});

test("Recent excludes overdue and survives refresh", async ({ page }) => {
  await visit(page);
  await full(page).filter({ hasText: "rx_nov.csv" }).click();
  await narrow(page).getByRole("link").first().click();
  await expect(page).toHaveURL("/?file=enroll_nov");
  await narrow(page).getByText("med_oct.csv").click();
  const expected = ["med_oct.csv", "rx_nov.csv"];
  await expect(recent(page)).toHaveText(expected);
  await page.reload();
  await ready(page);
  await expect(recent(page)).toHaveText(expected);
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("med_oct.csv");
});

test("unknown file shows normal history", async ({ page }) => {
  await visit(page, "nope.csv");
  await expect(panel(page)).toHaveCount(0);
  await expect(full(page)).toHaveCount(10);
  await expect(page.getByRole("tablist")).toBeVisible();
});

async function outline(item: Locator) {
  await expect(item).toBeFocused();
  await expect(item).toHaveCSS("outline", "3px solid rgb(255, 105, 0)");
  await expect(item).toHaveCSS("outline-offset", "2px");
}

test("keyboard outlines for links and close", async ({ page }) => {
  await visit(page);
  await page.getByRole("link", { name: "Files", exact: true }).focus();
  for (const link of await recent(page).all()) {
    await page.keyboard.press("Tab");
    await outline(link);
  }
  await page.getByRole("tabpanel").focus();
  for (const link of await full(page).all()) {
    await page.keyboard.press("Tab");
    await outline(link);
  }
  await page.keyboard.press("Enter");
  await outline(close(page));
  await search(page).focus();
  for (const link of await narrow(page).getByRole("link").all()) {
    await page.keyboard.press("Tab");
    await outline(link);
  }
  await page.keyboard.press("Tab");
  await outline(close(page));
});

for (const [width, listWidth, panelWidth] of [[1440,502,722], [1280,422,642]]) {
  test("split layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await visit(page, "med_nov_v3.csv");
    await expect(page.locator("[data-ready]")).toHaveCSS("width", listWidth + "px");
    await expect(panel(page)).toHaveCSS("width", panelWidth + "px");
    expect((await panel(page).boundingBox())!.height).toBeGreaterThanOrEqual(1000);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(narrow(page).getByRole("link").first()).toHaveCSS("height", "69px");
    await expect(page.getByRole("button", { name: "Load files" })).toHaveCount(0);
  });
}

test("switching files scrolls to the top and keeps focus on the chosen link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await visit(page, "med_nov_v3.csv");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const last = narrow(page).getByRole("link").last();
  await last.click();
  await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText("enroll_oct.csv");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(last).toBeFocused();
});

const match = (name: string) => [name, name, "Match"];
const medical = [match("claim_id"), ["member_id", "", "Not found"], ["", "mbr_id", "Not expected"], match("service_date")];
const amount = (name: string) => [name, name, "Wrong type. Needs a number, found $125.00"];
const cutoff = "The file is cut off in the last row.";
const failedText = "rgb(161, 26, 16)";

for (const [name, title, matches, sentence, rows] of [
  ["med_nov_v3.csv", "2 errors", "11 of 12", "", [...medical, match("paid_amount")]],
  ["med_nov_fix.csv", "4 errors", "9 of 12", "", [...medical, amount("billed_amount"), amount("paid_amount")]],
  ["med_nov.csv", "3 errors", "11 of 12", cutoff, [...medical, match("paid_amount")]],
  ["rx_oct.csv", "1 error", "11 of 11", cutoff, ["claim_id", "member_id", "fill_date", "paid_amount"].map(match)],
] as const) {
  test("column checks for " + name, async ({ page }) => {
    await visit(page, name);
    const section = panel(page).locator("section").filter({ has: page.getByRole("table", { name: "Column checks" }) });
    await expect(section.getByRole("heading", { level: 3 })).toHaveText(title);
    await expect(section.locator("span")).toHaveText(matches + " columns match");
    await expect(section.locator("p")).toHaveText(sentence ? [sentence] : []);
    if (sentence) await expect(section.locator("p")).toHaveCSS("color", failedText);
    const table = section.getByRole("table", { name: "Column checks" });
    await expect(table.getByRole("columnheader")).toHaveText(["Expected", "In this file", "Check"]);
    const body = table.locator("tbody tr");
    await expect(body).toHaveCount(rows.length);
    for (const [i, row] of rows.entries()) {
      const cells = body.nth(i).getByRole("cell");
      await expect(cells).toHaveText([...row]);
      await expect(cells.last()).toHaveCSS("color", row[2] === "Match" ? "rgb(10, 92, 66)" : failedText);
    }
    for (const cell of await section.locator("td:nth-child(-n+2)").all()) {
      await expect(cell).toHaveCSS("font-family", /JetBrains.?Mono/i);
    }
    for (const item of await section.locator("h3, span, p, th, td:last-child").all()) {
      await expect(item).toHaveCSS("font-family", /Inter/i);
    }
  });
}

test("only failed files show column checks", async ({ page }) => {
  for (const name of ["enroll_nov", "med_nov_fix2.csv", "rx_oct_v2.csv"]) {
    await visit(page, name);
    await expect(panel(page).getByRole("heading", { level: 2 })).toHaveText(name);
    await expect(panel(page).getByRole("heading", { level: 3, name: /^\d+ errors?$/ })).toHaveCount(0);
    await expect(panel(page).getByRole("table")).toHaveCount(0);
  }
});

for (const width of [1440, 1280]) {
  test("long checks wrap at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await visit(page, "med_nov_fix.csv");
    const table = panel(page).getByRole("table", { name: "Column checks" });
    await expect(table).toBeVisible();
    expect(await table.evaluate(t => [document.documentElement, t.parentElement!, t].map(
      el => el.scrollWidth <= el.clientWidth
    ))).toEqual([true, true, true]);
    expect((await table.locator("tbody tr").last().boundingBox())!.height).toBeGreaterThan(50);
  });
}

const versions = (page: Page) => panel(page).getByRole("list", { name: "Versions" });
const medVersions = [
  ["med_nov_v3.csv", "Version 3", "Dec 14", "Failed", "Paid amounts fixed. ID column still wrong.", red],
  ["med_nov_fix2.csv", "Duplicate of version 2", "Dec 11", "Not processed", "Sent by mistake.", stopped],
  ["med_nov_fix.csv", "Version 2", "Dec 10", "Failed", "File complete. ID column wrong, and amounts have $ signs.", red],
  ["med_nov.csv", "Version 1", "Dec 7", "Failed", "Cut off partway, and ID column wrong.", red],
];
const complete = "Complete, with no errors.";
const october = [
  ["rx_oct_v2.csv", "Version 2", "Nov 9", "Loaded", complete, green],
  ["rx_oct.csv", "Version 1", "Nov 6", "Failed", "Cut off partway. Resolved by version 2.", red],
];

for (const [name, count, rows] of [
  ["med_nov_v3.csv", "3 versions, 1 duplicate", medVersions],
  ["med_nov_fix2.csv", "3 versions, 1 duplicate", medVersions],
  ["rx_oct_v2.csv", "2 versions", october],
  ["rx_oct.csv", "2 versions", october],
  ["rx_nov.csv", "1 version", [["rx_nov.csv", "Version 1", "Dec 7", "Loaded", complete, green]]],
  ["enroll_nov", "", []],
] as const) {
  test("versions for " + name, async ({ page }) => {
    await visit(page, name);
    const heading = panel(page).getByRole("heading", { level: 3, name: "Versions" });
    await expect(heading).toHaveCount(count ? 1 : 0);
    await expect(versions(page)).toHaveCount(count ? 1 : 0);
    if (!count) return;
    await expect(panel(page).getByText(count, { exact: true })).toBeVisible();
    const items = versions(page).getByRole("listitem");
    await expect(items).toHaveCount(rows.length);
    await expect(versions(page).locator('[aria-current="true"]')).toHaveAttribute("href", "/?file=" + name);
    for (const [i, [file, label, date, result, note, color]] of rows.entries()) {
      const item = items.nth(i);
      await expect(item.getByRole("link")).toHaveAttribute("href", "/?file=" + file);
      await expect(item.locator("strong")).toHaveText(label);
      await expect(item.locator("time")).toHaveText(date);
      await expect(item.locator("[data-slot=badge]")).toHaveText(result);
      await expect(item.locator("p")).toHaveText((file === name ? "This file. " : "") + note);
      await expect(item.locator('[aria-hidden="true"]')).toHaveCSS("background-color", color);
      await expect(item).toHaveCSS("margin-left", color === stopped ? "28px" : "0px");
    }
    for (const width of [1440, 1280]) {
      await page.setViewportSize({ width, height: 700 });
      expect(await versions(page).evaluate(list => [document.documentElement, list].every(
        el => el.scrollWidth <= el.clientWidth))).toBe(true);
    }
  });
}

test("versions hover and second-line click scroll to top", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 500 });
  await visit(page, "med_nov_v3.csv");
  const item = versions(page).getByRole("link").last();
  await expect(item.locator("strong")).toHaveCSS("color", "rgb(16, 16, 16)");
  await item.locator("p").hover();
  await expect(item.locator("strong")).toHaveCSS("color", "rgb(184, 74, 0)");
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await item.locator("p").click();
  await expect(panel(page).locator("h2")).toHaveText("med_nov.csv");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("versions keep keyboard focus after Enter", async ({ page }) => {
  await visit(page, "med_nov_v3.csv");
  await close(page).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const duplicate = versions(page).getByRole("link", { name: /Duplicate of version 2/ });
  await outline(duplicate);
  await page.keyboard.press("Enter");
  await expect(panel(page).locator("h2")).toHaveText("med_nov_fix2.csv");
  await expect(duplicate).toBeFocused();
  await expect(duplicate.locator("p")).toHaveText("This file. Sent by mistake.");
});

test("versions open hidden files and support Back", async ({ page }) => {
  await visit(page);
  await search(page).fill("v3");
  await full(page).filter({ hasText: "med_nov_v3.csv" }).click();
  await expect(narrow(page).getByRole("link")).toHaveCount(1);
  await versions(page).getByText("Version 1", { exact: true }).click();
  await expect(panel(page).locator("h2")).toHaveText("med_nov.csv");
  await expect(narrow(page)).not.toContainText("med_nov.csv");
  await page.goBack();
  await expect(panel(page).locator("h2")).toHaveText("med_nov_v3.csv");
  await expect(search(page)).toHaveValue("v3");
});

const preview = (page: Page) => page.getByRole("button", { name: "Preview first 20 rows" });
const dialog = (page: Page) => page.getByRole("dialog", { name: "First 20 rows" });
const scrollBox = (page: Page) => page.getByRole("region", { name: "Preview rows" });

for (const [name, count, failed, amounts] of [
  ["med_nov_v3.csv", 12, ["mbr_id"], ["125.00", "90.00"]],
  ["med_nov_fix.csv", 12, ["mbr_id", "billed_amount", "paid_amount"], ["$125.00", "$90.00"]],
  ["med_nov.csv", 12, ["mbr_id"], ["125.00", "90.00"]],
  ["rx_oct.csv", 11, [], ["160.26", "128.21"]],
] as const) {
  test("preview for " + name, async ({ page }) => {
    await visit(page, name);
    await page.setViewportSize({ width: 1440, height: 1060 });
    await preview(page).click();
    await expect(dialog(page)).toHaveAccessibleDescription(
      name + ". " + (failed.length ? "Columns with an error are red. " : "") + `Scroll sideways to see all ${count}.`);
    const table = dialog(page).getByRole("table", { name: "First 20 rows" });
    const rows = table.locator("tbody tr");
    await expect(rows).toHaveCount(20);
    await expect(rows.nth(1).locator("td:nth-last-child(-n+2)")).toHaveText([...amounts]);
    const headers = table.locator("th");
    await expect(headers).toHaveCount(count);
    await expect(headers.nth(1)).toHaveText(count === 12 ? "mbr_id" : "member_id");
    const highlighted = await table.locator("tr").evaluateAll(trs => {
      const names = Array.from(trs[0].children, cell => cell.textContent);
      return trs.map(tr => Array.from(tr.children).flatMap((cell, i) =>
        getComputedStyle(cell).backgroundColor === "rgb(253, 232, 230)" ? [names[i]] : []));
    });
    expect(highlighted).toEqual(Array(21).fill(failed));
  });
}

test("preview Enter and Escape restore focus", async ({ page }) => {
  await visit(page, "med_nov_v3.csv");
  await close(page).focus();
  await page.keyboard.press("Tab");
  await outline(preview(page));
  await page.keyboard.press("Enter");
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await expect(panel(page)).toBeVisible();
  await expect(preview(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
});

test("preview closes by button and outside click", async ({ page }) => {
  await visit(page, "med_nov_v3.csv");
  for (const outside of [false, true]) {
    await preview(page).click();
    await expect(dialog(page)).toBeVisible();
    if (outside) await page.mouse.click(10, 10);
    else await dialog(page).getByRole("button", { name: "Close" }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(preview(page)).toBeFocused();
  }
});

test("preview resets on Back", async ({ page }) => {
  await visit(page, "med_nov_v3.csv");
  await narrow(page).getByRole("link", { name: /med_nov_fix\.csv/ }).click();
  await expect(panel(page).locator("h2")).toHaveText("med_nov_fix.csv");
  await preview(page).click();
  await expect(dialog(page)).toBeVisible();
  await page.goBack();
  await expect(panel(page).locator("h2")).toHaveText("med_nov_v3.csv");
  await expect(dialog(page)).toBeHidden();
});

test("preview fits and scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await visit(page, "med_nov_fix.csv");
  await preview(page).click();
  await expect(dialog(page)).toBeInViewport({ ratio: 1 });
  await scrollBox(page).evaluate(el => el.scrollTo(el.scrollWidth, el.scrollHeight));
  for (const item of [dialog(page).getByRole("heading"), dialog(page).getByRole("button"),
    dialog(page).getByText("paid_amount", { exact: true }), dialog(page).locator("tbody tr:last-child td:last-child")]) {
    await expect(item).toBeInViewport({ ratio: 1 });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
});

test("preview keyboard scrolling", async ({ page }) => {
  await visit(page, "med_nov_v3.csv");
  await preview(page).press("Enter");
  await expect(dialog(page).getByRole("button")).toBeFocused();
  await page.keyboard.press("Tab");
  await outline(scrollBox(page));
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => scrollBox(page).evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
});

test("preview absent for duplicate and overdue", async ({ page }) => {
  for (const name of ["med_nov_fix2.csv", "enroll_nov"]) {
    await visit(page, name);
    await expect(panel(page).locator("h2")).toHaveText(name);
    await expect(preview(page)).toHaveCount(0);
  }
});

test.describe("other results", () => {
  for (const [name, count, records, start, column, date] of [
    ["rx_oct_v2.csv", 11, "17,956", ["R2610024", "M00063317"], "fill_date", "2026-10-31"],
    ["rx_nov.csv", 11, "18,204", ["R2611024", "M00063317"], "fill_date", "2026-11-30"],
    ["med_oct.csv", 12, "42,611", ["C2610047", "M00080239"], "service_date", "2026-10-29"],
    ["enroll_oct.csv", 7, "9,340", ["M00080239", "Ben", "Larch"], "birth_date", "1995-10-26"],
  ] as const) {
    test("loaded " + name, async ({ page }) => {
      await visit(page, name);
      await expect(panel(page).locator("h3")).toHaveText(["No errors", "Versions"]);
      await expect(panel(page).getByText(`${count} of ${count} columns match`)).toBeVisible();
      await expect(panel(page).getByText(records + " records loaded.")).toBeVisible();
      await preview(page).click();
      await expect(dialog(page)).toHaveAccessibleDescription(name + (count === 7
        ? ". All 7 columns are shown." : `. Scroll sideways to see all ${count}.`));
      const rows = dialog(page).locator("tbody tr");
      await expect(rows).toHaveCount(20);
      const headers = dialog(page).locator("th");
      await expect(headers).toHaveCount(count);
      await expect(rows.nth(1).locator(`td:nth-child(-n+${start.length})`)).toHaveText([...start]);
      const index = (await headers.allTextContents()).indexOf(column);
      expect(index).toBeGreaterThanOrEqual(0);
      await expect(rows.nth(12).locator("td").nth(index)).toHaveText(date);
      expect(await dialog(page).locator("th,td").evaluateAll(cells => cells.some(cell =>
        getComputedStyle(cell).backgroundColor === "rgb(253, 232, 230)" ||
        getComputedStyle(cell).color === "rgb(161, 26, 16)"))).toBe(false);
      if (count === 7) expect(await scrollBox(page).evaluate(el =>
        el.scrollWidth === el.clientWidth && el.querySelector("table")!.offsetWidth >= el.clientWidth - 1)).toBe(true);
    });
  }

  test("duplicate comment and keyboard link", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 500 });
    await visit(page, "med_nov_fix2.csv");
    await expect(panel(page).locator("h3")).toHaveText(["Same as version 2", "Comments", "Versions"]);
    await expect(panel(page).locator("section").first().locator("p")).toHaveText(
      "Every row matches med_nov_fix.csv, received Dec 10. Nothing was checked or loaded.");
    const comments = panel(page).getByRole("list", { name: "Comments" });
    await expect(comments.locator("p")).toHaveText(["Sam Ortiz, Dec 11, 9:20 AM", "Ignore this one."]);
    const link = panel(page).getByRole("link", { name: "med_nov_fix.csv" });
    await link.hover();
    await expect(link).toHaveCSS("color", "rgb(184, 74, 0)");
    await close(page).focus();
    await page.keyboard.press("Tab");
    await outline(link);
    await page.evaluate(() => scrollTo(0, 100));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await page.keyboard.press("Enter");
    await expect(panel(page).locator("h2")).toHaveText("med_nov_fix.csv");
    await expect(close(page)).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });

  test("overdue enrollment requirements", async ({ page }) => {
    await visit(page, "enroll_nov");
    const details = panel(page);
    await expect(details.locator("h3")).toHaveText(["Nothing received yet", "What an enrollment file needs"]);
    await expect(details.locator("h3 + span")).toHaveText(["7 days late", "7 columns"]);
    await expect(details.locator("section p")).toHaveText("The November submission deadline is Dec 18, 4 days away.");
    await expect(details.getByRole("list", { name: "Columns needed" }).locator("li span")).toHaveText([
      "member_id", "Text, 9 characters", "first_name", "Text", "last_name", "Text",
      "birth_date", "Date, YYYY-MM-DD", "plan_id", "Text", "start_date", "Date, YYYY-MM-DD", "end_date", "Date, YYYY-MM-DD",
    ]);
    await expect(details.getByRole("list", { name: /Versions|Comments/ })).toHaveCount(0);
    await expect(preview(page)).toHaveCount(0);
  });

  test("failed files retain only errors and versions", async ({ page }) => {
    for (const name of ["med_nov.csv", "med_nov_fix.csv", "med_nov_v3.csv", "rx_oct.csv"]) {
      await visit(page, name);
      await expect(panel(page).locator("h3")).toHaveText([/^\d+ errors?$/, "Versions"]);
    }
  });

  test("sticky preview divider", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await visit(page, "med_nov_fix.csv");
    await preview(page).click();
    const head = dialog(page).locator("th").first();
    await expect(head).toBeInViewport();
    for (const top of [0, 200]) {
      await scrollBox(page).evaluate((el, y) => el.scrollTop = y, top);
      await expect.poll(() => scrollBox(page).evaluate(el => el.scrollTop)).toBe(top);
      await expect(head).toBeInViewport({ ratio: 1 });
      expect(await head.evaluate(el => {
        const line = getComputedStyle(el, "::after");
        return [line.height, line.bottom, line.backgroundColor, getComputedStyle(el.parentElement!).borderBottomWidth];
      })).toEqual(["1px", "0px", "rgb(230, 231, 234)", "0px"]);
    }
  });

  for (const width of [1440, 1280]) {
    test("panels fit at " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const name of ["enroll_nov", "med_nov_fix2.csv", "rx_oct_v2.csv", "rx_nov.csv", "med_oct.csv", "enroll_oct.csv"]) {
        await visit(page, name);
        expect(await panel(page).evaluate(el => [document.documentElement, el].every(
          item => item.scrollWidth <= item.clientWidth))).toBe(true);
        if (await preview(page).count()) {
          await preview(page).click();
          await expect(dialog(page)).toBeInViewport({ ratio: 1 });
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
      }
    });
  }
});
