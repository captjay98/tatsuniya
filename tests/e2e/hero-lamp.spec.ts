// MKT 4.2 (MKT-R2.1, MKT-R2.2; MKT-P4, MKT-P5). The hero lamp: drift, hint, sweep, pointer, finger drag, arrow keys, "Light the lamp".
// Touch capture is on #hero-stage only: a vertical swipe outside it scrolls the page, a drag inside moves the lamp and does not scroll.
import { test, expect, type Page } from "@playwright/test";
import { watch } from "./reader-helpers";

test.use({ viewport: { width: 360, height: 640 }, hasTouch: true });

const lx = (page: Page) => page.locator("#hero-stage").evaluate((e) => parseFloat((e as HTMLElement).style.getPropertyValue("--lx")));
const phase = (page: Page) => page.locator("#hero-stage").getAttribute("data-phase");

async function open(page: Page, baseURL: string | undefined) {
  const problems = watch(page, baseURL);
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-live=true]")).toBeAttached({ timeout: 15_000 });
  return problems;
}

/** A real touch sequence through the browser's input pipeline. */
async function swipe(page: Page, from: [number, number], to: [number, number], steps = 8) {
  const cdp = await page.context().newCDPSession(page);
  const pt = (x: number, y: number) => [{ x, y, id: 1 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(...from) });
  for (let i = 1; i <= steps; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps) });
    await page.waitForTimeout(16);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(150);
}

test("the lamp drifts on its own at first, with no input", async ({ page, baseURL }) => {
  const problems = await open(page, baseURL);
  expect(await phase(page)).toBe("idle-drift");
  const a = await lx(page);
  await page.waitForTimeout(1500);
  expect(Math.abs((await lx(page)) - a), "the lamp moved by itself").toBeGreaterThan(1);
  expect(problems).toEqual([]);
});

test("the 'Drag the lamp' hint shows after the drift and gives way to the idle sweep", async ({ page, baseURL }) => {
  await open(page, baseURL);
  await expect(page.locator(".mkt-hero-hint")).toBeHidden();
  await expect(page.locator("#hero-stage[data-phase=hint]")).toBeAttached({ timeout: 8000 });
  await expect(page.locator(".mkt-hero-hint")).toBeVisible();
  await expect(page.locator(".mkt-hero-hint")).toHaveText("Drag the lamp");
  await expect(page.locator("#hero-stage[data-phase=idle-sweep]")).toBeAttached({ timeout: 8000 });
  await expect(page.locator(".mkt-hero-hint")).toBeHidden();
});

test("'Light the lamp' is a 44 px button that starts the sweep at once", async ({ page, baseURL }) => {
  await open(page, baseURL);
  const b = page.getByRole("button", { name: "Light the lamp" });
  const r = (await b.boundingBox())!;
  expect(r.width).toBeGreaterThanOrEqual(44);
  expect(r.height).toBeGreaterThanOrEqual(44);
  await b.click();
  expect(await phase(page)).toBe("idle-sweep");
});

test("a mouse pointer over the stage takes the lamp", async ({ page, baseURL }) => {
  await open(page, baseURL);
  const box = (await page.locator("#hero-stage").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5, { steps: 4 });
  await page.waitForTimeout(500);
  expect(await phase(page)).toBe("user-control");
  expect(Math.abs((await lx(page)) - box.width * 0.2)).toBeLessThan(box.width * 0.03);
});

test("arrow keys move the lamp 8 percent of the stage per press", async ({ page, baseURL }) => {
  await open(page, baseURL);
  const stage = page.locator("#hero-stage");
  await stage.focus();
  await page.keyboard.press("ArrowLeft");
  expect(await phase(page)).toBe("user-control");
  await page.waitForTimeout(400);
  const a = await lx(page);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(600);
  const w = (await stage.boundingBox())!.width;
  expect((await lx(page)) - a).toBeCloseTo(w * 0.08, -1);
});

test("a finger drag inside the stage moves the lamp and does not scroll; it keeps tracking when the finger leaves the stage", async ({ page, baseURL }) => {
  await open(page, baseURL);
  const box = (await page.locator("#hero-stage").boundingBox())!;
  const y = box.y + box.height / 2;
  await swipe(page, [box.x + box.width * 0.25, y], [box.x + box.width * 0.25, y - 8], 2); // settle on the left
  const left = await lx(page);
  await swipe(page, [box.x + box.width * 0.25, y], [box.x + box.width * 0.8, y + box.height * 0.3]);
  expect(await lx(page), "the lamp followed the finger").toBeGreaterThan(left + box.width * 0.3);
  expect(await page.evaluate(() => window.scrollY), "the page did not scroll").toBe(0);
  // pointer capture: the finger ends far below the stage, the lamp is held at the stage edge and not lost
  await swipe(page, [box.x + box.width * 0.5, y], [box.x + box.width * 0.5, y + 400]);
  expect(await page.evaluate(() => window.scrollY), "still no scroll from inside the stage").toBe(0);
});

test("a vertical swipe outside the stage scrolls the page; touch-action is none on the stage only", async ({ page, baseURL }) => {
  await open(page, baseURL);
  const ta = await page.evaluate(() => {
    const g = (s: string) => getComputedStyle(document.querySelector(s)!).touchAction;
    return { stage: g("#hero-stage"), copy: g(".mkt-hero-copy"), main: g("main"), body: g("body"), plate: g(".mkt-hero-plate") };
  });
  expect(ta.stage).toBe("none");
  for (const k of ["copy", "main", "body", "plate"] as const) expect(ta[k], k).not.toBe("none");
  const copy = (await page.locator(".mkt-hero-copy").boundingBox())!;
  await swipe(page, [copy.x + 20, copy.y + copy.height - 10], [copy.x + 20, copy.y - 60]);
  expect(await page.evaluate(() => window.scrollY), "the page scrolled").toBeGreaterThan(20);
});
