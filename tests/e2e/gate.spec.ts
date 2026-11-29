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

test("day: the Tsinke notice comes before the call, on its own line", async ({ page }) => {
  await openReader(page, { hour: 10, pass: false });
  await expect(page.locator("#gate-notice")).toBeVisible();
  await expect(page.locator("#gate-notice")).toContainText("tsinke");
  await expect(page.locator("#gate-prompt")).toHaveText("Ga ta nan, ga ta nan ku");
  const [n, p] = [(await page.locator("#gate-notice").boundingBox())!, (await page.locator("#gate-prompt").boundingBox())!];
  expect(n.y + n.height).toBeLessThanOrEqual(p.y + 1);
});

test("the two quiet choices share one row under the reply at 390 (29 Nov owner)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openReader(page, { hour: 22, pass: false });
  const skip = (await page.locator("#gate-skip").boundingBox())!;
  const reply = (await page.locator("#gate-answer").boundingBox())!;
  expect(skip.y).toBeGreaterThan(reply.y + reply.height - 1);
  expect(skip.height).toBeGreaterThanOrEqual(44);
  expect(skip.height).toBeLessThan(60);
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

// Reviewer 27 Nov + ruling 3: a judge who reads no Hausa learns the tale and what the call means (SP-6: the gloss is ours).
test("the gate names the tale and glosses the call, labelled as ours", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page, { hour: 22, pass: false });
  const title = (await page.locator("#gate-title").innerText()).trim();
  expect(title.length).toBeGreaterThan(3);
  const gloss = await page.locator("#gate-gloss").innerText();
  expect(gloss).toContain("Here comes a tale");
  expect(gloss.toLowerCase()).toContain("our gloss");
  await expect(page.locator("#gate-prompt")).toHaveText("Ga ta nan, ga ta nan ku");
  for (const id of ["gate-title", "gate-gloss"]) {
    const b = await page.locator(`#${id}`).boundingBox();
    expect(b && b.x >= 0 && b.x + b.width <= 360, `${id} ${JSON.stringify(b)}`).toBe(true);
    expect(Number(await page.locator(`#${id}`).evaluate((el) => parseFloat(getComputedStyle(el).fontSize)))).toBeGreaterThanOrEqual(12);
  }
  expect(problems).toEqual([]);
});
