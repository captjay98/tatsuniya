// READ 6.2 (READ-R12.2, READ-R12.4; READ-P25): touch emulation at 360x800. A finger drag moves the lamp and does not
// scroll the page; the stage holds touch-action: none and captures the pointer; "Drag the lamp" shows at the first
// Full Dark open and is gone for good after the first drag or tap.
import { test, expect } from "@playwright/test";
import { openReader, setFright, watch } from "./reader-helpers";

test.use({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true });

const lamp = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return { lx: cs.getPropertyValue("--lx").trim(), ly: cs.getPropertyValue("--ly").trim() };
  });

test("the stage claims touch (touch-action none)", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  const ta = await page.locator(".stage-viewport").evaluate((e) => getComputedStyle(e).touchAction);
  expect(ta).toBe("none");
  expect(problems).toEqual([]);
});

test("a finger drag moves --lx and --ly, captures the pointer, and does not scroll the page", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  const stage = page.locator(".stage-viewport");
  const box = (await stage.boundingBox())!;
  await page.evaluate(() => {
    const s = document.querySelector(".stage-viewport")!;
    (window as unknown as { __cap: string[] }).__cap = [];
    // Chromium captures touch pointers implicitly, so also require the engine's own explicit calls (READ-R12.4).
    const w = window as unknown as { __explicit: string[] };
    w.__explicit = [];
    const set = Element.prototype.setPointerCapture, rel = Element.prototype.releasePointerCapture;
    Element.prototype.setPointerCapture = function (this: Element, id: number) { if (this === s) w.__explicit.push("set"); return set.call(this, id); };
    Element.prototype.releasePointerCapture = function (this: Element, id: number) { if (this === s) w.__explicit.push("release"); try { return rel.call(this, id); } catch { /* already released */ } };
    s.addEventListener("gotpointercapture", () => (window as unknown as { __cap: string[] }).__cap.push("got"));
    s.addEventListener("lostpointercapture", () => (window as unknown as { __cap: string[] }).__cap.push("lost"));
  });
  const before = await lamp(page);
  const scrollBefore = await page.evaluate(() => window.scrollY);
  const cdp = await page.context().newCDPSession(page);
  const x0 = box.x + box.width * 0.2, y0 = box.y + box.height * 0.3;
  const x1 = box.x + box.width * 0.8, y1 = box.y + box.height * 0.7;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + ((x1 - x0) * i) / 8, y: y0 + ((y1 - y0) * i) / 8 }] });
  }
  const during = await lamp(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  expect(during).not.toEqual(before);
  expect(parseFloat(during.lx)).toBeGreaterThan(60);
  expect(parseFloat(during.ly)).toBeGreaterThan(55);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  const cap = await page.evaluate(() => (window as unknown as { __cap: string[] }).__cap);
  expect(cap).toEqual(["got", "lost"]);
  const explicit = await page.evaluate(() => (window as unknown as { __explicit: string[] }).__explicit);
  expect(explicit[0]).toBe("set");
  expect(explicit).toContain("release");
  expect(problems).toEqual([]);
});

test("Drag the lamp shows at the first Full Dark open and is gone for good after the first drag", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  const hint = page.locator("#drag-hint");
  await expect(hint).toBeHidden(); // first open is Night: no hint yet
  await setFright(page, "fulldark");
  await expect(hint).toBeVisible();
  await expect(hint).toContainText("Drag the lamp");
  const box = (await page.locator(".stage-viewport").boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(hint).toBeHidden();
  await page.reload();
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.locator("#gate-skip").click();
  await setFright(page, "fulldark");
  await expect(hint).toBeHidden();
  expect(problems).toEqual([]);
});

test("no hint under Reduced Motion", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", baseURL, viewport: { width: 360, height: 800 }, hasTouch: true });
  const page = await ctx.newPage();
  await openReader(page);
  await setFright(page, "fulldark");
  await expect(page.locator("#drag-hint")).toBeHidden();
  await ctx.close();
});
