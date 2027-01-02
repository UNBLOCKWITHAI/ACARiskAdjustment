import { expect, test, type Page } from "@playwright/test";

const trigger = (page: Page) => page.getByRole("button", { name: /Operations/ });
const dialog = (page: Page) => page.getByRole("alertdialog");
const recent = (page: Page) => page.getByRole("list", { name: "Recent" }).getByRole("link");
const reset = async (page: Page) => {
  await expect(page.locator('[role="menu"]')).toHaveCount(0);
  await trigger(page).click();
  await page.getByRole("menuitem", { name: "Reset demo" }).click();
  await expect(dialog(page)).toBeVisible();
};
async function ready(page: Page) {
  await expect(page.locator("[data-ready]")).toBeVisible();
  await expect(trigger(page)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await ready(page);
});
test.afterEach(() => { expect(errors).toEqual([]); });

async function switchUser(page: Page) {
  await trigger(page).click();
  await page.getByRole("menuitemradio", { name: "Sam Ortiz" }).click();
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(trigger(page)).toContainText("SOSam Ortiz");
}

test("Sam persists without showing Dana during refresh", async ({ page }) => {
  await switchUser(page);
  await page.addInitScript(() => {
    new MutationObserver(() => {
      if (document.querySelector('[data-slot="sidebar"] button[aria-haspopup="menu"]')?.textContent?.includes("Dana Lee"))
        document.documentElement.dataset.flashed = "yes";
    }).observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-haspopup"] });
  });
  await page.reload();
  await ready(page);
  await expect(trigger(page)).toContainText("SOSam Ortiz");
  await expect(trigger(page)).toHaveAttribute("aria-haspopup", "menu");
  await expect(page.locator("html")).not.toHaveAttribute("data-flashed", "yes");
  await trigger(page).click();
  const sam = page.getByRole("menuitemradio", { name: "Sam Ortiz", checked: true });
  await expect(sam.locator("svg")).toBeVisible();
  await expect(sam).toHaveCSS("font-weight", "600");
});

test("invalid saved user defaults to Dana", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("file-history-user", "invalid"));
  await page.reload();
  await ready(page);
  await expect(trigger(page)).toContainText("DLDana Lee");
});

test("keyboard selection and dismissal restore focus", async ({ page }) => {
  await page.keyboard.press("Tab");
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  await expect(trigger(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(trigger(page)).toContainText("SOSam Ortiz");
  await expect(trigger(page)).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger(page)).toBeFocused();
});

test("Escape, Cancel and outside clicks preserve the open file", async ({ page }) => {
  await page.getByRole("table").getByText("enroll_oct.csv", { exact: true }).click();
  await expect(recent(page).first()).toHaveText("enroll_oct.csv");
  await switchUser(page);
  const url = page.url();
  await trigger(page).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger(page)).toBeFocused();
  await expect(page).toHaveURL(url);
  for (const action of ["Escape", "Enter", "Cancel"]) {
    await reset(page);
    await expect(dialog(page)).toHaveAccessibleName("Reset the demo?");
    await expect(dialog(page)).toHaveAccessibleDescription("This removes the files, owners, reasons and comments you added.");
    await expect(dialog(page)).toHaveCSS("width", "440px");
    const cancel = page.getByRole("button", { name: "Cancel" });
    await expect(cancel).toBeFocused();
    if (action === "Cancel") {
      await page.mouse.click(10, 10);
      await expect(dialog(page)).toBeVisible();
      await cancel.click();
    } else await page.keyboard.press(action);
    await expect(dialog(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await expect(trigger(page)).toContainText("Sam Ortiz");
    await expect(page).toHaveURL(url);
    await expect(recent(page).first()).toHaveText("enroll_oct.csv");
  }
});

test("reset restores defaults and removes only demo keys", async ({ page }) => {
  await switchUser(page);
  await page.evaluate(() => {
    localStorage.setItem("file-history-test", "test");
    localStorage.setItem("other-app", "keep");
  });
  await page.getByRole("textbox").fill("oct");
  await page.getByRole("combobox", { name: "Month" }).click();
  await page.getByRole("option", { name: "October" }).click();
  await page.getByRole("tab", { name: /Loaded/ }).click();
  for (const name of ["med_oct.csv", "enroll_oct.csv"]) {
    await page.locator(`main a[href="/?file=${name}"]`).click();
    await expect(recent(page).first()).toHaveText(name);
  }
  await reset(page);
  await dialog(page).getByRole("button", { name: "Reset demo" }).click();
  await expect(page).toHaveURL("/");
  await ready(page);
  await expect(trigger(page)).toContainText("DLDana Lee");
  await expect(recent(page)).toHaveText(["med_nov_v3.csv", "rx_nov.csv"]);
  await expect(page.getByRole("textbox")).toHaveValue("");
  await expect(page.locator('[data-slot="select-value"]')).toHaveText(["All", "All", "Any"]);
  await expect(page.getByRole("tab", { selected: true })).toHaveText("All 10");
  await expect(page.getByRole("rowheader")).toHaveCount(10);
  expect(await page.evaluate(() => [localStorage.getItem("file-history-test"), localStorage.getItem("other-app")])).toEqual([null, "keep"]);
});

for (const width of [1440, 1280]) {
  test(`menu fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 520 });
    await trigger(page).click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeInViewport({ ratio: 1 });
    await expect(menu).toHaveCSS("width", "240px");
    await expect.poll(async () => {
      const box = (await menu.boundingBox())!;
      const button = (await trigger(page).boundingBox())!;
      return [box.x - button.x, button.y - box.y - box.height];
    }).toEqual([0, 8]);
  });
}
