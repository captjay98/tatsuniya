// READ 4.2 (READ-R1.5, READ-R8.1, READ-P15): the reader route is the ported mock. Every mock id is present, the
// first beat shows the same text, React renders nothing inside #stage-viewport, and the stage mounts once.
import { test, expect } from "@playwright/test";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { VIEWPORTS, openReader, watch, useDemoFixture } from "./reader-helpers";

const here = path.dirname(fileURLToPath(import.meta.url));
const mockUrl = pathToFileURL(path.resolve(here, "../../mocks/theater/index.html")).href;

test("every mock id exists in the reader and the first beat matches the mock", async ({ page, browser, baseURL }) => {
  const mock = await browser.newPage();
  await mock.goto(mockUrl);
  await expect(mock.locator("#sub-boko button").first()).toBeAttached();
  const mockIds = await mock.evaluate(() => [...document.querySelectorAll("[id]")].map((e) => e.id).filter((id) => id !== ""));
  const mockEn = await mock.locator("#sub-en").textContent();
  const mockWords = (await mock.locator("#sub-boko button").allTextContents()).map((t) => t.trim());
  await mock.close();

  const problems = watch(page, baseURL);
  await useDemoFixture(page); // "matches the mock": the same 6-beat demo data the mock renders (reader-helpers, V-1)
  await openReader(page);
  const ids = new Set(await page.evaluate(() => [...document.querySelectorAll("[id]")].map((e) => e.id)));
  expect(mockIds.filter((id) => !ids.has(id))).toEqual([]);
  for (const id of ["threshold-gate", "player-bar"]) expect(ids.has(id)).toBe(true);
  for (const id of ["chk-ajami", "sub-ajami-wrap"]) expect(ids.has(id)).toBe(false);
  await expect(page.locator("#sub-en")).toHaveText(mockEn ?? "");
  expect((await page.locator("#sub-boko button").allTextContents()).map((t) => t.trim())).toEqual(mockWords);
  expect(problems).toEqual([]);
});

test("React renders nothing inside #stage-viewport and the stage mounts once", async ({ page }) => {
  await openReader(page);
  const r = await page.evaluate(() => {
    const vp = document.getElementById("stage-viewport")!;
    const nodes = [vp, ...vp.querySelectorAll("*")];
    const reactOwned = nodes.filter((n) => Object.keys(n).some((k) => k.startsWith("__reactFiber") || k.startsWith("__reactProps"))).length;
    return { reactOwned, viewports: document.querySelectorAll("#stage-viewport").length, inHost: Boolean(vp.closest("#reader-root")) };
  });
  expect(r).toEqual({ reactOwned: 0, viewports: 1, inHost: true });
});

for (const vp of VIEWPORTS) {
  test(`no horizontal scroll at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openReader(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
