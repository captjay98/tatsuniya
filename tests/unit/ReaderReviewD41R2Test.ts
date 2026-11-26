// @vitest-environment jsdom
// d41-reader-r1 fix round 2: F3, F5b, F6, F7, F10 (F9 is CSS only; see the computed-style note in the devlog).
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderSourceSheet } from "../../src/stage/source-sheet.js";
import { dragHintHidden } from "../../src/stage/hint-rules.js";

const root = path.resolve(__dirname, "../..");
const markup = fs.readFileSync(path.join(root, "src/stage/stage.html"), "utf8");
const readTale = (id: string) => JSON.parse(fs.readFileSync(path.join(root, `public/data/tales/${id}.json`), "utf8"));
const css = fs.readFileSync(path.join(root, "src/stage/reader-phone.css"), "utf8");

beforeEach(() => { document.body.innerHTML = markup; });
afterEach(() => { document.body.innerHTML = ""; });

describe("F3 one scan is shown once, with one honest caption", () => {
  it("a Rattray beat whose Hausa and English leaf are the same image shows a single leaf", () => {
    const t = readTale("lion-leopard");
    renderSourceSheet(document, t, t.beats[6]);
    const leaves = Array.from(document.querySelectorAll("#source-dialog .scan-leaf")) as HTMLElement[];
    const shown = leaves.filter((l) => !l.hidden);
    expect(shown.length).toBe(1);
    expect(shown[0]!.textContent).not.toMatch(/\(Hausa\)|\(English\)/);
  });
  it("a Tremearne beat keeps both leaves", () => {
    const t = readTale("auta-dodo");
    renderSourceSheet(document, t, t.beats[0]);
    const leaves = Array.from(document.querySelectorAll("#source-dialog .scan-leaf")) as HTMLElement[];
    expect(leaves.filter((l) => !l.hidden).length).toBe(2);
  });
});

describe("F5b one lamp hint at a time", () => {
  it("the drag hint is hidden while the Light the lamp button is shown", () => {
    const base = { hintDone: false, reducedMotion: false, fright: "fulldark", lightLampShown: false };
    expect(dragHintHidden(base)).toBe(false);
    expect(dragHintHidden({ ...base, lightLampShown: true })).toBe(true);
  });
  it("the drag hint is never hidden by the headphones prompt (it is stacked under it)", () => {
    expect(dragHintHidden({ hintDone: false, reducedMotion: false, fright: "nightmare", lightLampShown: false })).toBe(false);
    expect(/\.drag-hint\.is-below-prompt\s*\{[^}]*top:\s*116px/.test(css)).toBe(true);
  });
});

describe("F6 the phone crop holds the figure the beat names", () => {
  it("gizo-greedy-birds beat 9 looks at the left, where the spider sits on the branch", () => {
    expect(readTale("gizo-greedy-birds").beats[8].artFocus[0]).toBeLessThanOrEqual(0.3);
  });
  it("gizo-greedy-birds beat 10 (he sank and drowned) has no spider layer", () => {
    const t = readTale("gizo-greedy-birds");
    const sc = t.scenes[t.beats[9].sceneId];
    expect(sc.layers.length).toBe(0);
    expect(sc.alt).not.toMatch(/spider/i);
  });
  it("lion-leopard beat 1 looks at the lion, left of centre", () => {
    expect(readTale("lion-leopard").beats[0].artFocus[0]).toBeLessThanOrEqual(0.3);
  });
});

describe("F7 the headphones prompt takes the header slot on phones", () => {
  it("its top is no lower than the 64 px light-lamp slot, clear of the mode chip (BL-B)", () => {
    const m = /@media[^{]*max-width[^{]*\{[^]*?\.headphones-prompt\s*\{[^}]*top:\s*(\d+)px/.exec(css);
    expect(m).not.toBeNull();
    expect(Number(m![1])).toBeLessThanOrEqual(64);
  });
});

describe("F10 long beat text can be read to its end", () => {
  it("the Hausa block scrolls and its scroll cue is at least 24 px, so a cut reads as 'more below'", () => {
    expect(/\.sub-boko-wrap\s*\{[^}]*overflow-y:\s*auto/.test(css)).toBe(true);
    expect(css).toMatch(/background-size:\s*100% 24px, 100% 24px, 100% 24px, 100% 24px/);
  });
});
