// Home without a header bar (owner ruling 27 Nov 2026, docs/spec-issues.md "Home without a header bar"), in a real browser (TE-6).
// The hero opens on two ember eyes (first, before any word) and the call alone at the top of the plate. The tale list and the
// sentence were dropped by the owner (the hero was congested). The lamp, Sound and Calm share one quiet row at the bottom edge of the
// plate. The eyes open the five page links and close on Escape with focus back on them (UI-12). Two more pairs wait in the dark after
// a while without input and hide from the lamp; every motion is live-only (never in Calm, Gentle or Reduced Motion).
import { test, expect, type Page } from "@playwright/test";
import { watch } from "./reader-helpers";

type Box = { x: number; y: number; width: number; height: number };
const SIZES = [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];

const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox()) as Box;
const inside = (a: Box, b: Box) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.width <= b.x + b.width + 1 && a.y + a.height <= b.y + b.height + 1;
const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const opacity = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).opacity);
const centre = (b: Box) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

async function openHome(page: Page) {
  await page.goto("/");
  await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", /true|false/);
  await expect(page.locator(".mkt-hero")).toHaveAttribute("data-island", "live", { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** Shorten the waits so a test does not sit for 20 seconds. The inline value beats the stylesheet's. */
const quickWaits = (page: Page, one = "1s", two = "2s") =>
  page.evaluate(([a, b]) => { const m = document.querySelector<HTMLElement>(".mkt")!; m.style.setProperty("--mkt-night-wait-1", a!); m.style.setProperty("--mkt-night-wait-2", b!); }, [one, two]);

for (const vp of SIZES) {
  test(`at ${vp.width}x${vp.height}: no bar, the call alone and the eyes over the plate, one quiet row at the bottom, nothing overlaps`, async ({ page, baseURL }) => {
    await page.setViewportSize(vp);
    const problems = watch(page, baseURL);
    await openHome(page);
    await expect(page.locator("header.mkt-head")).toHaveCount(0);
    await expect(page.locator(".mkt-brand")).toHaveCount(0);
    await expect(page.locator("header.mkt-night")).toHaveCount(1);
    await expect(page.locator(".mkt-night-tales")).toHaveCount(0);
    await expect(page.locator(".mkt-night-free")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("Night has come");

    const plate = await box(page, ".mkt-hero-plate");
    const call = await box(page, ".mkt-night-call");
    const eyes = await box(page, ".mkt-eyes-summary");
    expect(inside(call, plate), "the call sits on the plate").toBe(true);
    expect(call.y - plate.y, "the call is at the top of the plate").toBeLessThan(plate.height / 4);
    expect(inside(eyes, plate), "the eyes sit on the plate").toBe(true);
    expect(eyes.x + eyes.width / 2, "the eyes are on the right").toBeGreaterThan(plate.x + plate.width / 2);
    expect(eyes.y - plate.y, "the eyes are at the top").toBeLessThan(plate.height / 4);
    expect(eyes.width).toBeGreaterThanOrEqual(44);
    expect(eyes.height).toBeGreaterThanOrEqual(44);
    expect(overlap(call, eyes), "the call clears the eyes").toBe(false);
    const callLine = await page.locator(".mkt-night-call").evaluate((e) => parseFloat(getComputedStyle(e).lineHeight));
    expect(call.height, "the call is one line").toBeLessThan(callLine * 1.5);

    // One quiet row: the lamp, Sound and Calm are in .mkt-hero-tools, on the plate, at its bottom edge, each 44 px, none over the call or eyes.
    const tools = page.locator(".mkt-hero-tools");
    const names = await tools.getByRole("button").allInnerTexts();
    expect(names.map((n) => n.trim())).toEqual(["Light the lamp", "Sound on (best with headphones)", "Calm"]);
    await expect(page.locator(".mkt-hero-actions").getByRole("button")).toHaveCount(0);
    await expect(page.locator(".mkt-hero-actions a")).toHaveText("Read a tale free");
    const row = await box(page, ".mkt-hero-tools");
    expect(inside(row, plate), "the row sits on the plate").toBe(true);
    expect(row.y + row.height, "at its bottom edge").toBeGreaterThan(plate.y + plate.height - 24);
    for (const b of await tools.getByRole("button").all()) {
      const r = (await b.boundingBox()) as Box;
      expect(r.height).toBeGreaterThanOrEqual(44);
      expect(r.width).toBeGreaterThanOrEqual(44);
      expect(overlap(r, call)).toBe(false);
      expect(overlap(r, eyes)).toBe(false);
    }
    for (const sel of [".mkt-hero-copy h1", ".mkt-hero-sentence", ".mkt-hero-actions", ".mkt-hero-notes"]) {
      expect(overlap(row, await box(page, sel)), `the row clears ${sel}`).toBe(false);
    }

    // The notes are short, and readable (axe: marketing-a11y.spec.ts).
    await expect(page.locator(".mkt-hero-notes")).toHaveText(/^Night level\. Content notes: killing, eating people, slavery, beating, marriage\/wives, death\.$/);
    expect(await page.locator(".mkt-hero-notes").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");

    for (const s of await page.locator(".mkt-night-call, .mkt-hero-tools button, .mkt-hero-notes").evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)))) {
      expect(s).toBeGreaterThanOrEqual(12);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(problems).toEqual([]);
  });
}

for (const vp of [{ width: 360, height: 640 }, { width: 1440, height: 900 }]) {
  test(`at ${vp.width}: the eyes open the five pages over the screen; Escape closes them and focus returns to the eyes`, async ({ page }) => {
    await page.setViewportSize(vp);
    await openHome(page);
    const summary = page.locator(".mkt-eyes-summary");
    const sheet = page.locator(".mkt-eyes-sheet");
    await expect(sheet).toBeHidden();
    await summary.click();
    await expect(page.locator("details.mkt-eyes")).toHaveAttribute("open", "");
    const names = await sheet.locator("a").allInnerTexts();
    expect(names.map((n) => n.trim())).toEqual(["Tales", "How it's made", "Pricing", "FAQ", "Sources"]);
    const s = await box(page, ".mkt-eyes-sheet");
    expect(s.width).toBeGreaterThanOrEqual(vp.width - 1);
    expect(s.height).toBeGreaterThanOrEqual(vp.height - 1);
    await expect(sheet.locator("a").last()).toBeVisible({ timeout: 4000 });
    await expect.poll(() => sheet.locator("a").last().evaluate((e) => getComputedStyle(e.closest("li")!).opacity), { timeout: 4000 }).toBe("1");
    const eyes = await box(page, ".mkt-eyes-summary");
    expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.closest(".mkt-eyes-summary"), [eyes.x + eyes.width / 2, eyes.y + eyes.height / 2]), "the eyes stay on top to close it").toBe(true);

    await sheet.locator("a").first().focus();
    await page.keyboard.press("Escape");
    await expect(page.locator("details.mkt-eyes")).not.toHaveAttribute("open", "");
    await expect(summary).toBeFocused();

    await summary.click();
    await expect(page.locator("details.mkt-eyes")).toHaveAttribute("open", "");
    await sheet.locator("a").last().focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("details.mkt-eyes"), "tabbing out of the menu closes it").not.toHaveAttribute("open", "");
  });
}

