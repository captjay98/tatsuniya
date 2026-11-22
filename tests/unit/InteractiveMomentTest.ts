// @vitest-environment jsdom
// READ 8.5 (READ-R18.5, FRIGHT-R3; READ-P31; docs/interfaces.md `fright.interactive`, `interactiveSkipLabel`,
// `Beat.interactive`): at most one interactive moment per tale, on the one beat that names it, only when the tale's
// `fright.interactive` names it too, always with a visible `Skip to story` control of at least 44x44 px. Skipping goes
// on with the story, and the moment never blocks the rest of the reader.
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { interactiveBeat, skipLabel } from "../../src/stage/interactive.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  delete document.documentElement.dataset.stones;
});

type Tale = ReturnType<typeof demoTale>;
const bar = () => document.getElementById("stones-bar")!;
const skip = () => document.getElementById("btn-skip-stones") as HTMLButtonElement;

async function mount(t: Tale, settings: Record<string, unknown> = {}) {
  const h = mountStage(host(), t, { skipGate: true, frightMode: "fulldark", ...settings });
  await h.ready;
  return h;
}

describe("interactive.js (pure)", () => {
  it("finds the one interactive beat of the demo tale (beat 4, Seven Stones)", () => {
    const t = demoTale();
    const i = interactiveBeat(t);
    expect(i).toBe(t.beats.findIndex((b: { n: number }) => b.n === 4));
  });

  it("is none when the tale does not name an interactive moment, even if a beat does", () => {
    const t = demoTale();
    t.fright.interactive = null;
    expect(interactiveBeat(t)).toBe(-1);
  });

  it("is none when the beat names a different moment than the tale", () => {
    const t = demoTale();
    t.beats.forEach((b: { interactive?: string }) => { if (b.interactive) b.interactive = "other"; });
    expect(interactiveBeat(t)).toBe(-1);
  });

  it("is at most one: with two beats claiming it, only the first counts", () => {
    const t = demoTale();
    t.beats[1].interactive = "seven-stones";
    expect(interactiveBeat(t)).toBe(1);
  });

  it("the skip label is the tale's English label, else Skip to story", () => {
    const t = demoTale();
    expect(skipLabel(t)).toBe("Skip to story");
    t.fright.interactiveSkipLabel = { ha: "x", en: "Skip the stones" };
    expect(skipLabel(t)).toBe("Skip the stones");
  });
});

describe("the reader shows the moment on its beat only", () => {
  it("shows the stones only on beat 4, not on the other monster beat", async () => {
    const t = demoTale();
    const h = await mount(t);
    const four = interactiveBeat(t);
    for (let i = 0; i < t.beats.length; i++) {
      h.goTo(i);
      await vi.advanceTimersByTimeAsync(20);
      expect(bar().hidden, `beat ${t.beats[i].n}`).toBe(i !== four);
    }
    h.destroy();
  });

  it("never shows the stones in a tale with no interactive moment", async () => {
    const t = demoTale();
    t.fright.interactive = null;
    const h = await mount(t);
    for (let i = 0; i < t.beats.length; i++) {
      h.goTo(i);
      await vi.advanceTimersByTimeAsync(20);
      expect(bar().hidden).toBe(true);
    }
    h.destroy();
  });

  it("always has a visible Skip to story button while the moment is shown", async () => {
    const t = demoTale();
    const h = await mount(t);
    h.goTo(interactiveBeat(t));
    await vi.advanceTimersByTimeAsync(20);
    expect(bar().hidden).toBe(false);
    expect(skip().hidden).toBe(false);
    expect(skip().disabled).toBe(false);
    expect(skip().textContent!.trim()).toBe("Skip to story");
    h.destroy();
  });

  it("uses the tale's interactiveSkipLabel when it has one", async () => {
    const t = demoTale();
    t.fright.interactiveSkipLabel = { ha: "x", en: "Skip the stones" };
    const h = await mount(t);
    h.goTo(interactiveBeat(t));
    await vi.advanceTimersByTimeAsync(20);
    expect(skip().textContent!.trim()).toBe("Skip the stones");
    h.destroy();
  });

  it("Skip goes on with the story and the moment does not come back", async () => {
    const t = demoTale();
    const beats: number[] = [];
    const h = await mount(t);
    h.on("beat", (e: { index: number }) => beats.push(e.index));
    const four = interactiveBeat(t);
    h.goTo(four);
    await vi.advanceTimersByTimeAsync(20);
    skip().click();
    await vi.advanceTimersByTimeAsync(20);
    expect(beats.at(-1)).toBe(four + 1);
    expect(bar().hidden).toBe(true);
    h.goTo(four);
    await vi.advanceTimersByTimeAsync(20);
    expect(bar().hidden).toBe(true);
    h.destroy();
  });

  it("does not block: the reader moves on from the moment without touching it", async () => {
    const t = demoTale();
    const beats: number[] = [];
    const h = await mount(t);
    h.on("beat", (e: { index: number }) => beats.push(e.index));
    const four = interactiveBeat(t);
    h.goTo(four);
    await vi.advanceTimersByTimeAsync(20);
    (document.getElementById("btn-next") as HTMLButtonElement).click();
    await vi.advanceTimersByTimeAsync(20);
    expect(beats.at(-1)).toBe(four + 1);
    expect(bar().hidden).toBe(true);
    h.destroy();
  });
});

describe("the Skip control is at least 44x44 px", () => {
  const css = (f: string) => fs.readFileSync(path.resolve(__dirname, `../../src/stage/${f}`), "utf8");
  const px = (rule: string, prop: string) => Number(rule.match(new RegExp(`${prop}:\\s*(\\d+)px`))?.[1] ?? 0);
  for (const f of ["reader.css", "reader-phone.css"]) {
    it(`${f}: .stone-skip-btn has min-block-size and min-inline-size of at least 44px`, () => {
      const rule = css(f).match(/\.stone-skip-btn\s*\{[^}]*\}/)?.[0] ?? "";
      expect(px(rule, "min-block-size")).toBeGreaterThanOrEqual(44);
      expect(px(rule, "min-inline-size")).toBeGreaterThanOrEqual(44);
    });
  }
});
