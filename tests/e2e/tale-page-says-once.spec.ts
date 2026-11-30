import { test, expect } from "@playwright/test";

// 29 Nov 2026 owner cut: a tale page says each thing once. Counted on the visible text of /tales/auta-dodo.
for (const vp of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`the tale page says each thing once at ${vp.width}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto("/tales/auta-dodo");
    const body = await page.locator("main").innerText();
    const count = (s: string) => body.split(s).length - 1;
    expect(count("Gentle is one tap away")).toBe(0);
    expect(count("told in the dark")).toBe(0);
    expect(count("Modern Boko draft")).toBe(1);
    expect(count("First line, source page")).toBe(0);
    expect(count("The first scene.")).toBe(0);
    expect(count("The lamp closes in as the tale darkens")).toBe(0);
    expect(count("Hausa Superstitions and Customs (1913) and")).toBe(0);
    expect(count("pp. 408-410")).toBe(0); // the folio stamp on the Hausa line names the page
    await expect(page.locator(".shelf-badges [data-content-notes]")).toHaveCount(1);
    await expect(page.locator("[data-dark-sentence]")).toHaveCount(0);
  });
}

// 29 Nov owner: the tale pages wear the night head like every other page; Shelf and Settings sit in a quiet row under the call.
for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`the tale page wears the night head at ${vp.width}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto("/tales/auta-dodo");
    await expect(page.locator(".shelf-brand")).toHaveCount(0);
    await expect(page.locator(".shelf-night .mkt-eyes")).toBeVisible();
    await expect(page.locator(".shelf-head a.shelf-pill[href='/shelf']")).toBeVisible();
    await expect(page.locator(".shelf-head #btn-settings")).toBeVisible();
    const call = (await page.locator(".shelf-night .mkt-night-call").first().boundingBox())!;
    const row = (await page.locator(".shelf-head-actions").boundingBox())!;
    expect(call.y + call.height).toBeLessThanOrEqual(row.y + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  });
}
