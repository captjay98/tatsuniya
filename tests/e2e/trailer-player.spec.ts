// MKT 5.4 (MKT-R3.5, R3.6, R17.1, R17.2; MKT-P12). The trailer never starts by itself: a poster, two start buttons, lazy load on the first
// press, captions, a transcript, a pause control and the Calm cut. Home page `/`, section #trailer.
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
const frame = (page: Page) => page.locator("#trailer .mkt-trailer-frame");
const t = async (page: Page) => Number(await frame(page).getAttribute("data-t"));

test("on load nothing plays: poster, both buttons, notes, transcript, and no media or lazy chunk yet", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  const urls: string[] = [];
  page.on("request", (r) => urls.push(r.url()));
  await spy(page);
  await page.goto("/");
  const sec = page.locator("#trailer");
  await sec.scrollIntoViewIfNeeded();
  await expect(frame(page)).toHaveAttribute("data-state", "poster");
  await expect(sec.locator("img").first()).toBeVisible();
  await expect(frame(page)).toHaveAttribute("data-mkt-label", "AI-assisted art");
  for (const name of ["Play trailer (sound)", "Play without sound"]) {
    const b = page.getByRole("button", { name });
    await expect(b).toBeVisible();
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await expect(sec.locator(".mkt-trailer-notes")).toContainText("Night level");
  await expect(sec.locator(".mkt-trailer-notes")).toContainText("Best with headphones");
  await expect(sec.locator(".mkt-trailer-notes")).toContainText("killing, eating people, slavery, beating, marriage/wives, death");
  await expect(sec).toContainText("Voice-over not recorded yet: captions only.");
  await page.waitForTimeout(1500);
  expect(await counts(page)).toEqual({ contexts: 0, vibrate: 0, plays: 0, audios: 0 });
  expect(await page.locator("audio, video").count()).toBe(0);
  expect(urls.filter((u) => /TrailerStage/.test(u)), "the trailer's script loads on the first press, not before").toEqual([]);
  expect(problems).toEqual([]);
});

test("the transcript lists every spoken line, the Hausa opener marked lang=ha, before any press", async ({ page }) => {
  await page.goto("/");
  const d = page.locator("#trailer details.mkt-trailer-transcript");
  await d.locator("summary").click();
  const items = d.locator("li");
  await expect(items).toHaveCount(4);
  await expect(items.nth(1)).toContainText("Ga ta nan.");
  await expect(items.nth(1).locator('[lang="ha"]')).toHaveText("Ga ta nan.");
  await expect(items.nth(0).locator('[lang="ha"]')).toHaveCount(0);
});

test("Play without sound: loads the script now, starts no AudioContext, shows captions, pauses and resumes", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  const urls: string[] = [];
  page.on("request", (r) => urls.push(r.url()));
  await spy(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Play without sound" }).click();
  await expect(frame(page)).toHaveAttribute("data-state", "playing");
  expect(urls.some((u) => /TrailerStage/.test(u))).toBe(true);
  expect((await counts(page)).contexts).toBe(0);
  await expect(page.locator("#trailer-caption")).toHaveText("Hausa folk-tales, as they were first written down.", { timeout: 9000 });
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(frame(page)).toHaveAttribute("data-state", "paused");
  const a = await t(page);
  await page.waitForTimeout(900);
  expect(await t(page), "the clock holds while paused").toBe(a);
  await page.getByRole("button", { name: "Resume" }).click();
  await expect.poll(() => t(page)).toBeGreaterThan(a);
  expect(await counts(page)).toEqual({ contexts: 0, vibrate: 0, plays: 0, audios: 0 });
  expect(problems).toEqual([]);
});

test("Play trailer (sound): one AudioContext from the press, no vibration, no media element", async ({ page }) => {
  await spy(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Play trailer (sound)" }).click();
  await expect(frame(page)).toHaveAttribute("data-state", "playing");
  await expect.poll(async () => (await counts(page)).contexts).toBe(1);
  await page.getByRole("button", { name: "Pause" }).click();
  expect(await counts(page)).toMatchObject({ vibrate: 0, plays: 0, audios: 0 });
  expect(await page.locator("audio, video").count()).toBe(0);
});

test("it runs to the end card with the name, the plain line and the honest labels, and offers Play again", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Play without sound" }).click();
  await expect(frame(page)).toHaveAttribute("data-state", "playing");
  await page.clock.runFor(21_000);
  await expect(frame(page)).toHaveAttribute("data-state", "ended");
  const card = page.locator("#trailer .mkt-trailer-endcard");
  await expect(card).toContainText("Tatsuniya");
  await expect(card).toContainText("Seven tales, with more to come. Free to start.");
  await expect(card).toContainText("AI-assisted art");
  await expect(card).toContainText("Modern Boko draft");
  await expect(card, "no voice is claimed while no voice-over exists").not.toContainText("synthetic voice");
  await expect(page.getByRole("button", { name: "Play again" })).toBeVisible();
});

