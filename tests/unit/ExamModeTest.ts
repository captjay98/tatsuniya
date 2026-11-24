// @vitest-environment jsdom
// PACK 2.1. Property PACK-P6. Requirements PACK-R3.1 to PACK-R3.4.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { renderCaptions } from "../../src/stage/player.js";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const markup = fs.readFileSync(path.resolve(__dirname, "../../src/stage/stage.html"), "utf8");
const css = fs.readFileSync(path.resolve(__dirname, "../../src/stage/reader.css"), "utf8");
const tale = demoTale();
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const reveal = () => document.querySelector("[data-exam-reveal]") as HTMLButtonElement;

afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });

describe("PACK-P6 exam mode masks and reveals", () => {
  beforeEach(() => { document.body.innerHTML = markup; });

  it("PACK-R3.1/R3.3 with exam on the English stays laid out, is masked and is out of the accessibility tree; off, it is neither", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: tale.beats.length - 1 }), fc.boolean(), fc.boolean(), fc.boolean(), (i, showEn, exam, revealed) => {
        const beat = tale.beats[i];
        renderCaptions(document, tale, beat, { showEn, exam, revealed });
        const en = $("sub-en");
        const masked = exam && !revealed;
        expect(en.hidden).toBe(!showEn);
        expect(en.textContent).toBe(beat.en);
        expect(en.dataset.masked === "true").toBe(masked);
        expect(en.getAttribute("aria-hidden") === "true").toBe(masked);
        expect(document.documentElement.dataset.exam === "true").toBe(exam);
        expect(reveal().hidden).toBe(!(showEn && exam && !revealed));
      }),
    );
  });

  it("PACK-R3 (S-6) with English off, the hikima English is never masked (Reveal is hidden, so a mask could not be lifted)", () => {
    const hik = tale.beats.find((b: { isHikima?: boolean }) => b.isHikima) ?? { ...tale.beats[0], isHikima: true };
    renderCaptions(document, tale, hik, { showEn: false, exam: true, revealed: false });
    expect($("hikima-en").dataset.masked).toBeUndefined();
    expect($("hikima-en").hasAttribute("aria-hidden")).toBe(false);
    renderCaptions(document, tale, hik, { showEn: true, exam: true, revealed: false });
    expect($("hikima-en").dataset.masked).toBe("true");
  });

  it("PACK-R3.1 the stylesheet blurs the masked English by 5px and hides underlines until hover, focus or reveal", () => {
    expect(css).toMatch(/\.sub-en\[data-masked="true"\][^{]*\{[^}]*filter:\s*blur\(5px\)/);
    expect(css).toMatch(/html\[data-exam="true"\][^{]*\.sub-word\.has-note[^{]*\{[^}]*text-decoration:\s*none/);
    expect(css).toMatch(/\.sub-word\.has-note:(hover|focus)/);
  });

  it("PACK-R3.2 the Reveal control is a real button of at least 44x44 px by rule", () => {
    renderCaptions(document, tale, tale.beats[0], { showEn: true, exam: true });
    expect(reveal().tagName).toBe("BUTTON");
    expect(reveal().type).toBe("button");
    expect(reveal().classList.contains("tool-btn")).toBe(true); // .tool-btn sets min 44x44
    expect(reveal().textContent?.trim()).toBe("Reveal");
  });
});

describe("PACK-P6 in the mounted stage", () => {
  it("PACK-R3.2/R3.4 a stored exam setting masks on load; one press reveals the current beat only; the next beat is masked again", async () => {
    installBrowserStubs();
    const el = host();
    const h = mountStage(el, tale, { skipGate: true, exam: true, showEnglish: true });
    await h.ready;
    expect($("sub-en").dataset.masked).toBe("true");
    expect($("sub-en").getAttribute("aria-hidden")).toBe("true");
    reveal().click();
    expect($("sub-en").dataset.masked).toBeUndefined();
    expect($("sub-en").hasAttribute("aria-hidden")).toBe(false);
    expect(reveal().hidden).toBe(true);
    $("btn-next").click();
    expect($("sub-en").dataset.masked).toBe("true");
    expect($("sub-en").getAttribute("aria-hidden")).toBe("true");
    h.destroy();
  });

  it("PACK-R3.4 (B-1) switching #chk-exam emits a settings event carrying exam, so the reader can store it", async () => {
    installBrowserStubs();
    const h = mountStage(host(), tale, { skipGate: true, showEnglish: true });
    await h.ready;
    const seen: unknown[] = [];
    h.on("settings", (e: { settings: Record<string, unknown> }) => seen.push(e.settings.exam));
    const chk = $("chk-exam") as HTMLInputElement;
    chk.checked = true;
    chk.dispatchEvent(new Event("change", { bubbles: true }));
    chk.checked = false;
    chk.dispatchEvent(new Event("change", { bubbles: true }));
    expect(seen).toEqual([true, false]);
    h.destroy();
  });

  it("PACK-R3.4 (S-3) the checkboxes show the stored settings on mount and after setSettings", async () => {
    installBrowserStubs();
    const h = mountStage(host(), tale, { skipGate: true, exam: true, showEnglish: false });
    await h.ready;
    expect(($("chk-exam") as HTMLInputElement).checked).toBe(true);
    expect(($("chk-en") as HTMLInputElement).checked).toBe(false);
    h.setSettings({ exam: false, showEnglish: true });
    expect(($("chk-exam") as HTMLInputElement).checked).toBe(false);
    expect(($("chk-en") as HTMLInputElement).checked).toBe(true);
    h.destroy();
  });

  it("PACK-R3.2 (S-5) pressing Reveal keeps keyboard focus: it moves to the English line, which is announced through #stage-cue", async () => {
    installBrowserStubs();
    const h = mountStage(host(), tale, { skipGate: true, exam: true, showEnglish: true });
    await h.ready;
    reveal().focus();
    reveal().click();
    expect(document.activeElement).toBe($("sub-en"));
    expect($("sub-en").getAttribute("tabindex")).toBe("-1");
    expect($("stage-cue").textContent).toContain(tale.beats[0].en);
    h.destroy();
  });

  it("PACK-R3 (N-1) dispose clears data-exam and data-exam-revealed from <html>", async () => {
    installBrowserStubs();
    const h = mountStage(host(), tale, { skipGate: true, exam: true, showEnglish: true });
    await h.ready;
    expect(document.documentElement.dataset.exam).toBe("true");
    h.destroy();
    expect(document.documentElement.dataset.exam).toBeUndefined();
    expect(document.documentElement.dataset.examRevealed).toBeUndefined();
  });

  it("PACK-R3.3 turning Exam Mode off restores the English to the accessibility tree", async () => {
    installBrowserStubs();
    const el = host();
    const h = mountStage(el, tale, { skipGate: true, exam: true, showEnglish: true });
    await h.ready;
    const chk = $("chk-exam") as HTMLInputElement;
    chk.checked = false;
    chk.dispatchEvent(new Event("change", { bubbles: true }));
    expect($("sub-en").hasAttribute("aria-hidden")).toBe(false);
    expect($("sub-en").dataset.masked).toBeUndefined();
    expect(document.documentElement.dataset.exam).toBe("false");
    h.destroy();
  });
});
