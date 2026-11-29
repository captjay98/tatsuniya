// d41-reader-r1 F5 (UI-3): the "Light the lamp" button never covers the static "AI-assisted art" label on a phone.
import { test, expect } from "@playwright/test";
import { watch, openReader, visibleRects } from "./reader-helpers";

for (const vp of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
  test(`light-lamp button clears the plate label at ${vp.width}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(vp);
    await openReader(page);
    const btn = await visibleRects(page, "#btn-light-lamp");
    expect(btn.length, "the button shows under Reduced Motion").toBe(1);
    const label = await visibleRects(page, "#plate-label");
    expect(label.length, "no plastered AI-assisted label over the reader stage").toBe(0);
    expect(problems).toEqual([]);
  });
}
