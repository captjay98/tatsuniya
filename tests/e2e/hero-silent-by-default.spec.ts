// MKT 4.4 (MKT-R2.4, MKT-R17.1, MKT-R17.3; MKT-P6, MKT-P38). A fresh profile on "/" starts no AudioContext, no vibration and no media.
// Sound is a press on "Sound on (best with headphones)", after the level and the content notes are on screen.
import { test, expect, type Page } from "@playwright/test";
import { watch } from "./reader-helpers";

test.use({ viewport: { width: 390, height: 844 } });

async function spy(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__spy = { contexts: 0, vibrate: 0, plays: 0, audios: 0 };
    for (const k of ["AudioContext", "webkitAudioContext"]) {
      const Orig = w[k];
      if (!Orig) continue;
      w[k] = function (...a: unknown[]) { w.__spy.contexts += 1; return new Orig(...a); };
      w[k].prototype = Orig.prototype;
    }
    navigator.vibrate = (() => { w.__spy.vibrate += 1; return true; }) as typeof navigator.vibrate;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...a) { w.__spy.plays += 1; return play.apply(this, a as []); };
    const A = w.Audio;
    w.Audio = function (...a: unknown[]) { w.__spy.audios += 1; return new A(...a); };
  });
}
const counts = (page: Page) => page.evaluate(() => (window as any).__spy as { contexts: number; vibrate: number; plays: number; audios: number });

test("nothing sounds, vibrates or autoplays on load, through the whole drift, hint and sweep", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await spy(page);
  await page.goto("/");
  await expect(page.locator("#hero-stage[data-live=true]")).toBeAttached({ timeout: 15_000 });
  await page.waitForTimeout(8500); // past the 7 s of drift and hint, into the sweep
  expect(await counts(page)).toEqual({ contexts: 0, vibrate: 0, plays: 0, audios: 0 });
  expect(await page.locator("audio, video").count()).toBe(0);
  expect(problems).toEqual([]);
});

test("the headphones prompt, the level and the content notes are on screen before any sound", async ({ page }) => {
  await spy(page);
  await page.goto("/");
  const btn = page.getByRole("button", { name: "Sound on (best with headphones)" });
  await expect(btn).toBeVisible();
  const r = (await btn.boundingBox())!;
  expect(r.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator(".mkt-hero-notes")).toContainText("Night level");
  await expect(page.locator(".mkt-hero-notes")).toContainText("killing, eating people, slavery, beating, marriage/wives, death");
  expect(await btn.getAttribute("aria-pressed")).toBe("false");
  expect((await counts(page)).contexts).toBe(0);
});

test("pressing the button starts the bed once, pressing again stops it; vibration is never used", async ({ page }) => {
  await spy(page);
  await page.goto("/");
  const on = page.getByRole("button", { name: "Sound on (best with headphones)" });
  await on.click();
  const off = page.getByRole("button", { name: "Sound off" });
  await expect(off).toBeVisible();
  expect(await off.getAttribute("aria-pressed")).toBe("true");
  await expect.poll(async () => (await counts(page)).contexts).toBe(1);
  await page.waitForTimeout(3500); // long enough for a heartbeat, a breath and a step to be scheduled
  await off.focus();
  await off.click();
  await expect(page.getByRole("button", { name: "Sound on (best with headphones)" })).toBeVisible();
  const c = await counts(page);
  expect(c.contexts).toBe(1);
  expect(c.vibrate).toBe(0);
  expect(c.plays).toBe(0);
});