test("the eyes come first: they open before the call, within half a second of the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const t = (sel: string) => page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).animationDelay));
  const eyesAt = await t(".mkt-eyes-summary");
  const callAt = await t(".mkt-night-call");
  expect(eyesAt, "the eyes start at once").toBeLessThanOrEqual(0.5);
  expect(eyesAt, "before the call").toBeLessThan(callAt);
  expect(callAt, "the call follows within two seconds").toBeLessThanOrEqual(2);
  await expect.poll(() => opacity(page, ".mkt-eyes-summary"), { timeout: 5000 }).toBe("1");
  await expect.poll(() => opacity(page, ".mkt-night-call"), { timeout: 8000 }).toBe("1");
});

test("live: the eyes blink and follow the pointer, and shut while the lamp is on them", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", "true", { timeout: 15_000 });
  expect(await page.locator(".mkt-eye").first().evaluate((e) => getComputedStyle(e).animationName)).not.toBe("none");
  const pair = page.locator(".mkt-eyes-pair");
  await page.mouse.move(100, 800);
  await expect.poll(() => pair.evaluate((e) => getComputedStyle(e).transform), { timeout: 8000 }).not.toBe("none");
  const a = await pair.evaluate((e) => getComputedStyle(e).transform);
  await page.mouse.move(1400, 50);
  await expect.poll(() => pair.evaluate((e) => getComputedStyle(e).transform)).not.toBe(a);
  // the lamp comes to the eyes: they shut (and stay clickable); it leaves: they open again
  const e = centre(await box(page, ".mkt-eyes-summary"));
  await page.mouse.move(e.x, e.y, { steps: 6 });
  await expect(page.locator(".mkt-eyes")).toHaveClass(/is-shut/, { timeout: 6000 });
  await page.mouse.move(300, 700, { steps: 12 });
  await expect(page.locator(".mkt-eyes")).not.toHaveClass(/is-shut/, { timeout: 8000 });
});

