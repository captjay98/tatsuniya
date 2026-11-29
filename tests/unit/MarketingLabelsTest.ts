// MKT 1.3 (MKT-P2, MKT-P3; MKT-R1.5, MKT-R1.6). Every plate, voice and Modern Boko line a marketing component renders
// carries its label from labels.ts, and lang="ha" text is only a catalogue line, the opening ritual or signed text.
// Convention (design.md "labels.ts"): a media wrapper is <figure|div|span|li data-mkt-media="plate|voice|modern-boko" data-mkt-label="...">
// whose visible text contains that label. A bare <img>, <picture>, <audio> or <video> outside a wrapper is refused unless data-mkt-decorative.
import { describe, expect, it } from "vitest";
import { LABELS } from "../../src/content/marketing/labels";
import { checkHtml, requiredLabel, normaliseHausa, RITUAL_LINES } from "../../src/content/marketing/lib/label-guard";

const rules = (html: string, opts = {}) => checkHtml(html, opts).map((f) => f.rule);

const plate = (label = "AI-assisted art", text = label) =>
  `<figure data-mkt-media="plate" data-mkt-label="${label}"><img src="/art/x.webp" alt="a lamp"><figcaption>${text}</figcaption></figure>`;

describe("requiredLabel", () => {
  it("gives the closed-list label for each kind of media", () => {
    expect(requiredLabel({ kind: "plate" })).toBe("AI-assisted art");
    expect(requiredLabel({ kind: "voice", voice: "synthetic", provider: "Spitch" })).toBe("synthetic voice (Spitch)");
    expect(requiredLabel({ kind: "voice", voice: "human" })).toBe("Human narration");
    expect(requiredLabel({ kind: "voice", voice: "none" })).toBe("Text preview");
    expect(requiredLabel({ kind: "modern-boko" })).toBe("Modern Boko draft");
  });

  it("is always a label in the list", () => {
    for (const m of [{ kind: "plate" }, { kind: "voice", voice: "none" }, { kind: "modern-boko" }] as const) expect(LABELS).toContain(requiredLabel(m));
  });

  it("drops the draft label only when the review has a name and a date", () => {
    expect(requiredLabel({ kind: "modern-boko", review: { by: "A. Reviewer", date: "2026-11-30" } })).toBeNull();
    expect(requiredLabel({ kind: "modern-boko", review: { by: "A. Reviewer", date: "" } })).toBe("Modern Boko draft");
    expect(requiredLabel({ kind: "modern-boko", review: { by: "", date: "2026-11-30" } })).toBe("Modern Boko draft");
  });

  it("refuses a synthetic voice with a provider outside the list", () => {
    expect(() => requiredLabel({ kind: "voice", voice: "synthetic", provider: "Acme" })).toThrow();
  });
});

describe("media labels (MKT-P2)", () => {
  it("accepts a labelled plate, voice and Modern Boko line", () => {
    const html = [
      plate(),
      `<div data-mkt-media="voice" data-mkt-label="synthetic voice (Spitch)"><button>Play</button> synthetic voice (Spitch)</div>`,
      `<span data-mkt-media="modern-boko" data-mkt-label="Modern Boko draft"><span lang="ha">Ga ta nan</span> Modern Boko draft</span>`,
    ].join("\n");
    expect(checkHtml(html)).toEqual([]);
  });

  it("refuses a media wrapper with no label attribute", () => {
    expect(rules(`<figure data-mkt-media="plate"><img src="/a.webp" alt=""><figcaption>AI-assisted art</figcaption></figure>`)).toContain("unlabelled-media");
  });

  it("refuses a label from the wrong kind (a voice label on a plate)", () => {
    expect(rules(plate("synthetic voice (Spitch)"))).toContain("wrong-label");
  });

  it("refuses a label outside the list", () => {
    expect(rules(plate("AI-generated art"))).toContain("wrong-label");
  });

  it("refuses a label that is in an attribute but not visible (scan/voice/modern-boko); plates allow page-level footer disclosure", () => {
    expect(checkHtml(plate("AI-assisted art", "A lamp in a dark room"))).toEqual([]);
    expect(rules(`<figure data-mkt-media="scan" data-mkt-label="Public domain scan"><img src="/scans/x.webp" alt="a page"><figcaption>A printed page</figcaption></figure>`)).toContain("label-not-visible");
    expect(rules(`<div data-mkt-media="voice" data-mkt-label="Human narration"><button>Play</button></div>`)).toContain("label-not-visible");
  });

  it("refuses a plate, picture, audio or video outside any wrapper", () => {
    expect(rules(`<main><img src="/art/x.webp" alt="x"></main>`)).toContain("bare-media");
    expect(rules(`<picture><source srcset="/a.avif"></picture>`)).toContain("bare-media");
    expect(rules(`<audio src="/a.opus"></audio>`)).toContain("bare-media");
    expect(rules(`<video src="/a.webm"></video>`)).toContain("bare-media");
  });

  it("lets an explicitly decorative image through (a logo, an icon)", () => {
    expect(checkHtml(`<img src="/logo.svg" alt="" data-mkt-decorative>`)).toEqual([]);
  });

  it("MKT 6.1: a printed page image is a scan, labelled as one, never as AI art; a scan with no visible label fails", () => {
    expect(requiredLabel({ kind: "scan" })).toBe("Public domain scan");
    expect(LABELS).toContain("Public domain scan");
    const scan = (text: string) => `<figure data-mkt-media="scan" data-mkt-label="Public domain scan"><img src="/scans/x.webp" alt="a page"><figcaption>${text}</figcaption></figure>`;
    expect(checkHtml(scan("Public domain scan: page 408"))).toEqual([]);
    expect(rules(scan("A printed page"))).toContain("label-not-visible");
    expect(rules(`<figure data-mkt-media="scan" data-mkt-label="AI-assisted art"><img src="/scans/x.webp" alt="a page"><figcaption>AI-assisted art</figcaption></figure>`)).toContain("wrong-label");
  });

  it("refuses an unknown media kind", () => {
    expect(rules(`<div data-mkt-media="poster" data-mkt-label="AI-assisted art">AI-assisted art</div>`)).toContain("unknown-kind");
  });

  it("lets a Modern Boko line of a signed tale go without the draft label, and nobody else", () => {
    const line = `<p data-mkt-media="modern-boko" data-tale="a-signed-tale" data-mkt-label="">text</p>`;
    expect(rules(line)).toContain("unlabelled-media");
    expect(checkHtml(line, { signedTales: ["a-signed-tale"] })).toEqual([]);
    expect(rules(line, { signedTales: ["another"] })).toContain("unlabelled-media");
  });

  it("handles nested wrappers of the same tag", () => {
    const html = `<div data-mkt-media="plate" data-mkt-label="AI-assisted art"><div><div>x</div></div>AI-assisted art</div>`;
    expect(checkHtml(html)).toEqual([]);
  });
});

