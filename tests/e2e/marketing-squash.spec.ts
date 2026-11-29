// The should-fix round after the first visual review (docs/evidence/visual/marketing-pages-r1-verdict.md S-1, S-3, S-4 and the owner
// rulings O-1 to O-3, 28 Nov 2026), proved in computed style in a real browser (TE-6).
import { test, expect } from "@playwright/test";

const SKIP_TOUR = () => { try { localStorage.setItem("tatsuniya.tour.v2", JSON.stringify({ seen: true })); } catch { /* blocked */ } };

test("the eyes carry a visible cue: Pages when shut, Close when open (O-2, S-9)", async ({ page }) => {
  await page.addInitScript(SKIP_TOUR);
  for (const path of ["/faq", "/"]) {
    await page.goto(path);
    const cue = page.locator(".mkt-eyes-cue");
    await expect(cue).toBeVisible();
    await expect(cue).toHaveText("Pages");
    const after = () => cue.evaluate((el) => getComputedStyle(el, "::after").content);
    expect(await after()).toBe("none");
    await page.locator(".mkt-eyes-summary").click();
    await expect.poll(after).toBe('"Close"');
    expect(await cue.evaluate((el) => getComputedStyle(el).fontSize)).toBe("0px");
    await page.locator(".mkt-eyes-summary").click();
    await expect.poll(after).toBe("none");
  }
});

test("the shelf wears the night head and keeps Settings and the tour (O-1)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/shelf");
  await expect(page.locator(".mkt-eyes")).toHaveCount(1);
  await expect(page.locator(".mkt-night-say")).toContainText("Ga ta nan");
  await expect(page.locator(".shelf-brand")).toHaveCount(0);
  // The eyes must be what is on top at their own point. The call takes no pointer, so for it the wrapper must stack above the shelf's header bar.
  const hit = await page.locator(".mkt-eyes-summary").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest(".mkt-eyes-summary");
  });
  expect(hit, "the eyes are on top").toBe(true);
  const z = await page.evaluate(() => [".shelf-night", ".shelf-head"].map((s) => Number(getComputedStyle(document.querySelector(s) as Element).zIndex)));
  expect(z[0], "the night head stacks above the shelf header bar").toBeGreaterThan(z[1]!);
  // Settings and the tour sit below the call, not under it.
  const gap = await page.evaluate(() => {
    const call = document.querySelector(".mkt-night-call")!.getBoundingClientRect();
    const row = document.querySelector(".shelf-head-actions")!.getBoundingClientRect();
    return row.top - call.bottom;
  });
  expect(gap, "the Settings row starts below the call").toBeGreaterThanOrEqual(0);
  await expect(page.locator('.shelf-head a[href="/judges"]')).toBeVisible();
  await expect(page.locator(".shelf-head button").first()).toBeVisible();
  const links = await page.locator(".mkt-eyes-sheet a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(links).toEqual(["/", "/shelf", "/how-its-made", "/pricing", "/faq", "/sources"]);
  const x = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(x).toBeLessThanOrEqual(0);
});

test("the shelf's kicker says Story, not Folio (S-12)", async ({ page }) => {
  await page.goto("/shelf");
  const t = await page.locator(".shelf-folio-kicker").first().textContent();
  expect(t).toMatch(/^Story [IVXLC]+ · /);
  expect(await page.locator(".shelf-folio-kicker").evaluateAll((ps) => ps.some((p) => /Folio/.test(p.textContent ?? "")))).toBe(false);
});

test("Pricing and Sources have the ember thread and italic headings, not capitals (S-3)", async ({ page }) => {
  for (const path of ["/pricing", "/sources"]) {
    await page.goto(path);
    const r = await page.evaluate(() => {
      const main = document.querySelector(".pub-main") as HTMLElement;
      const before = getComputedStyle(main, "::before");
      const h1 = getComputedStyle(main.querySelector("h1") as HTMLElement);
      const h2 = getComputedStyle(main.querySelector("h2") as HTMLElement);
      return { content: before.content, bg: before.backgroundImage + before.backgroundColor, h1: [h1.fontStyle, h1.textTransform], h2: [h2.fontStyle, h2.textTransform] };
    });
    expect(r.content, path).not.toBe("none");
    expect(r.bg, path).not.toBe("none" + "rgba(0, 0, 0, 0)");
    expect(r.h1, path).toEqual(["italic", "none"]);
    expect(r.h2, path).toEqual(["italic", "none"]);
  }
});

test("Pricing says each thing once (S-4)", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.locator(".pub-tier-call")).toHaveCount(0);
  const lede = (await page.locator(".pub-lede").textContent()) ?? "";
  expect(lede).toContain("Nothing is charged.");
  expect(lede).not.toMatch(/Begin with a free tale|waits in the dark/);
  const body = (await page.locator(".pub-main").textContent()) ?? "";
  expect((body.match(/offline/gi) ?? []).length).toBeLessThanOrEqual(1);
});

test("the home tiers lead with the Night Edition (O-3)", async ({ page }) => {
  await page.goto("/");
  const ids = await page.locator("#tiers [data-tier]").evaluateAll((els) => els.map((e) => e.getAttribute("data-tier")));
  expect(ids).toEqual(["night-edition", "free", "course-licence"]);
});

test("the wide table shows it scrolls, and the rails have no amber bar (S-1, S-8)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/how-its-made");
  const wrap = await page.locator(".mkt-table-wrap").first().evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(wrap).toContain("gradient");
  await page.goto("/");
  const rail = await page.locator(".mkt-rail").first().evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(rail).not.toContain("224, 160, 70");
});
