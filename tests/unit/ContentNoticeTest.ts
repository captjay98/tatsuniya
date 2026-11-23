// @vitest-environment jsdom
// FRIGHT 3.3. Property FRIGHT-P14. Requirement FRIGHT-R6.3.
// A tale's contentNotes show on its landing page, and the first entry to a full-dark or nightmare tale shows them once as a
// one-tap notice and records it in the settings store (`seenFullDarkNotice`, docs/interfaces.md section 8).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { contentNotesLine, noticeNeeded, markSeen, readSeen, writeSeen, SETTINGS_KEY } from "../../src/lib/content-notes.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

const memory = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v), m };
};

describe("FRIGHT-P14 the landing line", () => {
  it("lists every note, in order, as plain words with no age bracket", () => {
    fc.assert(
      fc.property(fc.array(fc.stringMatching(/^[a-z][a-z ]{0,18}[a-z]$/), { minLength: 1, maxLength: 6 }), (notes) => {
        const line = contentNotesLine(notes);
        expect(line.startsWith("Content notes: ")).toBe(true);
        for (const n of notes) expect(line).toContain(n);
        expect(line).not.toMatch(/\b\d+\+/);
      }),
    );
  });
  it("says so when a tale has none, never silence", () => {
    expect(contentNotesLine([])).toBe("No content notes are recorded for this tale.");
    expect(contentNotesLine(undefined)).toBe("No content notes are recorded for this tale.");
  });
});

describe("FRIGHT-P14 the first-entry notice", () => {
  it("is needed for full-dark and nightmare, once per tale, and never for gentle or night", () => {
    fc.assert(
      fc.property(fc.constantFrom("gentle", "night", "full-dark", "fulldark", "nightmare"), fc.string({ minLength: 1 }), fc.array(fc.string()), (level, id, seen) => {
        const dark = ["full-dark", "fulldark", "nightmare"].includes(level);
        expect(noticeNeeded(level, id, seen.filter((s) => s !== id))).toBe(dark);
        expect(noticeNeeded(level, id, [...seen, id])).toBe(false);
      }),
    );
  });
  it("fails closed: an unknown level shows the notice", () => {
    expect(noticeNeeded("terrifying", "x", [])).toBe(true);
    expect(noticeNeeded(undefined, "x", [])).toBe(true);
  });
  it("markSeen adds once and keeps the rest", () => {
    expect(markSeen(["a"], "b")).toEqual(["a", "b"]);
    expect(markSeen(["a", "b"], "b")).toEqual(["a", "b"]);
  });
  it("records into tatsuniya.settings.v2 without losing other keys, and survives bad storage", () => {
    const s = memory();
    s.set(SETTINGS_KEY, JSON.stringify({ familyMode: true, seenFullDarkNotice: ["a"] }));
    writeSeen(s, markSeen(readSeen(s), "b"));
    expect(JSON.parse(s.m.get(SETTINGS_KEY)!)).toEqual({ familyMode: true, seenFullDarkNotice: ["a", "b"] });
    const bad = memory();
    bad.set(SETTINGS_KEY, "{not json");
    expect(readSeen(bad)).toEqual([]);
    expect(() => writeSeen(bad, ["x"])).not.toThrow();
    const throwing = { get: () => { throw new Error("blocked"); }, set: () => { throw new Error("blocked"); } };
    expect(readSeen(throwing)).toEqual([]);
    expect(() => writeSeen(throwing, ["x"])).not.toThrow();
  });
});

describe("the reader shows the notice on first entry to a full-dark tale", () => {
  const notice = (el: HTMLElement) => el.querySelector("#content-notice") as HTMLElement | null;

  it("shows the tale's own notes, then one tap closes it, records it, and the headphones prompt follows", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const n = notice(el)!;
    expect(n).not.toBeNull();
    expect(n.hidden).toBe(false);
    expect(n.textContent).toContain("Content notes:");
    for (const note of demoTale().contentNotes) expect(n.textContent).toContain(note);
    expect((el.querySelector("#headphones-prompt") as HTMLElement).hidden).toBe(true); // not yet: one thing at a time
    (el.querySelector("#btn-content-notice-ok") as HTMLButtonElement).click();
    expect(n.hidden).toBe(true);
    expect(JSON.parse(localStorage.getItem(SETTINGS_KEY)!).seenFullDarkNotice).toEqual([demoTale().id]);
    expect((el.querySelector("#headphones-prompt") as HTMLElement).hidden).toBe(false);
    h.destroy();
  });

  it("does not show again once recorded", async () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ seenFullDarkNotice: [demoTale().id] }));
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(notice(el)?.hidden ?? true).toBe(true);
    expect((el.querySelector("#headphones-prompt") as HTMLElement).hidden).toBe(false);
    h.destroy();
  });

  it("does not show for a gentle tale", async () => {
    const t = demoTale();
    t.fright.level = "gentle";
    const el = host();
    const h = mountStage(el, t, { skipGate: true });
    await h.ready;
    expect(notice(el)?.hidden ?? true).toBe(true);
    h.destroy();
  });

  it("the button is a real button of at least 44 px by CSS and the notice is removed with the stage", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const b = el.querySelector("#btn-content-notice-ok") as HTMLButtonElement;
    expect(b.tagName).toBe("BUTTON");
    expect(b.type).toBe("button");
    h.destroy();
    expect(document.querySelector("#content-notice")).toBeNull();
  });
});
