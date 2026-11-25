// LIB review follow-ups (23 Nov 2026): SF-1 landing links, SF-2 Family Mode banner, SF-3 credit lines, SF-6 first fright level.
import { test, expect, type Page } from "@playwright/test";
import { HAS_READER, SHELF_ENTRIES } from "../../src/lib/shelf-data";

const SIZES = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];

async function storedProgress(page: Page): Promise<{ tales: Record<string, { beatIdx: number; frightMode: string }> } | null> {
  return page.evaluate(async () => {
    const key = "tatsuniya.progress.v2";
    const fromIdb = await new Promise<string | undefined>((resolve) => {
      const open = indexedDB.open("tatsuniya", 1);
      open.onerror = () => resolve(undefined);
      open.onupgradeneeded = () => { open.result.createObjectStore("kv"); };
      open.onsuccess = () => {
        const db = open.result;
        const req = db.transaction("kv", "readonly").objectStore("kv").get(key);
        req.onsuccess = () => { db.close(); resolve(typeof req.result === "string" ? req.result : undefined); };
        req.onerror = () => { db.close(); resolve(undefined); };
      };
    });
    const raw = fromIdb ?? localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  });
}

for (const vp of SIZES) {
  test.describe(`library review fixes ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("SF-3: a Rattray card names Malam Shaihu and a Tremearne card names Hausa Folk-Tales", async ({ page }) => {
      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      await expect(page.locator("[data-tale='lion-leopard'] .shelf-source")).toContainText("Malam Shaihu");
      await expect(page.locator("[data-tale='auta-dodo'] .shelf-source")).toContainText("Hausa Folk-Tales");
    });

    test("SF-1: a readable tale's landing page has a title, credit, Read link and a way back", async ({ page }) => {
      await page.goto("/tales/auta-dodo");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("How Auta Killed Dodo");
      await expect(page.locator("main")).toContainText("Tremearne");
      await expect(page.locator("[data-content-notes]")).toContainText("killing");
      await expect(page.getByRole("link", { name: "Read" })).toHaveAttribute("href", "/tales/auta-dodo/read");
      await expect(page.getByRole("link", { name: "Back to the shelf" })).toHaveAttribute("href", "/shelf");
    });

    test("SF-1: a Coming tale's landing page has no Read link", async ({ page }) => {
      // Derived from the shelf gate (PR-9): the first catalogue tale with no reader (a stretch tale once all seven launch tales have one).
      const coming = SHELF_ENTRIES.find((e) => !HAS_READER.has(e.slug));
      expect(coming, "at least one catalogue tale is Coming").toBeTruthy();
      await page.goto(`/tales/${coming!.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(coming!.title.en);
      await expect(page.locator("[data-status-badge]")).toHaveText("Coming");
      await expect(page.getByRole("link", { name: "Read" })).toHaveCount(0);
      await expect(page.getByRole("link", { name: "Back to the shelf" })).toHaveAttribute("href", "/shelf");
    });

    test("S-2: both landing pages fit 360 px with no sideways scroll, controls at least 44x44 and text at least 12 px", async ({ page }) => {
      for (const slug of ["auta-dodo", "goat-hyena"]) {
        await page.goto(`/tales/${slug}`);
        await expect(page.locator(`[data-landing="${slug}"]`)).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        const small = await page.evaluate(() => {
          const bad: string[] = [];
          for (const el of document.querySelectorAll<HTMLElement>("main a, main button")) {
            const r = el.getBoundingClientRect();
            if (r.width && (r.width < 44 || r.height < 44)) bad.push(`${el.tagName} ${el.textContent?.trim().slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`);
          }
          for (const el of document.querySelectorAll<HTMLElement>("main *")) {
            if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()) && parseFloat(getComputedStyle(el).fontSize) < 12) bad.push(`text ${el.tagName} ${getComputedStyle(el).fontSize}`);
          }
          return bad;
        });
        expect(small, slug).toEqual([]);
      }
    });

    test("SF-2: Family Mode removes a full-dark tale from the Continue banner, and turning it off brings it back", async ({ page }) => {
      await page.addInitScript(() => {
        if (localStorage.getItem("tatsuniya.progress.v2")) return;
        localStorage.setItem("tatsuniya.progress.v2", JSON.stringify({ lastTaleId: "auta-dodo", tales: { "auta-dodo": { beatIdx: 2, frightMode: "night", completed: false, updatedAt: "2026-11-23T20:00:00.000Z" } } }));
      });
      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      await expect(page.locator("[data-continue]")).toBeVisible();
      const sw = page.getByRole("switch", { name: /family mode/i });
      await sw.click();
      await expect(page.locator("[data-continue]")).toHaveCount(0);
      await sw.click();
      await expect(page.locator("[data-continue]")).toBeVisible();
    });

    test("SF-6: the level the tale opens at (Full Dark after the first run) is stored when the reader is ready, with no interaction", async ({ page }) => {
      await page.addInitScript(() => { localStorage.setItem("tatsuniya_first_run_done", "1"); });
      await page.goto("/tales/auta-dodo/read");
      await expect(page.locator("#reader-root[data-status='ready']")).toBeVisible();
      const shown = await page.evaluate(() => document.documentElement.dataset.fright);
      expect(shown).toBe("fulldark");
      await expect.poll(async () => (await storedProgress(page))?.tales["auta-dodo"]?.frightMode).toBe("fulldark");
    });
  });
}

// Review N-2 and SF-3 (round 2): an unknown slug is a real 404 with a way back; the Rattray card prints the steering line verbatim.
test.describe("review round 2", () => {
  test("N-2: /tales/<unknown> answers 404 and links back to the shelf", async ({ page }) => {
    const res = await page.goto("/tales/no-such-tale");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("link", { name: "Back to the shelf" })).toHaveAttribute("href", "/shelf");
  });

  test("SF-3: the Rattray card shows the steering credit line", async ({ page }) => {
    await page.goto("/shelf");
    await expect(page.locator("[data-tale='lion-leopard'] .shelf-source")).toContainText("Malam Shaihu (author), R. S. Rattray (translator), 1913");
  });
});
