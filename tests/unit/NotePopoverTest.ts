// @vitest-environment jsdom
// READ 3.4. Properties READ-P11, READ-P12. Requirements READ-R6.1, READ-R6.2, READ-R6.3, READ-R6.4.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { createNotePopover, hearMode } from "../../src/stage/note-popover.js";

const markup = fs.readFileSync(path.resolve(__dirname, "../../src/stage/stage.html"), "utf8");
const $ = (id: string) => document.getElementById(id) as HTMLElement;

beforeEach(() => {
  document.body.innerHTML = markup;
  const p = HTMLElement.prototype as unknown as { showPopover?: () => void; hidePopover?: () => void };
  p.showPopover = function (this: HTMLElement) { this.dataset.popoverOpen = "true"; };
  p.hidePopover = function (this: HTMLElement) { delete this.dataset.popoverOpen; };
});
afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });

const isOpen = () => $("note-popover").dataset.popoverOpen === "true";

function make(over: Record<string, unknown> = {}) {
  return createNotePopover({ root: document, getVoices: () => [], hasAudio: () => false, onHear: vi.fn(), onSave: vi.fn(), onSource: vi.fn(), ...over });
}
function opener() {
  const b = document.createElement("button");
  b.textContent = "Dodo";
  document.body.appendChild(b);
  b.focus();
  return b;
}

const noteArb = fc.record({
  w: fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim().length > 0),
  pos: fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim().length > 0),
  gloss: fc.string({ minLength: 1, maxLength: 40 }).filter((s) => s.trim().length > 0),
  diff1913: fc.string({ minLength: 1, maxLength: 40 }).filter((s) => s.trim().length > 0),
});

describe("READ-P11 and READ-R6.1 the popover shows what the note says", () => {
  it("for any note, the popover holds headword, POS, gloss and the 1913 diff", () => {
    fc.assert(
      fc.property(noteArb, (note) => {
        const pop = make();
        expect(pop.open(note, null, opener())).toBe(true);
        expect($("note-pop-term").textContent).toBe(note.w);
        expect($("note-pop-pos").textContent).toBe(note.pos);
        expect($("note-pop-gloss").textContent).toBe(note.gloss);
        expect($("note-pop-diff").textContent).toContain(note.diff1913);
        expect($("note-pop-diff").hidden).toBe(false);
        expect(isOpen()).toBe(true);
        pop.close();
        pop.dispose();
      }),
      { numRuns: 80 },
    );
  });

  it("the diff line is labelled 1913 -> Modern Boko", () => {
    const pop = make();
    pop.open({ w: "Auta,", pos: "proper noun", gloss: "g", diff1913: "ya 20 -> ya zo" }, null, opener());
    expect($("note-pop-diff").textContent).toMatch(/^1913 → Modern Boko: /);
    pop.dispose();
  });

  it("a note with no diff hides the diff line", () => {
    const pop = make();
    pop.open({ w: "ya", pos: "verb", gloss: "g" }, null, opener());
    expect($("note-pop-diff").hidden).toBe(true);
    pop.dispose();
  });
});

describe("READ-R6.4 no note, no popover", () => {
  it("open(null) does nothing and returns false", () => {
    const pop = make();
    expect(pop.open(null, null, opener())).toBe(false);
    expect(isOpen()).toBe(false);
    pop.dispose();
  });
});

describe("READ-R6.3 Escape closes and returns focus to the token", () => {
  it("returns focus", () => {
    const pop = make();
    const b = opener();
    pop.open({ w: "Dodo", pos: "noun", gloss: "g" }, null, b);
    $("btn-save-word").focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(b);
    pop.dispose();
  });

  it("removes its Escape listener on dispose", () => {
    const spy = vi.spyOn(document, "removeEventListener");
    const pop = make();
    pop.open({ w: "Dodo", pos: "noun", gloss: "g" }, null, opener());
    pop.dispose();
    expect(spy).toHaveBeenCalledWith("keydown", expect.any(Function));
  });
});

describe("READ-P12 and READ-R6.2 Hear word degrades", () => {
  it("hearMode: seek with audio and timing, speech with a Hausa voice, otherwise none", () => {
    const t = { w: "Dodo", t0: 1.2, t1: 1.8 };
    expect(hearMode({ hasAudio: true, timing: t, voices: [] })).toBe("seek");
    expect(hearMode({ hasAudio: false, timing: t, voices: [{ lang: "ha-NG" }] })).toBe("speech");
    expect(hearMode({ hasAudio: false, timing: t, voices: [{ lang: "en-GB" }, { lang: "hak" }] })).toBe("none");
    expect(hearMode({ hasAudio: true, timing: null, voices: [] })).toBe("none");
  });

  it("with no audio and no Hausa voice the button is hidden", () => {
    const pop = make();
    pop.open({ w: "Dodo", pos: "n", gloss: "g" }, { w: "Dodo", t0: 0, t1: 1 }, opener());
    expect($("btn-hear-word").hidden).toBe(true);
    pop.dispose();
  });

  it("with audio the button seeks exactly [t0, t1]", () => {
    const onHear = vi.fn();
    const pop = make({ hasAudio: () => true, onHear });
    const timing = { w: "Dodo", t0: 2.25, t1: 2.9 };
    pop.open({ w: "Dodo", pos: "n", gloss: "g" }, timing, opener());
    expect($("btn-hear-word").hidden).toBe(false);
    $("btn-hear-word").click();
    expect(onHear).toHaveBeenCalledWith({ mode: "seek", t0: 2.25, t1: 2.9, w: "Dodo" });
    pop.dispose();
  });

  it("Save word and 1913 page call back with the note", () => {
    const onSave = vi.fn();
    const onSource = vi.fn();
    const pop = make({ onSave, onSource });
    const note = { w: "Dodo", pos: "n", gloss: "g" };
    pop.open(note, null, opener());
    expect($("btn-save-word").textContent).toMatch(/Save word/);
    expect($("btn-note-source").textContent).toMatch(/1913 [Pp]age/);
    $("btn-save-word").click();
    expect(onSave).toHaveBeenCalledWith(note);
    $("btn-note-source").click();
    expect(onSource).toHaveBeenCalled();
    pop.dispose();
  });
});
