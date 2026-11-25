// auta-dodo r5 N6 (READ-R17.1, READ-R19.1): at 360x800 in Night and Full Dark with the content notice open, the N4 caption caps
// left the Hausa line cut with no cue. Proved with computed style: a Hausa block shorter than its text scrolls and paints the cue.
import { test, expect } from "@playwright/test";
import { openReader, watch, setFright } from "./reader-helpers";

test.use({ viewport: { width: 360, height: 800 } });

for (const level of ["night", "fulldark"]) {
  test(`N6 ${level}: on beats 8 to 11 a clipped Hausa line scrolls and shows a visible cue`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openReader(page, { notice: false });
    await setFright(page, level);
    for (let i = 1; i < 8; i++) await page.locator("#btn-next").click();
    let clipped = 0;
    for (let beat = 8; beat <= 11; beat++) {
      if (beat > 8) await page.locator("#btn-next").click();
      const s = await page.evaluate(() => {
        const w = document.getElementById("sub-boko-wrap")!;
        const cs = getComputedStyle(w);
        const before = w.scrollTop;
        w.scrollTop = w.scrollHeight;
        const scrolled = w.scrollTop > before;
        w.scrollTop = 0;
        return {
          overflow: w.scrollHeight - w.clientHeight,
          overflowY: cs.overflowY,
          gradients: (cs.backgroundImage.match(/linear-gradient/g) || []).length,
          attachment: cs.backgroundAttachment,
          scrolled,
          visible: w.getBoundingClientRect().height,
        };
      });
      expect(s.visible, `beat ${beat}: the Hausa block is on screen`).toBeGreaterThan(0);
      if (s.overflow > 1) {
        clipped++;
        expect(s.overflowY, `beat ${beat}`).toMatch(/auto|scroll/);
        expect(s.scrolled, `beat ${beat}: the hidden words can be scrolled to`).toBe(true);
        expect(s.gradients, `beat ${beat}: scroll cue painted`).toBe(4);
        expect(s.attachment.replace(/\s/g, ""), `beat ${beat}`).toBe("local,local,scroll,scroll");
      }
    }
    test.info().annotations.push({ type: "clipped-beats", description: String(clipped) });
    expect(problems).toEqual([]);
  });
}
