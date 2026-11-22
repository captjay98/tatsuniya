// @vitest-environment jsdom
// READ 3.3. Properties READ-P9, READ-P10. Requirements READ-R5.1, READ-R5.2, READ-R5.3, READ-R5.4.
import { afterEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { renderTokens, markCurrent, normWord, tokenAt } from "../../src/stage/player.js";

const markup = fs.readFileSync(path.resolve(__dirname, "../../src/stage/stage.html"), "utf8");
const tale = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../public/demo/auta-dodo.json"), "utf8"));
afterEach(() => { document.body.innerHTML = ""; });

// A generated beat: words with non-decreasing timings; ha is the words joined; some words carry notes.
const beatArb = fc
  .array(fc.tuple(fc.stringMatching(/^[A-Za-zɓɗƙƴ'’]{1,8}[.,;?!]?$/), fc.boolean(), fc.double({ min: 0.05, max: 1, noNaN: true })), { minLength: 1, maxLength: 30 })
  .map((parts) => {
    let t = 0;
    const words = parts.map(([w, , d]) => { const o = { w, t0: t, t1: t + d }; t += d; return o; });
    const notes = parts.filter(([, n]) => n).map(([w]) => ({ w, pos: "word", gloss: "unverified" }));
    return { n: 1, ha: words.map((x) => x.w).join(" "), words, notes };
  });

function container() {
  document.body.innerHTML = `<div id="sub-boko"></div>`;
  return document.getElementById("sub-boko") as HTMLElement;
}

describe("READ-P9 tokens mirror the words", () => {
  it("for any beat, the tokens equal ha split on spaces, in order, one per words[i]", () => {
    fc.assert(
      fc.property(beatArb, (beat) => {
        const el = container();
        const buttons = renderTokens(el, beat, {});
        const texts = [...el.querySelectorAll("button.word-token")].map((b) => (b.textContent ?? "").trim());
        expect(texts).toEqual(beat.ha.split(/\s+/));
        expect(buttons.length).toBe(beat.words.length);
        buttons.forEach((b: HTMLButtonElement, i: number) => {
          expect(b.type).toBe("button");
          expect(b.dataset.i).toBe(String(i));
        });
      }),
      { numRuns: 200 },
    );
  });

  it("the annotated tokens are exactly those that match a note", () => {
    fc.assert(
      fc.property(beatArb, (beat) => {
        const el = container();
        renderTokens(el, beat, {});
        const keys = new Set(beat.notes.map((n: { w: string }) => normWord(n.w)));
        for (const b of el.querySelectorAll<HTMLButtonElement>("button.word-token")) {
          expect(b.classList.contains("has-note")).toBe(keys.has(normWord(b.textContent ?? "")));
        }
      }),
      { numRuns: 200 },
    );
  });

  it("holds for every beat of the demo tale", () => {
    for (const beat of tale.beats) {
      const el = container();
      renderTokens(el, beat, {});
      const texts = [...el.querySelectorAll("button.word-token")].map((b) => (b.textContent ?? "").trim());
      expect(texts).toEqual(beat.ha.split(/\s+/).filter(Boolean));
    }
  });
});

describe("READ-P10 and READ-R5.3 one current token, no scroll", () => {
  it("for any time, at most one token is current and it is the one tokenAt names", () => {
    fc.assert(
      fc.property(beatArb, fc.double({ min: -1, max: 40, noNaN: true }), (beat, t) => {
        const el = container();
        renderTokens(el, beat, {});
        const scroll = vi.fn();
        Element.prototype.scrollIntoView = scroll;
        const idx = tokenAt(beat.words, t);
        markCurrent(el, idx);
        const current = el.querySelectorAll('[aria-current="true"]');
        expect(current.length).toBe(idx === -1 ? 0 : 1);
        if (idx !== -1) expect((current[0] as HTMLElement).dataset.i).toBe(String(idx));
        expect(el.querySelectorAll(".is-current").length).toBe(idx === -1 ? 0 : 1);
        expect(scroll).not.toHaveBeenCalled();
      }),
      { numRuns: 200 },
    );
  });

  it("marking never changes the text (so a live region does not re-announce it)", () => {
    fc.assert(
      fc.property(beatArb, fc.array(fc.integer({ min: -1, max: 30 })), (beat, seq) => {
        const el = container();
        renderTokens(el, beat, {});
        const text = el.textContent;
        for (const i of seq) markCurrent(el, i < beat.words.length ? i : -1);
        expect(el.textContent).toBe(text);
      }),
    );
  });
});

describe("READ-R5.4 one polite live region per beat, not per word", () => {
  it("the caption stack is the single live region over the tokens", () => {
    document.body.innerHTML = markup;
    const stack = document.querySelector(".caption-stack") as HTMLElement;
    expect(stack.getAttribute("aria-live")).toBe("polite");
    const boko = document.getElementById("sub-boko") as HTMLElement;
    renderTokens(boko, tale.beats[0], {});
    expect(boko.querySelectorAll("[aria-live]").length).toBe(0);
    expect(boko.getAttribute("aria-live")).toBeNull();
    let n = 0;
    for (let el: HTMLElement | null = boko; el; el = el.parentElement) if (el.hasAttribute("aria-live")) n++;
    expect(n).toBe(1);
  });
});

describe("READ-R6.4 a token with no note does nothing; a noted token calls onNote", () => {
  it("click routing", () => {
    const el = container();
    const onNote = vi.fn();
    const beat = { n: 1, ha: "Dodo ya zo", words: [{ w: "Dodo", t0: 0, t1: 1 }, { w: "ya", t0: 1, t1: 2 }, { w: "zo", t0: 2, t1: 3 }], notes: [{ w: "Dodo", gloss: "the monster" }] };
    renderTokens(el, beat, { onNote });
    (el.querySelector('[data-i="1"]') as HTMLButtonElement).click();
    expect(onNote).not.toHaveBeenCalled();
    (el.querySelector('[data-i="0"]') as HTMLButtonElement).click();
    expect(onNote).toHaveBeenCalledWith(beat.notes[0], beat.words[0], el.querySelector('[data-i="0"]'));
  });
});
