// MKT 7.6 (MKT-R13.4, MKT-R13.6; MKT-P29). Every built marketing route at 360x800 and 1440x900: axe-core with zero serious or
// critical findings, controls at least 44x44, text at least 12 px, one h1, landmarks and a skip link, the trailer's caption and
// transcript on the home page, no horizontal scroll, and no layout shift above the configured CLS while the page settles.
// Routes still waiting on a task (docs/interfaces.md 6.1) are listed by the last test, so a skipped route is named, never silent.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import { marketingRoutes } from "./helpers/marketing-routes";
import { serveDist } from "./helpers/static-dist";

// Measured on the built, prerendered output served as files (not `vite dev`, whose stylesheet arrives late and shifts every page).
let site: Awaited<ReturnType<typeof serveDist>>;
test.beforeAll(async () => { site = await serveDist(); });
test.afterAll(async () => { await site?.close(); });

const { built, pending } = marketingRoutes();
const cfg = JSON.parse(fs.readFileSync("config/marketing.json", "utf8"));
const SIZES = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];

for (const vp of SIZES) {
  // MKT 6.9: the 404 route has no path of its own; an unknown path is how a visitor meets it (the prerendered 404.html).
  for (const route of [...built, "/no-such-page"]) {
    test.describe(`${route} at ${vp.width}`, () => {
      test.use({ viewport: vp });

      test("axe, one h1, landmarks, skip link, no horizontal scroll", async ({ page }) => {
        await page.goto(site.url + route);
        await page.waitForLoadState("networkidle");
        // /tales moves on to /shelf in script; judge what the visitor ends on.
        await expect(page.locator("h1").first()).toBeVisible();
        // Judge the settled page: axe reads a text's opacity at the moment it runs, so a line still fading in (the night head's call,
        // 1.1 s delay) reads as low contrast. Finite running animations are awaited, capped at 4 s (a paused one, such as the home
        // trailer's, never finishes); looping ones (the eyes) are left running.
        await page.evaluate(() => Promise.race([
          Promise.all(document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => null))),
          new Promise((r) => setTimeout(r, 4000)),
        ]));
        const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);

        expect(await page.locator("h1:visible").count(), "exactly one visible h1").toBe(1);
        expect(await page.locator("main, [role=main]").count(), "a main landmark").toBe(1);
        expect(await page.locator("header, [role=banner]").count(), "a banner landmark").toBeGreaterThanOrEqual(1);
        expect(await page.locator("footer, [role=contentinfo]").count(), "a contentinfo landmark").toBeGreaterThanOrEqual(1);
        const skip = page.locator("a.mkt-skip, a[href='#main']").first();
        await expect(skip).toBeAttached();
        const target = (await skip.getAttribute("href"))!.slice(1);
        expect(await page.locator(`#${target}`).count(), "the skip link's target exists").toBe(1);

        const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(o.sw, "no horizontal scroll").toBeLessThanOrEqual(o.cw);
      });

      test("every control is at least 44x44 and every text at least 12 px", async ({ page }) => {
        await page.goto(site.url + route);
        await page.waitForLoadState("networkidle");
        await expect(page.locator("h1").first()).toBeVisible();
        const small = await page.evaluate(() => {
          const out: string[] = [];
          for (const e of document.querySelectorAll<HTMLElement>("button, input:not([type=hidden]), select, textarea, [role=button], summary, nav a, footer a, main li > a, a.mkt-btn, a.pub-button, a.mkt-skip")) {
            const r = e.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (e.classList.contains("mkt-skip") && getComputedStyle(e).position === "absolute" && r.right < 0) continue; // off-screen until focused
            if (r.width < 44 || r.height < 44) out.push(`${e.tagName.toLowerCase()} "${(e.textContent ?? "").trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
          }
          return out;
        });
        expect(small).toEqual([]);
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

      test("no layout shift above the configured CLS while the page loads and settles", async ({ page }) => {
        await page.addInitScript(() => {
          (window as any).__cls = 0;
          new PerformanceObserver((l) => { for (const e of l.getEntries() as any[]) if (!e.hadRecentInput) (window as any).__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
        });
        await page.goto(site.url + route);
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
        const cls = await page.evaluate(() => (window as any).__cls as number);
        expect(cls, `CLS ${cls}`).toBeLessThanOrEqual(cfg.budgets.cls);
      });
    });
  }
}

test.describe("the trailer's caption and transcript on the home page", () => {
  test("a transcript and a text alternative are in the page, reachable without playing", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(site.url + "/");
    await page.waitForLoadState("networkidle");
    const transcript = page.locator(".mkt-trailer-transcript");
    await expect(transcript).toHaveCount(1);
    await transcript.locator("summary").click();
    expect(await transcript.locator("li").count(), "a transcript with timed lines").toBeGreaterThan(2);
    // The poster plate has alt text (axe image-alt is part of the run above); the trailer region names itself.
    expect(await page.locator("[aria-label*='railer' i], section:has(.mkt-trailer-transcript) h2").count()).toBeGreaterThan(0);
  });
});

test("routes the pin still lists as waiting on a task are named here, not silently skipped", () => {
  const names = pending.map((p) => `${p.url} (${p.status})`);
  console.log(`marketing-a11y: not visited, waiting on a task: ${names.join(", ") || "none"}`);
  // Every pending route must be one of the two this spec knows about; a new one must be added to the checks above on purpose.
  expect(names.every((n) => /^(\/press|404) \(task \d\.\d\)$/.test(n)), names.join(", ")).toBe(true);
  // MKT 7.6: with /press (6.7) and the 404 route (6.9) built, every marketing route is visited above.
  expect(names, "no marketing route left unvisited").toEqual([]);
  expect(built).toContain("/press");
});
