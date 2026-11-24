// READ 7.3 (READ-R16.1 to R16.3, READ-P29): dark plates stay visible at 360x800 with the lamp anywhere, and hotspot labels
// sit on a chip that meets AA contrast. Axe plus a luminance sample: the far corner from the lamp, veil on against veil off.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openReader, watch, setFright, contrast, useDemoFixture } from "./reader-helpers";

const parse = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);

/** Mean encoded (gamma-space) luma of a region of the stage. The veil is composited in sRGB space, so the floor is a ratio of encoded values. */
async function regionLuma(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const png = await page.screenshot({ clip }); // page shot, not a locator shot: the plate drifts and would never be "stable"
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += (0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!) / 255;
    return sum / (d.length / 4);
  }, png.toString("base64"));
}

test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

/** Serve the demo tale with fright.level changed (a test copy, as settings-nightmare.spec.ts; the shipped file is untouched). */
async function serveLevel(page: Page, level: string) {
  await page.route("**/data/tales/auta-dodo.json", async (route) => {
    const res = await route.fetch();
    const tale = await res.json();
    tale.fright.level = level === "fulldark" ? "full-dark" : level; // tale JSON uses "full-dark" (interfaces 1.4); data-fright uses "fulldark"
    await route.fulfill({ response: res, json: tale });
  });
}

for (const level of ["fulldark", "nightmare"]) {
  test(`${level}: the far side of the plate keeps the ambient floor wherever the lamp is; axe clean`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await serveLevel(page, level);
    await openReader(page);
    await setFright(page, level);
    expect(await page.evaluate(() => document.documentElement.dataset.fright)).toBe(level);
    const floor = Number(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ambient-floor")) || 0);
    expect(floor, "--ambient-floor is set").toBeGreaterThan(0);
    // The open plate: below the header, above the caption stack (the only part of the stage a reader sees uncovered).
    const head = (await page.locator(".site-head").boundingBox())!;
    const cap = (await page.locator(".caption-stack").boundingBox())!;
    const top = head.y + head.height + 8, bottom = cap.y - 8, left = 8, right = 352;
    expect(bottom - top, "an open plate area").toBeGreaterThan(120);
    const side = 40;
    const corners = [[left, top], [right - side, top], [left, bottom - side], [right - side, bottom - side]] as const;
    for (let i = 0; i < corners.length; i++) {
      const [lx, ly] = corners[i]!;
      const [sx, sy] = corners[3 - i]!; // the opposite corner, the darkest part of the open plate
      await page.mouse.move(lx + side / 2, ly + side / 2);
      await page.waitForTimeout(300); // the veil's 180 ms transition
      const lamp = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--lamp-x"));
      expect(lamp, "the lamp followed the pointer").not.toBe("");
      const clip = { x: sx, y: sy, width: side, height: side };
      const veiled = await regionLuma(page, clip);
      await page.evaluate(() => document.querySelectorAll<HTMLElement>(".fitila-veil").forEach((v) => (v.style.visibility = "hidden")));
      const bare = await regionLuma(page, clip);
      await page.evaluate(() => document.querySelectorAll<HTMLElement>(".fitila-veil").forEach((v) => (v.style.visibility = "")));
      // The veil may take at most (1 - floor) of the light; 10% slack for the drift between the two shots.
      // (Mutation check, 22 Nov: with the floor removed from .fitila-veil the ratio fell to 0.76 of the floor.)
      expect(veiled, `lamp at ${lx},${ly}, sample at ${sx},${sy}: veiled ${veiled.toFixed(4)} vs bare ${bare.toFixed(4)}, floor ${floor}`).toBeGreaterThanOrEqual(floor * bare * 0.9);
    }
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze(); // WCAG A and AA, as layout-a11y.spec.ts
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("hotspot labels meet AA contrast on their chip, lit or unlit, and are at least 12 px", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await useDemoFixture(page); // the compiled auta-dodo has no pins yet (reader-helpers, V-1)
  await openReader(page);
  await setFright(page, "fulldark");
  for (let i = 0; i < 12 && (await page.locator(".hotspot-pin:visible").count()) === 0; i++) {
    await page.locator("#btn-next").click().catch(() => {});
    await page.waitForTimeout(150);
  }
  const pins = page.locator(".hotspot-pin:visible");
  expect(await pins.count(), "a beat with pins").toBeGreaterThan(0);
  for (const lit of ["false", "true"]) {
    await pins.evaluateAll((els, v) => els.forEach((e) => ((e as HTMLElement).dataset.lit = v)), lit);
    const styles = await pins.evaluateAll((els) => els.map((e) => {
      const s = getComputedStyle(e.querySelector("span:not(.hotspot-dot)") ?? e);
      const p = getComputedStyle(e);
      return { color: s.color, bg: p.backgroundColor, size: parseFloat(s.fontSize) };
    }));
    for (const s of styles) {
      const bg = parse(s.bg);
      expect(bg[3] ?? 1, "chip at no less than 0.82 opacity (READ-R16.2)").toBeGreaterThanOrEqual(0.82);
      expect(contrast(parse(s.color).slice(0, 3), bg.slice(0, 3)), `lit=${lit} ${JSON.stringify(s)}`).toBeGreaterThanOrEqual(4.5);
      expect(s.size).toBeGreaterThanOrEqual(12);
    }
  }
  expect(problems).toEqual([]);
});
