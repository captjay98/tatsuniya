// @vitest-environment jsdom
// D41 C (docs/decisions.md, "Abyssal Ritual"): drifting ash specks in the beam and pinpoint eyes that stay staring in the dark
// for about one second after the lamp leaves a revealed monster. Both are off in Gentle and under Reduced Motion (the media
// query and data-reduced-motion="true"); neither flashes (one fade, never a blink faster than 3 per second).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { ashAllowed, makeAsh, stepAsh, ASH_COUNT } from "../../src/stage/ash-specks.js";
import { createLingerEyes, LINGER_MS, lingerAllowed } from "../../src/stage/linger-eyes.js";

describe("ash specks", () => {
  it("drift only at Night and darker with motion on", () => {
    expect(ashAllowed("gentle", false)).toBe(false);
    for (const lv of ["night", "fulldark", "nightmare"]) {
      expect(ashAllowed(lv, false)).toBe(true);
      expect(ashAllowed(lv, true)).toBe(false);
    }
  });

  it("are a few small, dim, slow specks that fall, drift and come back in frame", () => {
    let seed = 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const ash = makeAsh(360, 800, rnd);
    expect(ash.length).toBe(ASH_COUNT);
    expect(ASH_COUNT).toBeLessThanOrEqual(24);
    for (const a of ash) {
      expect(a.r).toBeLessThanOrEqual(1.6);
      expect(a.alpha).toBeLessThanOrEqual(0.45);
    }
    const before = ash.map((a) => ({ ...a }));
    stepAsh(ash, 360, 800, 1, rnd);
    ash.forEach((a, i) => {
      expect(a.y).toBeGreaterThan(before[i]!.y); // ash settles; embers rise
      expect(Math.abs(a.y - before[i]!.y)).toBeLessThan(1.5);
    });
    for (let i = 0; i < 5000; i++) stepAsh(ash, 360, 800, 1, rnd);
    for (const a of ash) {
      expect(a.y).toBeGreaterThanOrEqual(-10);
      expect(a.y).toBeLessThanOrEqual(810);
      expect(a.x).toBeGreaterThanOrEqual(-10);
      expect(a.x).toBeLessThanOrEqual(370);
    }
  });

  it("the ember canvas draws them only when the engine allows it", () => {
    const src = fs.readFileSync("src/stage/shadows.js", "utf8");
    expect(src).toMatch(/import \{[^}]*stepAsh[^}]*\} from "\.\/ash-specks\.js"/);
    expect(src).toMatch(/if \(state\.ash && !reducedMotion\) drawAsh\(\)/);
    const engine = fs.readFileSync("src/stage/engine.js", "utf8");
    expect(engine).toMatch(/ash:\s*ashAllowed\(/);
  });
});

describe("lingering eyes", () => {
  let host: HTMLElement;
  beforeEach(() => { vi.useFakeTimers(); host = document.createElement("div"); document.body.append(host); });
  afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ""; });

  const lit = { lit: true, monster: true, x: 0.4, y: 0.3, fright: "fulldark", reducedMotion: false };

  it("last about one second", () => { expect(LINGER_MS).toBeGreaterThanOrEqual(800); expect(LINGER_MS).toBeLessThanOrEqual(1200); });

  it("stay where the monster was for LINGER_MS after the lamp leaves it, then go", () => {
    const eyes = createLingerEyes(host);
    expect(host.getAttribute("aria-hidden")).toBe("true");
    eyes.update(lit);
    expect(host.dataset.linger).toBeUndefined(); // lit: the monster itself is seen
    eyes.update({ ...lit, lit: false });
    expect(host.dataset.linger).toBe("true");
    expect(host.style.getPropertyValue("--linger-x")).toBe("40%");
    expect(host.style.getPropertyValue("--linger-y")).toBe("30%");
    vi.advanceTimersByTime(LINGER_MS - 1);
    expect(host.dataset.linger).toBe("true");
    vi.advanceTimersByTime(1);
    expect(host.dataset.linger).toBeUndefined();
    eyes.update({ ...lit, lit: false }); // still dark: no second stare
    expect(host.dataset.linger).toBeUndefined();
  });

  it("go at once when the lamp comes back", () => {
    const eyes = createLingerEyes(host);
    eyes.update(lit); eyes.update({ ...lit, lit: false });
    eyes.update(lit);
    expect(host.dataset.linger).toBeUndefined();
  });

  it("never appear in Gentle, under Reduced Motion, or for a beat with no monster", () => {
    for (const p of [{ fright: "gentle" }, { reducedMotion: true }, { monster: false }]) {
      const eyes = createLingerEyes(host);
      eyes.update({ ...lit, ...p });
      eyes.update({ ...lit, ...p, lit: false });
      expect(host.dataset.linger, JSON.stringify(p)).toBeUndefined();
      eyes.dispose();
    }
    expect(lingerAllowed("night", false)).toBe(true);
    expect(lingerAllowed("gentle", false)).toBe(false);
    expect(lingerAllowed("nightmare", true)).toBe(false);
  });

  it("show at most once per LINGER_MS when the lamp sweeps back and forth (WCAG 2.3.1, no more than 3 a second)", () => {
    const eyes = createLingerEyes(host);
    let shows = 0;
    for (let i = 0; i < 10; i++) {
      eyes.update(lit);
      eyes.update({ ...lit, lit: false });
      if (host.dataset.linger === "true") shows++;
      vi.advanceTimersByTime(50);
    }
    expect(shows).toBeLessThanOrEqual(1);
  });

  it("dispose clears the timer and the state", () => {
    const eyes = createLingerEyes(host);
    eyes.update(lit); eyes.update({ ...lit, lit: false });
    eyes.dispose();
    expect(host.dataset.linger).toBeUndefined();
    vi.advanceTimersByTime(LINGER_MS * 2);
    expect(host.dataset.linger).toBeUndefined();
  });

  it("the engine feeds them from the lamp proximity check, outside the threat plane, decorative only", () => {
    const engine = fs.readFileSync("src/stage/engine.js", "utf8");
    expect(engine).toMatch(/lingerEyes\.update\(/);
    expect(engine).toMatch(/lingerEyes\.dispose\(\)/);
  });
});

describe("the CSS keeps them off in Gentle and under Reduced Motion, with no blink", () => {
  const css = fs.readFileSync("src/stage/reader.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  it("hides .linger-eyes for gentle, data-reduced-motion and the media query", () => {
    expect(css).toMatch(/html\[data-fright="gentle"\] \.linger-eyes[^{]*\{[^}]*display:\s*none/);
    expect(css).toMatch(/html\[data-reduced-motion="true"\] \.linger-eyes[^{]*\{[^}]*display:\s*none/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[^@]*\.linger-eyes[^{]*\{[^}]*display:\s*none/);
  });
  it("takes no taps and fades rather than blinks", () => {
    const rule = css.match(/\.linger-eyes\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toMatch(/pointer-events:\s*none/);
    expect(css).not.toMatch(/\.linger-eye[^{]*\{[^}]*animation/);
  });
});
