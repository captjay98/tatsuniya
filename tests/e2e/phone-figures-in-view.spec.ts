// auta-dodo r5 F3 (PL-6, READ-R19): on phones the figure each beat names must be on screen, in the clear band between the
// header and the HUD (not behind the caption), measured from the painted plate's real box in the browser.
// Plate points (fractions of the 1376x768 plate) read from art/auta-dodo plates and the dawn cutout's alpha box.
// Court plate (D41, measured on a 10% yellow grid composite in magick, 25 Nov): the seated King's torso is at about
// x 940, y 350 of 1376x768 (0.68, 0.46); the boy holding the tail stands at about x 570, y 480 (0.41, 0.62).
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch, setFright } from "./reader-helpers";

// Beats 2 and 15 are NOT checked here: the round-4 pins (ReaderReviewR4Test F3) frame them between two figures, which at
// phone width leaves Auta off screen. Which figure a phone frames there is an owner decision (docs/spec-issues.md, r5 F3).
const FIGURES: Record<number, { name: string; x: number; y: number }> = {
  3: { name: "the Old Woman in the door", x: 0.78, y: 0.49 },
  9: { name: "the women on the path", x: 0.2, y: 0.62 },
  10: { name: "the dead Dodo's head", x: 0.7, y: 0.6 },
  11: { name: "the dead Dodo's head", x: 0.7, y: 0.6 },
  12: { name: "the dead Dodo's head", x: 0.7, y: 0.6 },
  13: { name: "the King", x: 0.68, y: 0.46 },
  14: { name: "the King", x: 0.68, y: 0.46 },
  16: { name: "Auta", x: 0.3, y: 0.62 },
};

const BOY = { name: "the tail the boy holds", x: 0.52, y: 0.6 };
// The boy himself (x 0.41) and the King (x 0.68) are 0.27 of the plate apart, 418 px at phone scale (plate about 1548 px
// wide, 360 px visible): they cannot both be framed at 360 wide, so the second figure is the tail he holds out toward the King.

async function figureOnScreen(page: Page, fx: number, fy: number) {
  return page.evaluate(([fx, fy]) => {
    const img = document.getElementById("stage-art") as HTMLImageElement;
    const r = img.getBoundingClientRect();
    const [ox, oy] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const pw = 1376, ph = 768;
    const s = Math.max(r.width / pw, r.height / ph);
    const x = r.left + (r.width - pw * s) * ox! + fx * pw * s;
    const y = r.top + (r.height - ph * s) * oy! + fy * ph * s;
    const top = document.querySelector(".site-head")!.getBoundingClientRect().bottom;
    const bottom = document.getElementById("stage-hud")!.getBoundingClientRect().top;
    return { x, y, top, bottom, w: window.innerWidth };
  }, [fx, fy] as const);
}

for (const vp of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
  test.describe(`${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("F3: the figure each beat names sits in the clear band, with the content notice open, at Night", async ({ page, baseURL }) => {
      test.setTimeout(90_000);
      const problems = watch(page, baseURL);
      await openReader(page, { notice: false });
      await setFright(page, "night");
      const misses: string[] = [];
      for (let n = 2; n <= 16; n++) {
        await page.locator("#btn-next").click();
        const fig = FIGURES[n];
        if (!fig) continue;
        await page.waitForTimeout(1100); // the camera transition is 950 ms
        for (const f of [fig, ...(n === 13 || n === 14 ? [BOY] : [])]) {
          const p = await figureOnScreen(page, f.x, f.y);
          const inX = p.x >= 8 && p.x <= p.w - 8;
          const inY = p.y >= p.top + 8 && p.y <= p.bottom - 8;
          if (!inX || !inY) misses.push(`beat ${n}: ${f.name} at ${p.x.toFixed(0)},${p.y.toFixed(0)}; band y ${p.top.toFixed(0)}-${p.bottom.toFixed(0)}, w ${p.w}`);
        }
      }
      expect(misses).toEqual([]);
      expect(problems).toEqual([]);
    });

    test("F3: inside the lifted rig the lamp masks aim at the lamp's screen point (lamp y plus the lift)", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      await setFright(page, "night");
      for (let n = 2; n <= 5; n++) await page.locator("#btn-next").click();
      await page.waitForTimeout(1100);
      const r = await page.evaluate(() => {
        const rig = document.getElementById("parallax-rig")!;
        const lift = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--plate-lift")) || 0;
        const rigRect = rig.getBoundingClientRect();
        const vp = document.getElementById("stage-viewport")!.getBoundingClientRect();
        const probe = document.createElement("div");
        probe.style.cssText = "position:absolute;left:0;width:1px;top:var(--lamp-y);height:1px";
        rig.appendChild(probe);
        const inRig = probe.getBoundingClientRect().top;
        probe.style.top = "0";
        const lampScreen = vp.top + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--lamp-y")) / 100) * vp.height;
        probe.remove();
        return { lift, inRig, lampScreen, rigTop: rigRect.top, vpTop: vp.top };
      });
      // Owner, 1 Dec 2026: with the label row gone the phone chrome is shorter and the lair beat may need no lift;
      // the aim must hold either way (the figures-in-view test above checks the figures stay in frame).
      expect(r.lift, "the lift is never negative").toBeGreaterThanOrEqual(0);
      expect(Math.abs(r.inRig - r.lampScreen), JSON.stringify(r)).toBeLessThan(2);
      expect(problems).toEqual([]);
    });

    test("F3: a creature cutout is cropped with the plate's own focus, so it lies where the plate puts it", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      for (let n = 2; n <= 9; n++) await page.locator("#btn-next").click();
      const pos = await page.evaluate(() => {
        const art = getComputedStyle(document.getElementById("stage-art")!).objectPosition;
        const layers = [...document.querySelectorAll<HTMLImageElement>(".layer-img")].filter((l) => getComputedStyle(l).display !== "none" && !l.hidden);
        return { art, layers: layers.map((l) => getComputedStyle(l).objectPosition) };
      });
      expect(pos.layers.length).toBeGreaterThan(0);
      for (const l of pos.layers) expect(l).toBe(pos.art);
      expect(problems).toEqual([]);
    });
  });
}
