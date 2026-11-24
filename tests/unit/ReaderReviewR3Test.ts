import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// auta-dodo-reader review round 3: H-1 (AI-assisted label on the plate), R-6 (way out at the last beat),
// N-1 (the wide bar fits sixteen 44 px dots), R-1 (the notice sits over the header, adds no plate cover).
const html = readFileSync("src/stage/stage.html", "utf8");
const phone = readFileSync("src/stage/reader-phone.css", "utf8");
const engine = readFileSync("src/stage/engine.js", "utf8");

describe("reader review round 3", () => {
  it("H-1: the stage carries a static AI-assisted art label inside the viewport", () => {
    const vp = html.indexOf('id="stage-viewport"');
    const label = html.indexOf('id="plate-label"');
    expect(label).toBeGreaterThan(vp);
    expect(html).toMatch(/id="plate-label"[^>]*>AI-assisted art</);
    expect(phone).toMatch(/\.plate-label\s*{[^}]*font-size:\s*12px/);
    expect(engine).toMatch(/plate-label[\s\S]{0,120}aiAssisted === false/);
  });

  it("R-6: a Back to shelf link exists and the engine shows it only on the last beat", () => {
    expect(html).toMatch(/id="btn-back-shelf"[^>]*href="\/shelf"[^>]*hidden/);
    expect(engine).toMatch(/btn-back-shelf[\s\S]{0,200}beats\.length - 1/);
  });

  it("N-1: the bar is wide enough for 16 dots at 1280 px and the dots are hidden below", () => {
    expect(phone).toMatch(/max-width:\s*1279px\)\s*{\s*\.steps\s*{\s*display:\s*none/);
    expect(phone).toMatch(/min-width:\s*1280px\)[\s\S]*\.bottom-bar\s*{\s*max-width:\s*1240px/);
  });

  it("R-1: on phones the content notice sits above the player bar, inside the HUD strip, not over the plate", () => {
    expect(phone).toMatch(/max-width:\s*899px\)\s*{\s*\.content-notice\s*{\s*top:\s*auto;\s*bottom:/);
    // #stage-viewport has `perspective`, a stacking context, so a notice inside it sits under the HUD and takes no taps.
    expect(engine).toMatch(/createContentNotice\(\{ before: document\.getElementById\("stones-bar"\)/);
  });
});
