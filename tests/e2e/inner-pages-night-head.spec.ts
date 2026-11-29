// Every marketing page except home shares the home's header (owner, 28 Nov 2026): no logo, no bar, no button row. The call opens the page,
// two ember eyes in the corner are the menu, and the pages come out of the dark when they open (a <details>, so it works with no script;
// Escape and focus-return come from the lazy night-watch module). In a real browser (TE-6).
import { test, expect, type Page } from "@playwright/test";
import { watch } from "./reader-helpers";

const ROUTES: { path: string; current?: string }[] = [
  { path: "/how-its-made", current: "/how-its-made" },
  { path: "/pricing", current: "/pricing" },
  { path: "/faq", current: "/faq" },
  { path: "/sources", current: "/sources" },
  { path: "/press" },
];
const SIZES = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];
type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function open(page: Page, path: string) {
  // /judges opens its own first-visit tour, whose Escape handler is a separate thing: mark it seen so this spec tests the head alone.
  await page.addInitScript(() => { try { localStorage.setItem("tatsuniya.tour.v2", JSON.stringify({ seen: true })); } catch { /* blocked */ } });
  await page.goto(path);
  await expect(page.locator("header.mkt-night")).toHaveCount(1);
  await expect(page.locator('.mkt-eyes[data-armed="true"]')).toHaveCount(1, { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

for (const vp of SIZES) {
  for (const r of ROUTES) {
    test(`${r.path} at ${vp.width}: the night head, no logo or bar, the eyes open the pages`, async ({ page, baseURL }) => {
      await page.setViewportSize(vp);
      const problems = watch(page, baseURL);
      await open(page, r.path);
      for (const gone of [".mkt-head", ".mkt-brand", ".mkt-nav", "header .mkt-button"]) await expect(page.locator(gone), gone).toHaveCount(0);
      await expect(page.locator(".mkt-night-say")).toContainText("Ga ta nan");

      const summary = page.locator(".mkt-eyes-summary");
      const sb = (await summary.boundingBox()) as Box;
      expect(sb.width).toBeGreaterThanOrEqual(44);
      expect(sb.height).toBeGreaterThanOrEqual(44);
      expect(sb.x + sb.width).toBeLessThanOrEqual(vp.width);
      const h1 = (await page.locator("main h1").first().boundingBox()) as Box;
      expect(overlap(sb, h1), "eyes over the page title").toBe(false);
      expect(overlap((await page.locator(".mkt-night-say").boundingBox()) as Box, h1), "call over the page title").toBe(false);

      await expect(page.locator(".mkt-eyes-sheet")).toBeHidden();
      await summary.click();
      const links = page.locator(".mkt-eyes-sheet a");
      await expect(links).toHaveCount(6);
      await expect(links.first()).toHaveAttribute("href", "/");
      for (const a of await links.all()) {
        await expect(a).toBeVisible();
        expect(((await a.boundingBox()) as Box).height).toBeGreaterThanOrEqual(44);
      }
      const current = page.locator('.mkt-eyes-sheet a[aria-current="page"]');
      if (r.current) await expect(current).toHaveAttribute("href", r.current);
      else await expect(current).toHaveCount(0);

      await page.keyboard.press("Escape");
      await expect(page.locator(".mkt-eyes-sheet")).toBeHidden();
      await expect(summary).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      expect(problems).toEqual([]);
    });
  }
}

test("the eyes blink on an inner page, and hold still under Reduced Motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "/faq");
  expect(await page.locator(".mkt-eye").first().evaluate((e) => getComputedStyle(e).animationName)).toContain("blink");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await page.locator(".mkt-eye").first().evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
});

test("the in-app Gentle level also holds the eyes still", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "/faq");
  await page.evaluate(() => document.documentElement.setAttribute("data-fright", "gentle"));
  expect(await page.locator(".mkt-eye").first().evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
});

test("a page that is not found has the head too, and links home", async ({ page }) => {
  await open(page, "/no-such-page-here");
  await page.locator(".mkt-eyes-summary").click();
  await expect(page.locator('.mkt-eyes-sheet a[href="/"]')).toBeVisible();
});

// The bodies follow the home sections' pattern: nothing boxed, the ember thread, italic headings. Inputs keep their own borders (a field
// must look like a field).
for (const width of [360, 1440]) {
  test(`at ${width}: Pricing and Sources lose their boxes, and Free is the lit tier`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/pricing", "/sources"]) {
      await open(page, path);
      const boxes = await page.locator(".pub-card, .pub-form").evaluateAll((els) => els.map((e) => { const s = getComputedStyle(e); return { w: s.borderTopWidth + "/" + s.borderLeftWidth + "/" + s.borderRightWidth, bg: s.backgroundColor }; }));
      expect(boxes.length, path).toBeGreaterThan(0);
      for (const b of boxes) { expect(b.w, `${path} border`).toBe("0px/0px/0px"); expect(b.bg, `${path} bg`).toBe("rgba(0, 0, 0, 0)"); }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    }
  });

  test(`at ${width}: How it's made, the FAQ and Press open with an italic title and an ember thread`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/how-its-made", "/faq", "/press"]) {
      await open(page, path);
      const h = await page.locator("main h1").first().evaluate((e) => ({ style: getComputedStyle(e).fontStyle, thread: getComputedStyle(e.closest("article")!, "::before").height }));
      expect(h.style, path).toBe("italic");
      expect(Number.parseFloat(h.thread), `${path} thread`).toBeGreaterThan(0);
      const h2 = await page.locator("main article h2").first().evaluate((e) => getComputedStyle(e).fontStyle);
      // The FAQ's group headings are small uppercase labels, not titles (review S-13); every other first h2 is italic.
      expect(h2, `${path} h2`).toBe(path === "/faq" ? "normal" : "italic");
    }
  });
}

// Owner, 28 Nov 2026: at 1440 the How it's made and FAQ text sat in a narrow column with the right half of the page empty.
test("at 1440, How it's made and the FAQ use the width: each section puts its heading beside its text, and nothing runs past the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/how-its-made", "/faq"]) {
    await open(page, path);
    const main = (await page.locator("main").boundingBox())!;
    const rows = await page.locator("main article > section:not([data-journey])").evaluateAll((els) => els.slice(0, 4).map((s) => {
      const h = s.querySelector("h2")!.getBoundingClientRect(), p = s.querySelector(".mkt-faq-list, p, ul, ol, .mkt-table-wrap")!.getBoundingClientRect();
      return { hRight: h.right, pLeft: p.left, hTop: h.top, pTop: p.top, pRight: p.right };
    }));
    for (const r of rows) {
      expect(r.pLeft, `${path}: text sits beside the heading`).toBeGreaterThan(r.hRight - 1);
      expect(Math.abs(r.pTop - r.hTop), `${path}: on the same row`).toBeLessThan(40);
      expect(r.pRight, `${path}: inside the page`).toBeLessThanOrEqual(main.x + main.width + 1);
    }
    const used = Math.max(...rows.map((r) => r.pRight)) - main.x;
    expect(used / main.width, `${path}: uses most of the page`).toBeGreaterThan(0.75);
  }
});
