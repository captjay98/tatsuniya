// @vitest-environment jsdom
// FRIGHT 2.2. Property FRIGHT-P8. Requirements FRIGHT-R3.1, FRIGHT-R3.6, FRIGHT-R3.7.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createStonesBar } from "../../src/stage/stones-bar.js";

function dom() {
  document.body.innerHTML = `<div id="stones-bar" hidden><div id="stones-dots"></div><span id="stones-count"></span>
    <button id="btn-throw-stone">Throw</button><button id="btn-skip-stones">Skip to story</button></div>`;
  const q = (id: string) => document.getElementById(id) as HTMLElement;
  return { bar: q("stones-bar"), dots: q("stones-dots"), count: q("stones-count"), throwBtn: q("btn-throw-stone"), skipBtn: q("btn-skip-stones") };
}
let els: ReturnType<typeof dom>;
let hooks: { onChange: (n: number) => void; onCue: (c: string) => void; onHint: (s: boolean) => void; onDone: () => void; onSkip: () => void } & Record<string, ReturnType<typeof vi.fn>>;
beforeEach(() => {
  els = dom();
  hooks = { onChange: vi.fn(), onCue: vi.fn(), onHint: vi.fn(), onDone: vi.fn(), onSkip: vi.fn() } as unknown as typeof hooks;
});
const make = (initial = 0) => createStonesBar({ els, initial, ...hooks });

describe("FRIGHT-R3.1 the bar shows seven dots and the two buttons", () => {
  it("renders seven dots, none used, and '0 of 7'", () => {
    make();
    expect(els.dots.querySelectorAll(".stone-dot").length).toBe(7);
    expect(els.dots.querySelectorAll(".is-used").length).toBe(0);
    expect(els.count.textContent).toBe("0 of 7");
  });
});

describe("FRIGHT-R3.2 and R3.5 a throw counts only while the lamp is over the monster", () => {
  it("without the lamp: no count, a hint is asked for", () => {
    const b = make();
    els.throwBtn.click();
    expect(b.state().thrown).toBe(0);
    expect(els.count.textContent).toBe("0 of 7");
    expect(hooks.onHint).toHaveBeenLastCalledWith(true);
    expect(hooks.onCue).not.toHaveBeenCalled();
  });
  it("with the lamp: one dot used, '1 of 7', the sizzle cue, the hint cleared", () => {
    const b = make();
    b.setLamp(true);
    els.throwBtn.click();
    expect(els.dots.querySelectorAll(".is-used").length).toBe(1);
    expect(els.count.textContent).toBe("1 of 7");
    expect(hooks.onCue).toHaveBeenLastCalledWith("sizzle");
    expect(hooks.onChange).toHaveBeenLastCalledWith(1);
  });
  it("the seventh stone is the dawn and calls onDone once; further throws change nothing", () => {
    const b = make();
    b.setLamp(true);
    for (let i = 0; i < 9; i++) els.throwBtn.click();
    expect(b.state().thrown).toBe(7);
    expect(hooks.onCue).toHaveBeenLastCalledWith("dawn");
    expect(hooks.onDone).toHaveBeenCalledTimes(1);
    expect(els.count.textContent).toBe("7 of 7");
  });
});

describe("FRIGHT-R3.4 skip", () => {
  it("marks all seven thrown with no cue and no fright effect, even without the lamp", () => {
    const b = make();
    els.skipBtn.click();
    expect(b.state().thrown).toBe(7);
    expect(els.count.textContent).toBe("7 of 7");
    expect(hooks.onCue).not.toHaveBeenCalled();
    expect(hooks.onSkip).toHaveBeenCalledTimes(1);
    expect(hooks.onChange).toHaveBeenLastCalledWith(7);
  });
});

describe("FRIGHT-R3.4 and R5.6 Skip always works (review B-1)", () => {
  it("calls onSkip when the stored count is already 7", () => {
    make(7);
    els.skipBtn.click();
    expect(hooks.onSkip).toHaveBeenCalledTimes(1);
  });
  it("calls onSkip again after the dawn, on every click", () => {
    const b = make();
    b.setLamp(true);
    for (let i = 0; i < 7; i++) els.throwBtn.click();
    els.skipBtn.click();
    els.skipBtn.click();
    expect(hooks.onSkip).toHaveBeenCalledTimes(2);
  });
});

describe("FRIGHT-R3.7 the count is resumable", () => {
  it("starts from a stored count and clamps a bad one", () => {
    expect(make(3).state().thrown).toBe(3);
    expect(els.count.textContent).toBe("3 of 7");
    expect(els.dots.querySelectorAll(".is-used").length).toBe(3);
    expect(createStonesBar({ els: dom(), initial: 99, ...hooks }).state().thrown).toBe(7);
    expect(createStonesBar({ els: dom(), initial: -4, ...hooks }).state().thrown).toBe(0);
    expect(createStonesBar({ els: dom(), initial: Number.NaN, ...hooks }).state().thrown).toBe(0);
  });
  it("reports every change so the caller can persist it", () => {
    const b = make(2);
    b.setLamp(true);
    els.throwBtn.click();
    expect(hooks.onChange).toHaveBeenLastCalledWith(3);
  });
});

describe("FRIGHT-R3.6 the controls are real buttons with names", () => {
  it("both are buttons, reachable by keyboard (no negative tabindex), and the dots carry an accessible name", () => {
    make();
    for (const b of [els.throwBtn, els.skipBtn]) { expect(b.tagName).toBe("BUTTON"); expect(b.tabIndex).toBeGreaterThanOrEqual(0); }
    expect(els.dots.getAttribute("role")).toBe("img");
    expect(els.dots.getAttribute("aria-label")).toBe("0 of 7 stones thrown");
  });
  it("destroy removes the click handlers", () => {
    const b = make();
    b.setLamp(true);
    b.destroy();
    els.throwBtn.click();
    els.skipBtn.click();
    expect(hooks.onChange).not.toHaveBeenCalled();
  });
});
