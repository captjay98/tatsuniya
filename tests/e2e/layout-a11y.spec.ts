// READ 4.3 (READ-R10.1 to R10.5, READ-P19, READ-P20): layout and accessibility at the three viewports, with axe.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { VIEWPORTS, openReader, watch } from "./reader-helpers";

const noSideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth);

/** Visible text elements whose own text is set below 12 px. */
const smallText = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const el = n.parentElement!;
      if (el.closest("script,style,[hidden],canvas")) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (cs.display === "none" || cs.visibility === "hidden" || r.width < 2 || r.height < 2) continue;
      if (cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)") continue; // visually hidden helpers
      if (parseFloat(cs.fontSize) < 12) out.push(`${el.tagName}#${el.id}.${el.className} ${cs.fontSize} "${n.textContent.trim().slice(0, 24)}"`);
    }
    return out;
  });

/** Let the sheet's open transition finish so axe does not read a half-faded colour. */
const settle = (page: Page) =>
  page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => null))));

const axe = async (page: Page) => {
  await settle(page);
  return new AxeBuilder({ page })
    // WCAG A and AA only; the plate canvas and the decorative layers are not text.
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
};

const DIALOGS = [
  { name: "settings", opener: "#btn-settings", panel: "#settings-dialog" },
  { name: "source", opener: "#btn-source", panel: "#source-dialog" },
  { name: "more", opener: "#btn-more", panel: "#more-popover" },
];

for (const vp of VIEWPORTS) {
  test.describe(`layout and a11y at ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("no side scroll, text >= 12 px, no axe violations on the reader", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      expect(await noSideScroll(page), "scrollWidth === clientWidth").toBe(true);
      expect(await smallText(page), "text below 12 px").toEqual([]);
      const res = await axe(page);
      expect(res.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
      expect(problems).toEqual([]);
    });

    test("the gate has no side scroll and no axe violations", async ({ page }) => {
      await openReader(page, { pass: false });
      expect(await noSideScroll(page)).toBe(true);
      expect(await smallText(page)).toEqual([]);
      const res = await axe(page);
      expect(res.violations.map((v) => v.id)).toEqual([]);
    });

    for (const d of DIALOGS) {
      test(`${d.name}: keyboard open, Tab stays inside, Escape closes, focus returns, close button, no side scroll`, async ({ page }) => {
        await openReader(page);
        const phone = vp.width < 700;
        // On a phone Settings lives in the More menu; Source sits on the bottom bar (owner ruling 2, 27 Nov 2026,
        // phone-not-too-full.spec.ts: #btn-source on the bar at 44x44 or more, only btn-settings in overflow).
        const viaMore = phone && d.opener === "#btn-settings";
        const opener = page.locator(viaMore ? "#btn-more" : d.opener);
        await opener.focus();
        await page.keyboard.press("Enter");
        if (viaMore) {
          await page.locator("#act-settings").focus();
          await page.keyboard.press("Enter");
        }
        const panel = page.locator(d.panel);
        await expect(panel).toBeVisible();
        expect(await noSideScroll(page), "no side scroll while open").toBe(true);
        expect(await smallText(page), "text below 12 px while open").toEqual([]);
        const res = await axe(page);
        expect(res.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
        // a reachable close control (dialogs only; the popover closes by Escape or light dismiss)
        if (d.panel !== "#more-popover") {
          const close = panel.locator(".icon-close").first();
          await expect(close, "close button").toBeVisible();
          const box = (await close.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        // Tab never leaves the open panel for the page behind (modal dialogs)
        if (d.panel !== "#more-popover") {
          const inside = new Set<string>();
          let afterBody = false;
          let wasBody = false;
          for (let i = 0; i < 12; i++) {
            await page.keyboard.press("Tab");
            // a modal dialog may hand focus to the browser chrome (activeElement = body) but never to the page behind it
            const st = await page.evaluate((s) => {
              const a = document.activeElement as HTMLElement | null;
              return { body: a === document.body, in: !!a?.closest(s), key: a ? `${a.id}|${a.tagName}|${a.getAttribute("aria-label") ?? ""}|${a.textContent?.trim().slice(0, 20)}` : "" };
            }, d.panel);
            expect(st.body || st.in, "focus inside the dialog or on the browser chrome").toBe(true);
            if (st.in) {
              inside.add(st.key);
              if (wasBody) afterBody = true;
            }
            wasBody = st.body;
          }
          expect(inside.size, "Tab reaches at least two controls inside the dialog").toBeGreaterThanOrEqual(2);
          // if focus ever left to the chrome, the next Tab must land back inside the dialog
          if (wasBody || afterBody) expect(afterBody || !wasBody, "Tab after the chrome returns inside the dialog").toBe(true);
        }
        await page.keyboard.press("Escape");
        await expect(panel).toBeHidden();
        expect(await page.evaluate(() => document.activeElement?.id), "focus returns to the opener").toBe(
          viaMore ? "btn-more" : d.opener.slice(1),
        );
      });
    }

    test("every visible control has a focus ring and is reachable by Tab", async ({ page }) => {
      await openReader(page);
      const seen = new Set<string>();
      const noRing: string[] = [];
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => {
          const e = document.activeElement as HTMLElement | null;
          if (!e || e === document.body) return null;
          const cs = getComputedStyle(e);
          const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
          const shadow = cs.boxShadow !== "none";
          return { key: `${e.id || e.tagName + "." + e.className}|${e.getAttribute("aria-label") ?? e.textContent?.trim().slice(0, 20)}|${Math.round(e.getBoundingClientRect().x)},${Math.round(e.getBoundingClientRect().y)}`, ring: outline || shadow };
        });
        if (!info) continue;
        if (seen.has(info.key)) break;
        seen.add(info.key);
        if (!info.ring) noRing.push(info.key);
      }
      expect(seen.size, `controls reached by Tab: ${[...seen].join(",")}`).toBeGreaterThan(5);
      expect(noRing, "controls without a visible focus ring").toEqual([]);
    });
  });
}
