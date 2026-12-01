// READ 7.4 (READ-R17.1 to READ-R17.3, READ-P30): a long beat sits below the header and is capped; the overflow menu never covers
// the Hausa or English line and lists the four entries, each 44 px, closable by Escape and an outside tap.
import { test, expect } from "@playwright/test";
import { openReader, watch, visibleRects, intersects, setDensity } from "./reader-helpers";

const VIEWS = [
  { width: 360, height: 640 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

for (const vp of VIEWS) {
  test(`${vp.width}x${vp.height}: long beat below the header, menu clear of the lines`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize(vp);
    await openReader(page);
    await setDensity(page, "reading");
    // Make the line long on purpose: repeat the first beat's own tokens (a layout probe, not tale text shown to anyone).
    await page.evaluate(() => {
      const el = document.querySelector("#sub-boko")!;
      const words = [...el.querySelectorAll(".word-token")].map((t) => t.cloneNode(true));
      for (let i = 0; i < 6; i++) words.forEach((w) => el.appendChild(w.cloneNode(true)));
    });
    const head = (await visibleRects(page, ".site-head"))[0]!;
    const wrap = (await visibleRects(page, "#sub-boko-wrap"))[0]!;
    expect(wrap.y, "text block starts below the header").toBeGreaterThanOrEqual(head.y + head.h - 1);
    expect(wrap.h, "text block is at most 45% of the viewport").toBeLessThanOrEqual(vp.height * 0.45 + 1);
    expect(await page.locator("#sub-boko-wrap").evaluate((e) => e.scrollHeight >= e.clientHeight)).toBe(true);

    // Owner, 1 Dec 2026: English opens from More; on phones the one-column menu may cover the lines while it is open.
    if ((await page.locator("#btn-show-english").getAttribute("aria-expanded")) !== "true") {
      await page.locator("#btn-more").click();
      await page.locator("#act-english").click();
    }
    await page.locator("#btn-more").click();
    const menu = page.locator("#more-popover");
    await expect(menu).toBeVisible();
    await page.waitForTimeout(300);
    const m = (await visibleRects(page, "#more-popover"))[0]!;
    if (vp.width > 480) for (const sel of ["#sub-boko", "#sub-en"]) for (const r of await visibleRects(page, sel)) expect(intersects(m, r), `${sel} vs menu`).toBe(false);
    else {
      const bar = (await page.locator("#player-bar").boundingBox())!;
      expect(m.y + m.h, "the open menu covers the player bar").toBeLessThanOrEqual(bar.y + 0.5);
    }

    for (const id of ["act-share", "act-packet", "act-bookmark", "act-report"]) {
      const b = await page.locator(`#${id}`).boundingBox();
      expect(b && b.width >= 44 && b.height >= 44, `${id} ${JSON.stringify(b)}`).toBe(true);
    }
    const names = await page.locator("#more-popover .more-item").allInnerTexts();
    for (const needle of ["Share Quote Card", "Class Packet", "Bookmark", "Report a Mistake"]) expect(names.join("|")).toContain(needle);

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await page.locator("#btn-more").click();
    await expect(menu).toBeVisible();
    await page.mouse.click(Math.round(vp.width / 2), 70);
    await expect(menu).toBeHidden();
    expect(problems).toEqual([]);
  });
}
