// LIB 2.1. Requirements LIB-R1.1 to LIB-R1.7. Properties LIB-P3 (server-rendered), LIB-P4 (preferences persist).
import { test, expect, type Page } from "@playwright/test";

const LAUNCH = ["auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town"];
const STRETCH = ["goat-hyena", "gizo-hyena-cubs", "gizo-lion"];
const FULL_DARK = ["auta-dodo", "dodo-magic-door", "cheated-death", "baby-witch-town"];
// Grouped by night (Late Night folk-horror first, then Evening, then lighter Dusk fables), build order inside each group, then Coming.
const BY_TIER = ["auta-dodo", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town", "gizo-greedy-birds", "lion-leopard", ...STRETCH];
const SIZES = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];

/** Go to the shelf and wait until React has hydrated, so a click is not lost before the handlers exist. */
async function openShelf(page: Page) {
  await page.goto("/shelf");
  await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
}

test.describe("shelf with JavaScript disabled (LIB-P3)", () => {
  test.use({ javaScriptEnabled: false });
  test("the server-rendered page lists the seven launch tales by tier, in build order inside each tier, with links", async ({ page }) => {
    await page.goto("/shelf");
    const cards = page.locator("[data-tale]");
    await expect(cards.first()).toBeVisible();
    expect(await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-tale")))).toEqual(BY_TIER);
    for (const s of LAUNCH) await expect(page.locator(`[data-tale="${s}"] a[href="/tales/${s}"]`)).toHaveCount(1);
    for (const s of STRETCH) await expect(page.locator(`[data-tale="${s}"] a`)).toHaveCount(0);
    await expect(page.getByText("Seven tales, with more to come")).toBeVisible();
  });
});

for (const vp of SIZES) {
  test.describe(`shelf ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("cards, badges, free marker, count, no horizontal scroll, no console error", async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
      page.on("pageerror", (e) => errors.push(e.message));
      await openShelf(page);
      await expect(page.locator("[data-tale]")).toHaveCount(10);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await expect(page.locator("[data-free-marker]")).toHaveCount(3);
      await expect(page.locator("[data-tale='gizo-greedy-birds'] [data-free-marker]")).toHaveText("Free");
      await expect(page.locator("[data-free-count]")).toContainText("3");
      await expect(page.locator("[data-tale='auta-dodo'] [data-fright-badge]")).toHaveText("Full Dark");
      await expect(page.locator("[data-tale='auta-dodo'] [data-status-badge]")).toHaveText("Modern Boko draft");
      // A stretch card says Coming, has no Read link, no Free marker (LIB-R1.7).
      for (const s of STRETCH) {
        await expect(page.locator(`[data-tale="${s}"]`)).toContainText("Coming");
        await expect(page.locator(`[data-tale="${s}"] a, [data-tale="${s}"] [data-free-marker]`)).toHaveCount(0);
      }
      expect(errors).toEqual([]);
    });

    test("every control is at least 44x44 and text at least 12 px", async ({ page }) => {
      await openShelf(page);
      await expect(page.locator("[data-filter]").first()).toBeVisible();
      const small = await page.evaluate(() => {
        const bad: string[] = [];
        for (const el of document.querySelectorAll<HTMLElement>("main a, main button, main [role=switch], main input")) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.width < 44 || r.height < 44)) bad.push(`${el.tagName} ${el.textContent?.trim().slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
        for (const el of document.querySelectorAll<HTMLElement>("main *")) {
          if (el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()) && parseFloat(getComputedStyle(el).fontSize) < 12) bad.push(`text ${el.tagName} ${getComputedStyle(el).fontSize}`);
        }
        return bad;
      });
      expect(small).toEqual([]);
    });

    test("the Late Night filter keeps the tier; All brings the rest back", async ({ page }) => {
      await openShelf(page);
      await page.locator("[data-filter='Late Night']").click();
      const shown = await page.locator("[data-tale]:visible").evaluateAll((els) => els.map((e) => e.getAttribute("data-tale")));
      expect(shown).toEqual(expect.arrayContaining(["auta-dodo", "baby-witch-town"]));
      expect(shown).not.toContain("gizo-greedy-birds");
      await page.locator("[data-filter='All']").click();
      await expect(page.locator("[data-tale]")).toHaveCount(10);
    });

    test("there is no Family Mode switch, and the four full-dark tales are on the shelf (removed 28 Nov 2026)", async ({ page }) => {
      await openShelf(page);
      await expect(page.getByRole("switch")).toHaveCount(0);
      await expect(page.getByText(/family mode/i)).toHaveCount(0);
      for (const s of FULL_DARK) await expect(page.locator(`[data-tale="${s}"]`)).toHaveCount(1);
      await expect(page.locator("[data-tale='gizo-greedy-birds']")).toHaveCount(1);
    });

    test("the filter survives a reload (LIB-P4)", async ({ page }) => {
      await openShelf(page);
      await page.locator("[data-filter='Evening']").click();
      // The write is asynchronous; a reader takes longer than a test to press reload. Wait for the stored record.
      await expect.poll(() => page.evaluate(async () => {
        const raw = await new Promise<string | undefined>((resolve) => {
          const open = indexedDB.open("tatsuniya", 1);
          open.onerror = () => resolve(undefined);
          open.onupgradeneeded = () => { open.result.createObjectStore("kv"); };
          open.onsuccess = () => {
            const db = open.result;
            const req = db.transaction("kv", "readonly").objectStore("kv").get("tatsuniya.settings.v2");
            req.onsuccess = () => { db.close(); resolve(typeof req.result === "string" ? req.result : undefined); };
            req.onerror = () => { db.close(); resolve(undefined); };
          };
        });
        const s = raw ? JSON.parse(raw) : {};
        return `${s.filter}`;
      })).toBe("Evening");
      await page.reload();
      await expect(page.locator("[data-filter='Evening']")).toHaveAttribute("aria-pressed", "true");
    });
  });
}

test("reduced motion: the page has no card animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openShelf(page);
  const anim = await page.evaluate(() => [...document.querySelectorAll("[data-tale]")].some((el) => getComputedStyle(el).animationName !== "none"));
  expect(anim).toBe(false);
});

// Reviewer 27 Nov: on a phone the Roman-numeral watermark sat on top of the folio line. Measure text rects, not the box.
test("the numeral watermark never covers the folio line, on a phone or a desktop", async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await openShelf(page);
    const hits = await page.evaluate(() => {
      const out: string[] = [];
      for (const card of Array.from(document.querySelectorAll(".shelf-card"))) {
        const n = card.querySelector(".shelf-roman")?.getBoundingClientRect();
        const k = card.querySelector(".shelf-folio-kicker");
        if (!n || !k) continue;
        const r = document.createRange();
        r.selectNodeContents(k);
        for (const t of Array.from(r.getClientRects())) {
          if (t.width > 0 && t.left < n.right && t.right > n.left && t.top < n.bottom && t.bottom > n.top) out.push((card.getAttribute("data-slug") ?? card.id) + " " + k.textContent);
        }
      }
      return out;
    });
    expect(hits, `${size.width}px`).toEqual([]);
  }
});