describe("review round fixes (B-1, S-2, S-8)", () => {
  it("B-1: a catalogue Hausa line outside a modern-boko wrapper is refused, inside one it passes", () => {
    const opts = { catalogueHausa: ["Wani lokaci."] };
    expect(rules(`<p lang="ha">Wani lokaci.</p>`, opts)).toContain("unlabelled-hausa");
    expect(checkHtml(`<span data-mkt-media="modern-boko" data-mkt-label="Modern Boko draft"><span lang="ha">Wani lokaci.</span> Modern Boko draft</span>`, opts)).toEqual([]);
  });

  it("B-1: a signed line or a signed tale's wrapper may go without the draft label; the ritual always may", () => {
    expect(checkHtml(`<p lang="ha">A signed line</p>`, { signedHausa: ["A signed line"] })).toEqual([]);
    expect(checkHtml(`<p data-mkt-media="modern-boko" data-tale="t" data-mkt-label=""><span lang="ha">Wani lokaci.</span></p>`, { catalogueHausa: ["Wani lokaci."], signedTales: ["t"] })).toEqual([]);
    expect(checkHtml(`<p lang="ha">Ga ta nan.</p>`)).toEqual([]);
  });

  it("S-2: <html lang=ha> is refused", () => {
    expect(rules(`<html lang="ha"><body><p>Plain</p></body></html>`)).toContain("hausa-not-allowed");
  });

  it("S-8: a plate image inside a voice wrapper still needs a plate label", () => {
    const html = `<div data-mkt-media="voice" data-mkt-label="Human narration">Human narration <img src="/a.webp" alt="x"></div>`;
    expect(rules(html)).toContain("bare-media");
  });

  it("S-8: data-mkt-decorative does not excuse audio or video", () => {
    expect(rules(`<audio src="/a.opus" data-mkt-decorative></audio>`)).toContain("bare-media");
    expect(rules(`<video src="/a.webm" data-mkt-decorative></video>`)).toContain("bare-media");
  });

  it("S-8: a label inside a hidden element is not visible", () => {
    expect(rules(`<figure data-mkt-media="scan" data-mkt-label="Public domain scan"><img src="/a.webp" alt=""><span hidden>Public domain scan</span></figure>`)).toContain("label-not-visible");
    expect(rules(`<figure data-mkt-media="scan" data-mkt-label="Public domain scan"><img src="/a.webp" alt=""><span style="display:none">Public domain scan</span></figure>`)).toContain("label-not-visible");
    expect(rules(`<figure data-mkt-media="scan" data-mkt-label="Public domain scan"><img src="/a.webp" alt=""><span aria-hidden="true" class="x">Public domain scan</span></figure>`)).toContain("label-not-visible");
  });
});

describe("Hausa on the site (MKT-P3)", () => {
  it("allows the opening ritual, with or without its full stop", () => {
    expect(RITUAL_LINES).toContain("ga ta nan");
    expect(checkHtml(`<p lang="ha">Ga ta nan.</p>`)).toEqual([]);
    expect(checkHtml(`<span lang="ha">Ga ta nan</span>`)).toEqual([]);
  });

  it("allows a catalogue line and a signed line, nothing else", () => {
    const opts = { catalogueHausa: ["A line from the catalogue."], signedHausa: ["A signed line"] };
    expect(checkHtml(`<span data-mkt-media="modern-boko" data-mkt-label="Modern Boko draft"><blockquote lang="ha">A line  from the\n catalogue.</blockquote> Modern Boko draft</span>`, opts)).toEqual([]);
    expect(checkHtml(`<p lang="ha">A signed line</p>`, opts)).toEqual([]);
    expect(rules(`<p lang="ha">A sentence of our own</p>`, opts)).toContain("hausa-not-allowed");
    expect(rules(`<p lang="ha">A sentence of our own</p>`)).toContain("hausa-not-allowed");
  });

  it("applies to a region subtag and to nested text", () => {
    expect(rules(`<p lang="ha-Latn">Ours <b>alone</b></p>`)).toContain("hausa-not-allowed");
  });

  it("ignores lang on the html element and on non-Hausa text", () => {
    expect(checkHtml(`<html lang="en"><body><p lang="en">Plain English.</p></body></html>`)).toEqual([]);
  });

  it("normalises case, spaces and end punctuation but never the letters", () => {
    expect(normaliseHausa("  Ga  ta nan. ")).toBe("ga ta nan");
    expect(normaliseHausa("“Ga ta nan!”")).toBe("ga ta nan");
  });
});