/** Step a fake clock across the peak window (the peak is near 13.5 s) and report whether the frame ever carried data-peak. */
async function peakSeen(page: Page): Promise<boolean> {
  await page.clock.runFor(12_000);
  let seen = false;
  for (let i = 0; i < 40; i++) {
    await page.clock.runFor(100);
    if ((await frame(page).getAttribute("data-peak")) !== null) seen = true;
  }
  return seen;
}

test("Reduced Motion shows the Calm cut: no peak across the whole film, and the note says so (with a live-cut positive control)", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Play without sound" }).click();
  await expect(frame(page)).toHaveAttribute("data-state", "playing");
  expect(await peakSeen(page), "positive control: the live cut shows its one peak").toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.getByRole("button", { name: "Play without sound" }).click();
  await expect(frame(page)).toHaveAttribute("data-state", "playing");
  await expect(frame(page)).toHaveAttribute("data-calm", /reduced-motion/);
  await expect(page.locator("#trailer .mkt-trailer-calmwhy")).toContainText("Calm");
  expect(await peakSeen(page), "the Calm cut has no peak").toBe(false);
});

test("a failed script load returns to the poster with a notice; the hero and the waitlist survive (S-1)", async ({ page }) => {
  await page.route(/TrailerStage/, (r) => r.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Play without sound" }).click();
  await expect(page.locator("#trailer .mkt-trailer-failed")).toContainText("could not load");
  await expect(frame(page)).toHaveAttribute("data-state", "poster");
  await expect(page.getByRole("button", { name: "Play without sound" })).toBeVisible();
  await expect(page.locator(".mkt-hero")).toBeVisible();
});

test("the caption live region stays rendered between lines and is visible while a line shows (S-3)", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Play without sound" }).click();
  const cap = page.locator("#trailer-caption");
  await expect(cap).toHaveAttribute("aria-live", "polite");
  expect(await cap.evaluate((e) => e.hasAttribute("hidden")), "never hidden: a hidden live region announces nothing").toBe(false);
  await page.clock.runFor(2_500); // t = 2.5 s, inside s2 (1.5 to 4.0 s)
  await expect(cap).toBeVisible();
  await expect(cap).toHaveText("Hausa folk-tales, as they were first written down.");
  await page.clock.runFor(2_000);
  expect(await cap.evaluate((e) => e.hasAttribute("hidden"))).toBe(false);
});

test("'AI-assisted art' shows on plate shots only, and no static scan or source line ever appears (owner ruling: no scan)", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Play without sound" }).click();
  const label = page.locator("#trailer .mkt-trailer-label");
  await page.clock.runFor(1_000); // s1: black, no plate
  await expect(label).toHaveCount(0);
  await page.clock.runFor(1_500); // t = 2.5 s, s2: plate
  await expect(label).toHaveText("AI-assisted art");
  for (const [ms, shot] of [[4_500, "s4"], [2_000, "s5"], [2_000, "s6"]] as const) {
    await page.clock.runFor(ms);
    await expect(frame(page)).toHaveAttribute("data-shot", shot);
    await expect(label).toHaveText("AI-assisted art");
    await expect(page.locator("#trailer .mkt-trailer-capture, #trailer .mkt-trailer-source")).toHaveCount(0);
  }
  await page.clock.runFor(4_500); // t = 15.5 s: s8 is held black
  await expect(frame(page)).toHaveAttribute("data-shot", "s8");
  await expect(label).toHaveCount(0);
});

test("the Calm control turns the Calm cut on and off and is kept in local storage only", async ({ page }) => {
  await page.goto("/");
  const calm = page.locator("#trailer").getByRole("button", { name: "Calm" });
  await expect(calm).toHaveAttribute("aria-pressed", "false");
  await calm.click();
  await expect(calm).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("tatsuniya.hero.calm"))).toBe("1");
  await page.getByRole("button", { name: "Play without sound" }).click();
  await expect(frame(page)).toHaveAttribute("data-calm", "chosen");
  await calm.click();
  await expect(calm).toHaveAttribute("aria-pressed", "false");
});

test("360x640: no horizontal scroll and every control is at least 44 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  // Review F-1: the trailer island replaces the poster markup once, after its code loads. Read the boxes only once the live island is
  // mounted (data-island="live"), or a box can belong to a detached node under a loaded machine.
  await expect(page.locator("#trailer")).toHaveAttribute("data-island", "live");
  await page.locator("#trailer").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  for (const b of await page.locator("#trailer button, #trailer summary").all()) {
    const r = (await b.boundingBox())!;
    expect(r.height).toBeGreaterThanOrEqual(44);
    expect(r.width).toBeGreaterThanOrEqual(44);
  }
});
