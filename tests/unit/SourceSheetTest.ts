// @vitest-environment jsdom
// READ 3.5. Properties READ-P13, READ-P14. Requirements READ-R7.1, READ-R7.4, READ-R7.5, READ-R7.6.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderSourceSheet, spreadLabel, scanPath, markBox } from "../../src/stage/source-sheet.js";

const root = path.resolve(__dirname, "../..");
const markup = fs.readFileSync(path.join(root, "src/stage/stage.html"), "utf8");
const tale = JSON.parse(fs.readFileSync(path.join(root, "public/demo/auta-dodo.json"), "utf8"));
const $ = (id: string) => document.getElementById(id) as HTMLElement;

beforeEach(() => { document.body.innerHTML = markup; });
afterEach(() => { document.body.innerHTML = ""; });

describe("R-4 the mark shows only a measured box", () => {
  const box = { left: 10, top: 10, width: 80, height: 20 };
  it("a placeholder box (no boxMeasured: true) gives no mark", () => {
    expect(markBox({ ajamiBox: box, textBox: box })).toEqual({ ajami: null, text: null });
    renderSourceSheet(document, tale, { ...tale.beats[0], sourceSpread: { ...tale.beats[0].sourceSpread, ajamiBox: box, textBox: box } });
    expect($("src-ajami-box").hidden).toBe(true);
    expect($("src-text-box").hidden).toBe(true);
  });
  it("a measured box gives a mark", () => {
    expect(markBox({ ajamiBox: box, textBox: box, boxMeasured: true }).ajami).not.toBeNull();
  });
});

describe("READ-R7.1 the spread label", () => {
  it("Tremearne: 1914 Hausa pp. <a>–<b> | 1913 English pp. <a>–<b> (edition ranges; d41-reader-r1 F2)", () => {
    expect(spreadLabel(tale, tale.beats[0])).toBe("1914 Hausa pp. 151–152 | 1913 English pp. 408–410");
  });
  it("Rattray: Facing Ajami leaf | 1913 Romanised + English", () => {
    const r = { ...tale, source: { ...tale.source, collection: "rattray-1913", hasAjami: true } };
    expect(spreadLabel(r, tale.beats[0])).toBe("Facing Ajami leaf | 1913 Romanised + English");
  });
});

describe("READ-P13 the sheet matches the beat", () => {
  for (const beat of tale.beats) {
    it(`beat ${beat.n}`, () => {
      renderSourceSheet(document, tale, beat);
      const dialog = $("source-dialog");
      expect((dialog.querySelector(".src-spread-label") as HTMLElement).textContent).toBe(spreadLabel(tale, beat));
      expect((dialog.querySelector(".src-beat-page") as HTMLElement).textContent).toBe(beat.sourcePage);
      const boxes = markBox(beat.sourceSpread);
      for (const [id, box] of [["src-ajami-box", boxes.ajami], ["src-text-box", boxes.text]] as const) {
        const s = $(id).style;
        if (box) expect({ top: s.top, left: s.left, width: s.width, height: s.height }).toEqual(box);
        else expect($(id).hidden).toBe(true);
      }
      expect($("src-colonial-line").textContent).toContain(beat.colonial1913);
      expect($("src-modern-line").textContent).toContain(beat.ha);
      expect(($("src-corpus-note").textContent ?? "").length).toBeGreaterThan(0);
    });
  }

  it("READ-R7.5 there is no Ajami toggle anywhere (Option B)", () => {
    renderSourceSheet(document, tale, tale.beats[0]);
    expect(document.getElementById("chk-ajami")).toBeNull();
    expect(document.getElementById("sub-ajami-wrap")).toBeNull();
    expect(document.querySelectorAll('[data-toggle="ajami"]').length).toBe(0);
  });
});

describe("READ-R7.6 every scan is labelled with volume, story and page", () => {
  it("each leaf caption names the volume year, the story number and a page", () => {
    renderSourceSheet(document, tale, tale.beats[2]);
    for (const id of ["src-left-caption", "src-text-caption"]) {
      const t = $(id).textContent ?? "";
      expect(t).toMatch(/19(13|14)/);
      expect(t).toMatch(/No\. 86/);
      expect(t).toMatch(/pp?\. \d+/);
    }
    for (const id of ["src-ajami-img", "src-text-img"]) expect(($(id) as HTMLImageElement).alt).toMatch(/p\. \d+/);
  });
});

