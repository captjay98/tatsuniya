// READ 3.1 (READ-R4.1 to READ-R4.6, READ-P7, READ-P8): the gate masks the stage, follows the hour, never traps.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

test("night: the call alone, the stage masked and inert until answered, focus to Play", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page, { hour: 22, pass: false });
  await expect(page.locator("#gate-prompt")).toHaveText("Ga ta nan, ga ta nan ku");
  await expect(page.locator("#theater-shell")).toHaveCSS("visibility", "hidden");
  expect(await page.locator("#theater-shell").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("gate-answer");
  for (const id of ["gate-answer", "gate-skip"]) {
    const box = await page.locator(`#${id}`).boundingBox();
    expect(box && box.height >= 44 && box.width >= 44, id).toBe(true);
  }
  await page.locator("#gate-answer").click();
  await expect(page.locator("#threshold-gate")).toBeHidden();
  await expect(page.locator("#theater-shell")).toHaveCSS("visibility", "visible");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("btn-play");
  expect(problems).toEqual([]);
});

test("day: the Tsinke notice comes before the call", async ({ page }) => {
  await openReader(page, { hour: 10, pass: false });
  const text = (await page.locator("#gate-prompt").textContent()) ?? "";
  expect(text.indexOf("tsinke")).toBeGreaterThan(-1);
  expect(text.indexOf("tsinke")).toBeLessThan(text.indexOf("Ga ta nan, ga ta nan ku"));
});

test("keyboard only: Tab reaches Enter without ritual and Enter answers", async ({ page }) => {
  await openReader(page, { hour: 22, pass: false });
  for (let i = 0; i < 4 && (await page.evaluate(() => document.activeElement?.id)) !== "gate-skip"; i++) await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("gate-skip");
  await page.keyboard.press("Enter");
  await expect(page.locator("#threshold-gate")).toBeHidden();
});

test("Escape skips the gate", async ({ page }) => {
  await openReader(page, { hour: 3, pass: false });
  await page.keyboard.press("Escape");
  await expect(page.locator("#threshold-gate")).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("btn-play");
});
