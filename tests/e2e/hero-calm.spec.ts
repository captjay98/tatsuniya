// MKT 4.5 (MKT-R2.5, MKT-R17.2; MKT-P6, MKT-P30). The Calm hero: the lit plate as a static image with the same text and actions, for
// Reduced Motion, Gentle, no JavaScript, and the "Calm" control (local storage only).
import { test, expect, type Page } from "@playwright/test";
import { watch } from "./reader-helpers";

test.use({ viewport: { width: 390, height: 844 } });

const lx = (page: Page) => page.locator("#hero-stage").evaluate((e) => (e as HTMLElement).style.getPropertyValue("--lx"));

async function expectStatic(page: Page, why: string) {
  const stage = page.locator("#hero-stage");
  await expect(stage).toHaveAttribute("data-calm", why);
  await expect(stage).toHaveAttribute("data-live", "false");
  const a = await lx(page);
  await page.waitForTimeout(1600);
  expect(await lx(page), "the lamp did not move").toBe(a);
  expect(await stage.getAttribute("data-phase")).toBeNull();
  await expect(page.locator(".mkt-hero-hint")).toBeHidden();
  await expect(page.getByRole("button", { name: "Light the lamp" })).toHaveCount(0);
}

async function expectSameContent(page: Page) {
  await expect(page.locator("h1")).toHaveText("Tatsuniya");
  await expect(page.locator(".mkt-hero-sentence")).toBeVisible();
  await expect(page.getByRole("link", { name: "Read a tale free" })).toBeVisible();
  await expect(page.locator(".mkt-hero-plate")).toHaveAttribute("data-mkt-label", "AI-assisted art");
  await expect(page.locator(".mkt-hero-lit img").first()).toBeVisible();
}

test.describe("Reduced Motion in the system", () => {
  test.use({ reducedMotion: "reduce" });
  test("shows the static Calm hero, with the same text and actions", async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.goto("/");
    await expect(page.locator("#hero-stage[data-calm=reduced-motion]")).toBeAttached({ timeout: 15_000 });
    await expectStatic(page, "reduced-motion");
    await expectSameContent(page);
    expect(await page.locator(".mkt-hero-lit").evaluate((e) => getComputedStyle(e).filter)).toMatch(/brightness\(1\)|none/);
    expect(problems).toEqual([]);
  });
});

test("Gentle in the reader's settings shows the Calm hero", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tatsuniya.settings.v2", JSON.stringify({ frightMode: "gentle" })));
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-calm=gentle]")).toBeAttached({ timeout: 15_000 });
  await expectStatic(page, "gentle");
  await expectSameContent(page);
});

test("the in-app Reduced Motion switch shows the Calm hero", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tatsuniya.settings.v2", JSON.stringify({ reducedMotion: true })));
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-calm=reduced-motion]")).toBeAttached({ timeout: 15_000 });
  await expectStatic(page, "reduced-motion");
});

test.describe("no JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the server-rendered page is the Calm hero: plate, label, name, sentence and the primary link; no dead buttons", async ({ page }) => {
    await page.goto("/");
    await expectSameContent(page);
    await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", "false");
    await expect(page.getByRole("button", { name: /Light the lamp|Sound on|Calm/ })).toHaveCount(0);
    await expect(page.locator(".mkt-hero-notes")).toContainText("Night level");
  });
});

test("the Calm control stops the motion, is remembered in local storage only, and can be turned off", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-live=true]")).toBeAttached({ timeout: 15_000 });
  const calm = page.locator(".mkt-hero").getByRole("button", { name: "Calm" });
  const r = (await calm.boundingBox())!;
  expect(r.width).toBeGreaterThanOrEqual(44);
  expect(r.height).toBeGreaterThanOrEqual(44);
  expect(await calm.getAttribute("aria-pressed")).toBe("false");
  await calm.click();
  await expect(page.locator("#hero-stage[data-calm=chosen]")).toBeAttached();
  await expectStatic(page, "chosen");
  expect(await calm.getAttribute("aria-pressed")).toBe("true");
  const kept = await page.evaluate(() => ({ calm: localStorage.getItem("tatsuniya.hero.calm"), settings: localStorage.getItem("tatsuniya.settings.v2"), cookie: document.cookie }));
  expect(kept).toEqual({ calm: "1", settings: null, cookie: "" });
  await page.reload();
  await expect(page.locator("#hero-stage[data-calm=chosen]")).toBeAttached({ timeout: 15_000 });
  await page.locator(".mkt-hero").getByRole("button", { name: "Calm" }).click();
  await expect(page.locator("#hero-stage[data-live=true]")).toBeAttached();
  expect(await page.evaluate(() => localStorage.getItem("tatsuniya.hero.calm"))).toBeNull();
});