describe("READ-P14 and READ-R7.4 scans are listed and linked", () => {
  it("each scan links to its Internet Archive page from source.scans", () => {
    renderSourceSheet(document, tale, tale.beats[0]);
    const links = [...$("source-dialog").querySelectorAll<HTMLAnchorElement>("a.scan-link")];
    expect(links.map((a) => a.href)).toEqual([tale.source.scans.hausa, tale.source.scans.primary]);
    for (const a of links) {
      expect(a.href.startsWith("https://archive.org/")).toBe(true);
      expect(a.rel).toContain("noopener");
    }
  });

  it("every scan src is an allowed local path public/scans/<slug>/<file>.webp that exists and is at most 140 KB", () => {
    for (const beat of tale.beats) {
      renderSourceSheet(document, tale, beat);
      for (const id of ["src-ajami-img", "src-text-img"]) {
        const src = $(id).getAttribute("src") ?? "";
        expect(src).toMatch(/^\/scans\/auta-dodo\/[a-z0-9-]+\.webp$/);
        const file = path.join(root, "public", src);
        expect(fs.existsSync(file)).toBe(true);
        expect(fs.statSync(file).size).toBeLessThanOrEqual(140 * 1024);
      }
    }
  });

  it("every sourceSpread image path in the tale file exists under public/ as written, and every box is within 0-100", () => {
    for (const beat of tale.beats) {
      const sp = beat.sourceSpread;
      for (const k of ["ajamiImg", "textImg"]) {
        expect(sp[k], `beat ${beat.n} ${k}`).toMatch(/^\/scans\/auta-dodo\/[a-z0-9-]+\.webp$/);
        expect(fs.existsSync(path.join(root, "public", sp[k])), `beat ${beat.n} ${k} exists`).toBe(true);
      }
      for (const k of ["ajamiBox", "textBox"]) {
        const b = sp[k];
        for (const v of [b.left, b.top, b.width, b.height]) expect(v >= 0 && v <= 100, `beat ${beat.n} ${k}`).toBe(true);
        expect(b.left + b.width, `beat ${beat.n} ${k} right edge`).toBeLessThanOrEqual(100);
        expect(b.top + b.height, `beat ${beat.n} ${k} bottom edge`).toBeLessThanOrEqual(100);
      }
    }
  });

  it("each beat's scan page is the page its text is on (evidence: auta-dodo-scanboxes.md)", () => {
    const pages = tale.beats.map((b: any) => [b.sourceSpread.ajamiImg, b.sourceSpread.textImg].map((s: string) => /p(\d+)\.webp$/.exec(s)?.[1]));
    expect(pages).toEqual([
      ["151", "408"], ["151", "409"], ["151", "409"], ["151", "409"], ["151", "409"], ["152", "410"],
    ]);
  });

  it("scanPath maps the mock's page-relative jpg to the tale's webp", () => {
    expect(scanPath("./scans/tremearne-p409.jpg", "auta-dodo")).toBe("/scans/auta-dodo/tremearne-p409.webp");
  });

  it("the static markup bundles no other scan", () => {
    const srcs = [...markup.matchAll(/src="([^"]*scans[^"]*)"/g)].map((m) => m[1]);
    for (const s of srcs) expect(s).toMatch(/^\/scans\/auta-dodo\/[a-z0-9-]+\.webp$/);
  });
});

// d41-reader-r1 F1, F2, F3: the credit, the page label and the heading come from the tale itself.
import { brandCredit, sourceTitle, printHeading } from "../../src/stage/source-sheet.js";
const load = (id: string) => JSON.parse(fs.readFileSync(path.join(root, `public/data/tales/${id}.json`), "utf8"));

describe("d41-reader-r1 F1 credit from the tale's own source block", () => {
  it("a Rattray tale names Malam Shaihu and Rattray, never Tremearne", () => {
    for (const id of ["lion-leopard", "water-of-ladi", "baby-witch-town"]) {
      const t = load(id);
      expect(brandCredit(t)).toBe("Hausa oral tradition · Malam Shaihu (author), R. S. Rattray (translator), 1913");
      expect(sourceTitle(t)).toBe("Malam Shaihu · R. S. Rattray · 1913 Edition");
      expect(brandCredit(t) + sourceTitle(t)).not.toMatch(/Tremearne/);
    }
  });
  it("a Tremearne tale keeps the 1913 and 1914 credit", () => {
    const t = load("gizo-greedy-birds");
    expect(brandCredit(t)).toBe("Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914");
    expect(sourceTitle(t)).toBe("A. J. N. Tremearne · 1913 & 1914 Editions");
  });
});

describe("d41-reader-r1 F2 the spread label has no placeholder and shows edition ranges", () => {
  it("every shipped tale and beat gives a label with no '?'", () => {
    for (const id of ["auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town"]) {
      const t = load(id);
      for (const b of t.beats) expect(spreadLabel(t, b)).not.toContain("?");
    }
  });
  it("shows the edition's page ranges, not the beat's single page", () => {
    expect(spreadLabel(load("gizo-greedy-birds"), load("gizo-greedy-birds").beats[0])).toBe("1914 Hausa pp. 88–89 | 1913 English pp. 265–266");
    expect(spreadLabel(load("cheated-death"), load("cheated-death").beats[0])).toBe("1914 Hausa pp. 164–166 | 1913 English pp. 441–446");
    expect(spreadLabel(load("auta-dodo"), load("auta-dodo").beats[0])).toBe("1914 Hausa pp. 151–152 | 1913 English pp. 408–410");
  });
});

describe("d41-reader-r1 F3 a Rattray tale with one printed page does not claim a facing Ajami leaf", () => {
  it("same image on both sides gives an honest label and a 1913 Romanised heading", () => {
    const t = load("lion-leopard");
    const b = t.beats[0];
    expect(scanPath(b.sourceSpread.ajamiImg, "lion-leopard")).toBe(scanPath(b.sourceSpread.textImg, "lion-leopard"));
    expect(spreadLabel(t, b)).not.toMatch(/Facing Ajami/);
    expect(spreadLabel(t, b)).toBe("1913 Romanised Hausa and English · EN pp. 10–12 · HA pp. 10–12");
    expect(printHeading(t)).toBe("1913 Romanised Hausa → Modern Kano Boko (Draft · needsNativeReview)");
    document.body.innerHTML = markup;
    renderSourceSheet(document, t, b);
    expect(document.getElementById("src-print-heading")?.textContent).toBe(printHeading(t));
  });
  it("a Tremearne tale keeps the 1914 heading", () => {
    expect(printHeading(load("auta-dodo"))).toBe("1914 Printed Hausa → Modern Kano Boko (Draft · needsNativeReview)");
  });
});
