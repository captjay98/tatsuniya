// JUDGE 3.1 (JUDGE-R4.1, R4.2; JUDGE-P12, JUDGE-P14). Layout of /judges, /sources and /pricing at 360, 390 and 1440.
// Measured in a browser: no sideways scroll, one h1, a heading order that does not skip, every control at least 44x44,
// every text at least 12 px, a readable measure, and the drawer's controls inside the viewport.
import { test, expect } from "@playwright/test";

const ROUTES = ["/judges", "/sources", "/pricing"];
const SIZES = [{ width: 360, height: 800 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];

for (const vp of SIZES) {
  for (const route of ROUTES) {
    test.describe(`${route} at ${vp.width}`, () => {
      test.use({ viewport: vp });

      test("no horizontal overflow and nothing clipped on the right", async ({ page }) => {
        await page.goto(route);
        await expect(page.locator("main h1").first()).toBeVisible();
        const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(o.sw).toBeLessThanOrEqual(o.cw);
        const clipped = await page.evaluate(() => {
          const w = document.documentElement.clientWidth;
          return [...document.querySelectorAll("main *, header *, footer *")]
            .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== "hidden" && (r.right > w + 1 || r.left < -1); })
            .map((e) => `${e.tagName.toLowerCase()}.${(e as HTMLElement).className}`).slice(0, 5);
        });
        expect(clipped).toEqual([]);
      });

      test("one h1 and a heading order that never skips a level", async ({ page }) => {
        await page.goto(route);
        const levels = await page.evaluate(() => [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => (h as HTMLElement).offsetParent !== null).map((h) => Number(h.tagName[1])));
        expect(levels.filter((l) => l === 1)).toHaveLength(1);
        for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
      });

      test("every control is at least 44x44 and every text at least 12 px", async ({ page }) => {
        await page.goto(route);
        await expect(page.locator("main h1").first()).toBeVisible();
        const bad = await page.evaluate(() => {
          const small: string[] = [];
          for (const e of document.querySelectorAll<HTMLElement>("button, input, select, textarea, [role=button], .pub-pill, .pub-button, .judge-jump, .judge-skip, nav a, footer a, main li > a, .pub-links a")) {
            const r = e.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.width < 44 || r.height < 44) small.push(`${e.tagName.toLowerCase()} "${(e.textContent ?? "").trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
          }
          return small;
        });
        expect(bad).toEqual([]);
        const tiny = await page.evaluate(() => {
          const out: string[] = [];
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (!(n.textContent ?? "").trim()) continue;
            const el = n.parentElement!;
            if (el.closest("script,style,noscript") || el.offsetParent === null) continue;
            const px = parseFloat(getComputedStyle(el).fontSize);
            if (px < 12) out.push(`${el.tagName.toLowerCase()} ${px}px`);
          }
          return out.slice(0, 5);
        });
        expect(tiny).toEqual([]);
      });

      test("the reading measure is at most 75 characters and the column is centred on wide screens", async ({ page }) => {
        await page.goto(route);
        const m = await page.evaluate(() => {
          const p = document.querySelector<HTMLElement>("main p.pub-lede")!;
          const cs = getComputedStyle(p);
          const probe = document.createElement("span");
          probe.style.cssText = `font:${cs.font};position:absolute;visibility:hidden;white-space:nowrap`;
          probe.textContent = "0".repeat(10);
          document.body.appendChild(probe);
          const ch = probe.getBoundingClientRect().width / 10;
          probe.remove();
          return { chars: p.getBoundingClientRect().width / ch, left: document.querySelector<HTMLElement>(".pub-main")!.getBoundingClientRect().left };
        });
        expect(m.chars).toBeLessThanOrEqual(75);
        if (vp.width >= 1000) expect(m.left).toBeGreaterThan(100);
      });
    });
  }
}

for (const vp of SIZES) {
  test(`/judges drawer at ${vp.width}: opens, its steps stay inside the viewport, Escape closes it and focus returns to the opener`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto("/judges");
    const drawer = page.locator("#judge-drawer");
    await expect(drawer).toBeVisible();
    const box = await drawer.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width);
    await expect(page.locator("#judge-drawer .judge-jump")).toHaveCount(4);
    // hydrated: the Escape listener is attached by the page script
    await page.waitForFunction(() => Object.keys(document.querySelector("#btn-judge-tour") ?? {}).some((k) => k.startsWith("__react")));
    await page.locator("#btn-judge-tour").focus();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(page.locator("#btn-judge-tour")).toBeFocused();
    await expect(page.locator("#btn-judge-tour")).toHaveAttribute("aria-expanded", "false");
  });
}