test("live: after a while with no input a second pair opens in the dark, then a third; both stay out of the way", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", "true");
  await quickWaits(page, "1s", "2.5s");
  expect(await opacity(page, '.mkt-watch[data-w="1"]'), "not there at first").toBe("0");
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="1"]'), { timeout: 6000 }).toBe("1");
  expect(await opacity(page, '.mkt-watch[data-w="2"]'), "the third pair is later than the second").not.toBe("1");
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="2"]'), { timeout: 8000 }).toBe("1");
  const plate = await box(page, ".mkt-hero-plate");
  for (const w of ["1", "2"]) {
    const r = await box(page, `.mkt-watch[data-w="${w}"]`);
    expect(inside(r, plate), `watcher ${w} is inside the plate`).toBe(true);
    expect(overlap(r, await box(page, ".mkt-night-call")), `watcher ${w} clears the call`).toBe(false);
    expect(overlap(r, await box(page, ".mkt-hero-tools")), `watcher ${w} clears the row`).toBe(false);
    expect(await page.locator(`.mkt-watch[data-w="${w}"]`).evaluate((e) => getComputedStyle(e).pointerEvents), "never takes a tap").toBe("none");
  }
});

test("live: any movement shuts the waiting pairs, and they wait again afterwards", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  await quickWaits(page, "1s", "2s");
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="1"]'), { timeout: 6000 }).toBe("1");
  await page.mouse.move(700, 450);
  await page.mouse.move(720, 470);
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="1"]'), { timeout: 4000 }).toBe("0");
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="1"]'), { timeout: 9000 }).toBe("1");
});

test("live: a waiting pair hides from the lamp: it shuts, and opens again somewhere else, away from the lamp", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  await quickWaits(page, "0.5s", "20s");
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="1"]'), { timeout: 6000 }).toBe("1");
  const was = centre(await box(page, ".mkt-watch"));
  // the first movement arms the dodge and shuts the pair; wait for it to wait again, then bring the lamp onto it
  await page.mouse.move(100, 500);
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="1"]'), { timeout: 4000 }).toBe("0");
  await expect.poll(() => opacity(page, '.mkt-watch[data-w="1"]'), { timeout: 9000 }).toBe("1");
  const here = centre(await box(page, ".mkt-watch"));
  await page.mouse.move(here.x, here.y, { steps: 10 });
  await expect(page.locator('.mkt-watch[data-w="1"]')).toHaveClass(/is-shut/, { timeout: 6000 });
  await expect.poll(async () => { const c = centre(await box(page, ".mkt-watch")); return Math.hypot(c.x - here.x, c.y - here.y); }, { timeout: 6000 }).toBeGreaterThan(150);
  expect(Number.isFinite(was.x)).toBe(true);
});

test.describe("Reduced Motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the call and the eyes are simply there; the eyes do not blink or follow, and no other pair appears", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("#hero-stage[data-calm=reduced-motion]")).toBeAttached({ timeout: 15_000 });
    for (const sel of [".mkt-night-call", ".mkt-eyes-summary"]) expect(await opacity(page, sel), sel).toBe("1");
    expect(await page.locator(".mkt-eye").first().evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
    await quickWaits(page, "0.2s", "0.4s");
    await page.mouse.move(100, 800);
    await page.mouse.move(120, 820);
    await page.waitForTimeout(1500);
    expect(await page.locator(".mkt-eyes-pair").evaluate((e) => getComputedStyle(e).transform)).toBe("none");
    for (const w of ["1", "2"]) expect(await opacity(page, `.mkt-watch[data-w="${w}"]`), `pair ${w} stays away`).toBe("0");
  });
});

test("Calm chosen: the eyes stop blinking and following, and no other pair appears", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", "true");
  await page.locator(".mkt-hero").getByRole("button", { name: "Calm", exact: true }).click();
  await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", "false");
  expect(await page.locator(".mkt-eye").first().evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  await page.waitForTimeout(700); // the eyes' 500 ms turn toward the Calm click settles first
  const before = await page.locator(".mkt-eyes-pair").evaluate((e) => getComputedStyle(e).transform);
  await quickWaits(page, "0.2s", "0.4s");
  await page.mouse.move(100, 800);
  await page.mouse.move(130, 830);
  await page.waitForTimeout(1500);
  expect(await page.locator(".mkt-eyes-pair").evaluate((e) => getComputedStyle(e).transform)).toBe(before);
  for (const w of ["1", "2"]) expect(await opacity(page, `.mkt-watch[data-w="${w}"]`), `pair ${w} stays away`).toBe("0");
  await page.evaluate(() => localStorage.removeItem("tatsuniya.hero.calm"));
});