test("Calm is not turned off by the control when Reduced Motion forces it, and the page says why", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tatsuniya.settings.v2", JSON.stringify({ reducedMotion: true })));
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-calm=reduced-motion]")).toBeAttached({ timeout: 15_000 });
  await expect(page.locator(".mkt-hero").getByRole("button", { name: "Calm" })).toBeDisabled();
  await expect(page.locator(".mkt-hero-calmwhy")).toHaveText("Calm is on because Reduced Motion is set.");
});

test("a store that refuses the write says 'not saved' and keeps Calm for this visit", async ({ page }) => {
  await page.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k: string, v: string) { if (k === "tatsuniya.hero.calm") throw new Error("quota"); return set.call(this, k, v); };
  });
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-live=true]")).toBeAttached({ timeout: 15_000 });
  await page.locator(".mkt-hero").getByRole("button", { name: "Calm" }).click();
  await expect(page.locator("#hero-stage[data-calm=chosen]")).toBeAttached();
  await expect(page.locator(".mkt-hero-calmwhy")).toHaveText("Not saved. Calm is on for this visit only.");
});

// Review B-1: the reader saves settings to IndexedDB and then deletes the localStorage copy, so the hero must read them through the
// shared storage. These tests put the record in IndexedDB only.
async function putSettingsInIdb(page: Page, record: unknown) {
  await page.goto("/offline.html");
  await page.evaluate(async (json) => {
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open("tatsuniya", 1);
      open.onupgradeneeded = () => { open.result.createObjectStore("kv"); };
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction("kv", "readwrite");
        tx.objectStore("kv").put(json, "tatsuniya.settings.v2");
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
    });
    localStorage.removeItem("tatsuniya.settings.v2");
  }, JSON.stringify(record));
}

test("Gentle saved in IndexedDB (not localStorage) shows the Calm hero, and the hero is never live first", async ({ page }) => {
  await putSettingsInIdb(page, { frightMode: "gentle" });
  await page.addInitScript(() => {
    (window as any).__live = [];
    new MutationObserver(() => {
      const s = document.querySelector("#hero-stage");
      if (s && s.getAttribute("data-live") === "true") (window as any).__live.push(performance.now());
    }).observe(document, { subtree: true, attributes: true, childList: true });
  });
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-calm=gentle]")).toBeAttached({ timeout: 15_000 });
  await expectStatic(page, "gentle");
  expect(await page.evaluate(() => (window as any).__live), "the hero was never live").toEqual([]);
});

test("the in-app Reduced Motion switch saved in IndexedDB shows the Calm hero", async ({ page }) => {
  await putSettingsInIdb(page, { reducedMotion: true });
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-calm=reduced-motion]")).toBeAttached({ timeout: 15_000 });
  await expectStatic(page, "reduced-motion");
});

test("when no store can be read the hero stays Calm", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", { get() { throw new Error("blocked"); } });
    Storage.prototype.getItem = function () { throw new Error("blocked"); };
  });
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-calm]")).toBeAttached({ timeout: 15_000 });
  await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", "false");
});

// Review S-1: a finger on the Calm plate must be able to scroll the page; only the live stage takes the touch.
test("touch-action is none only while the hero is live", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-live=true]")).toBeAttached({ timeout: 15_000 });
  expect(await page.locator("#hero-stage").evaluate((e) => getComputedStyle(e).touchAction)).toBe("none");
  await page.locator(".mkt-hero").getByRole("button", { name: "Calm" }).click();
  await expect(page.locator("#hero-stage[data-live=false]")).toBeAttached();
  expect(await page.locator("#hero-stage").evaluate((e) => getComputedStyle(e).touchAction)).not.toBe("none");
});

test.describe("no JavaScript touch", () => {
  test.use({ javaScriptEnabled: false });
  test("the server-rendered Calm stage does not take the touch", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator("#hero-stage").evaluate((e) => getComputedStyle(e).touchAction)).not.toBe("none");
  });
});
