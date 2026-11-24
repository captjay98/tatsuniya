// PACK 1.2. Requirement PACK-R1.4. Property PACK-P3 (and PACK-P4 for the markdown).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { SOURCE_LABEL } from "../../src/lib/shelf-data";
import { buildPacket, packetToMarkdown, packetDownload, type PacketTale } from "../../src/lib/packet";

/** Cells are trimmed single lines: the markdown joins line breaks into one space and trims, by design. */
const cell = fc.string({ unit: fc.oneof(fc.constantFrom("ɓ", "ɗ", "ƙ", "ƴ", "Ɓ", "|", "\\", "a", " ", "`", "*"), fc.string({ minLength: 1, maxLength: 1 }).filter((c) => !/[\r\n\u2028\u2029\u0085\v\f]/.test(c))), maxLength: 24 })
  .map((s) => s.trim());
const note = fc.record({ w: fc.constantFrom("ɓuya", "gida", "ƙa|sa", "do\\do"), pos: cell, gloss: cell, diff1913: cell });
const beat = fc.record({ colonial1913: cell, ha: cell, en: cell, sourcePage: cell, notes: fc.array(note, { maxLength: 3 }) });
const tale: fc.Arbitrary<PacketTale> = fc.record({
  slug: fc.constant("auta-dodo"),
  title: fc.record({ ha: cell, en: cell }),
  source: fc.record({
    collection: fc.constantFrom("rattray-1913" as const, "tremearne-1913-1914" as const),
    work: fc.constant("Hausa Folk-Tales (1914)"),
    collectorTranslator: fc.constant("A. J. N. Tremearne"),
    year: fc.constant(1913),
    pages: fc.constant("EN pp. 408-410 · HA p. 151"),
  }),
  review: fc.record({ status: fc.constant("retelling-draft"), by: fc.constant(null), date: fc.constant(null), needsNativeReview: fc.constant(true) }),
  beats: fc.array(beat, { minLength: 1, maxLength: 6 }),
  prompts: fc.oneof(fc.constant([] as string[]), fc.tuple(cell.filter(Boolean), cell.filter(Boolean), cell.filter(Boolean)).map((t) => [...t])),
}) as fc.Arbitrary<PacketTale>;

/** Split a table line on unescaped pipes and unescape. Independent of the implementation. */
function cells(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < body.length; i++) {
    const c = body[i]!;
    if (c === "\\" && i + 1 < body.length) { cur += body[++i]; continue; }
    if (c === "|") { out.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  out.push(cur.trim());
  return out;
}
/** The data rows of the table that follows the heading `## <name>`. */
function table(md: string, name: string): string[][] {
  const lines = md.split("\n");
  const at = lines.findIndex((l) => l === `## ${name}`);
  expect(at).toBeGreaterThanOrEqual(0);
  const t: string[] = [];
  for (let i = at + 1; i < lines.length; i++) {
    const l = lines[i]!;
    if (l.startsWith("|")) t.push(l);
    else if (t.length) break;
  }
  return t.map(cells);
}

describe("PACK-P3: markdown matches the screen", () => {
  it("the interlinear table has the same head, rows and columns, hooked letters unchanged, pipes escaped", () => {
    fc.assert(fc.property(tale, (t) => {
      const p = buildPacket(t);
      const rows = table(packetToMarkdown(p), "Interlinear table");
      expect(rows[0]).toEqual([...p.columns]);
      expect(rows.slice(2)).toEqual(p.rows.map((r) => [String(r.n), r.printed, r.ha, r.en]));
    }));
  });
  it("the vocabulary table has the same rows", () => {
    fc.assert(fc.property(tale, (t) => {
      const p = buildPacket(t);
      const md = packetToMarkdown(p);
      if (p.vocab.length === 0) { expect(md).not.toContain("## Vocabulary"); return; }
      const rows = table(md, "Vocabulary");
      expect(rows[0]).toEqual([...p.vocabColumns]);
      expect(rows.slice(2)).toEqual(p.vocab.map((v) => [v.w, v.pos, v.gloss, v.diff1913]));
    }));
  });
  it("a raw pipe never appears unescaped inside a cell line", () => {
    const t = fc.sample(tale, 1)[0]!;
    t.beats[0]!.ha = "a|b";
    const line = packetToMarkdown(buildPacket(t)).split("\n").find((l) => l.includes("a\\|b"))!;
    expect(line).toBeTruthy();
    expect(cells(line).length).toBe(4);
  });
  it("line breaks inside a cell become one space so the row stays on one line", () => {
    const t = fc.sample(tale, 1)[0]!;
    t.beats[0]!.en = "one\ntwo";
    expect(packetToMarkdown(buildPacket(t))).toContain("one two");
  });
  it("prompts appear only when the tale has them, with the 'ours' label", () => {
    fc.assert(fc.property(tale, (t) => {
      const md = packetToMarkdown(buildPacket(t));
      if (t.prompts!.length === 0) expect(md).not.toContain("## Discussion prompts");
      else {
        expect(md).toContain("## Discussion prompts");
        for (const q of t.prompts!) expect(md).toContain(q);
        expect(md).toMatch(/prompts are ours/i);
      }
    }));
  });
});

describe("PACK-P4: provenance in the markdown", () => {
  it("carries Modern Boko draft, the collector credit and the notes attribution", () => {
    fc.assert(fc.property(tale, (t) => {
      const md = packetToMarkdown(buildPacket(t));
      expect(md).toContain("Modern Boko draft");
      expect(md).toContain(SOURCE_LABEL[t.source.collection]);
      expect(md).toContain("Pages: EN pp. 408-410 · HA p. 151.");
      if (t.beats.some((b) => b.notes.length > 0)) expect(md).toMatch(/Word notes are ours/);
      else expect(md).not.toContain("## Vocabulary");
    }));
  });
});

describe("the download", () => {
  it("is named tatsuniya-<slug>-packet.md, UTF-8 markdown, with the same text", () => {
    const t = fc.sample(tale, 1)[0]!;
    const p = buildPacket(t);
    const d = packetDownload(p);
    expect(d.name).toBe("tatsuniya-auta-dodo-packet.md");
    expect(d.mime).toBe("text/markdown;charset=utf-8");
    expect(d.text).toBe(packetToMarkdown(p));
  });
});
