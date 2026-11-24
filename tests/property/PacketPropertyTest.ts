// PACK 1.1. Requirements PACK-R1.1, PACK-R1.2, PACK-R1.3, PACK-R1.5. Properties PACK-P1, PACK-P2, PACK-P4.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { SOURCE_LABEL } from "../../src/lib/shelf-data";
import { readFileSync } from "node:fs";
import { buildPacket, PACKET_COLUMNS, PACKET_VOCAB_COLUMNS, type PacketTale } from "../../src/lib/packet";
import { validateTale } from "../../src/lib/tale-schema.js";

const txt = fc.string({ unit: fc.oneof(fc.constantFrom("ɓ", "ɗ", "ƙ", "ƴ", "Ɓ", "|", "\n", "a", " "), fc.string({ minLength: 1, maxLength: 1 })), maxLength: 30 });
const note = fc.record({ w: fc.constantFrom("ɓuya", "gida", "ƙasa", "dodo", "rafoniya", "ɗaki"), pos: txt, gloss: txt, diff1913: txt });
const beat = fc.record({ colonial1913: txt, ha: txt, en: txt, sourcePage: txt, notes: fc.array(note, { maxLength: 4 }) });
const tale: fc.Arbitrary<PacketTale> = fc.record({
  slug: fc.constant("t"),
  title: fc.record({ ha: txt, en: txt }),
  source: fc.record({
    collection: fc.constantFrom("rattray-1913" as const, "tremearne-1913-1914" as const),
    work: fc.constant("Hausa Folk-Tales (1914)"),
    collectorTranslator: fc.constantFrom("A. J. N. Tremearne", "R. S. Rattray"),
    year: fc.constant(1913),
    pages: fc.constant("EN pp. 408-410 · HA p. 151"),
  }),
  review: fc.record({ status: fc.constant("retelling-draft"), by: fc.constant(null), date: fc.constant(null), needsNativeReview: fc.constant(true) }),
  beats: fc.array(beat, { minLength: 1, maxLength: 8 }),
  prompts: fc.oneof(fc.constant([] as string[]), fc.tuple(txt, txt, txt).map((t) => [...t])),
}) as fc.Arbitrary<PacketTale>;

describe("PACK-P1: the packet has every beat", () => {
  it("one row per beat in order, three text columns equal to the beat's fields", () => {
    fc.assert(fc.property(tale, (t) => {
      const p = buildPacket(t);
      expect(p.rows).toHaveLength(t.beats.length);
      p.rows.forEach((r, i) => {
        const b = t.beats[i]!;
        expect(r).toEqual({ n: i + 1, printed: b.colonial1913, ha: b.ha, en: b.en, sourcePage: b.sourcePage });
      });
    }));
  });

  it("vocabulary has each distinct headword once and no other, first note wins", () => {
    fc.assert(fc.property(tale, (t) => {
      const p = buildPacket(t);
      const all = t.beats.flatMap((b) => b.notes);
      const heads = [...new Set(all.map((n) => n.w))];
      expect(p.vocab.map((v) => v.w)).toEqual(heads);
      for (const v of p.vocab) expect(v).toEqual(all.find((n) => n.w === v.w));
    }));
  });

  it("column names: the first column follows the collection", () => {
    expect(PACKET_COLUMNS["tremearne-1913-1914"]).toEqual(["Beat", "1914 Printed Hausa", "Modern Kano Boko (Draft)", "1913 English"]);
    expect(PACKET_COLUMNS["rattray-1913"][1]).toBe("1913 Printed Hausa (Romanised)");
    expect(PACKET_VOCAB_COLUMNS).toEqual(["Hausa", "POS", "English", "1913 -> Modern Boko"]);
    fc.assert(fc.property(tale, (t) => { expect(buildPacket(t).columns).toEqual(PACKET_COLUMNS[t.source.collection]); }));
  });
});

describe("PACK-P2: prompts are never invented", () => {
  it("prompts equal the tale's prompts; empty gives none and no prompts label", () => {
    fc.assert(fc.property(tale, (t) => {
      const p = buildPacket(t);
      expect(p.prompts).toEqual(t.prompts);
      if (t.prompts!.length === 0) expect(p.promptsLabel).toBeNull();
      else expect(p.promptsLabel).toMatch(/ours/i);
    }));
  });
  it("a tale with no prompts field yields none", () => {
    const t = { ...(fc.sample(tale, 1)[0] as PacketTale) } as Partial<PacketTale>;
    delete t.prompts;
    expect(buildPacket(t as PacketTale).prompts).toEqual([]);
  });
});

describe("PACK-P4: provenance travels", () => {
  it("an unreviewed tale carries 'Modern Boko draft' and the collector credit", () => {
    fc.assert(fc.property(tale, (t) => {
      const p = buildPacket(t);
      expect(p.label).toBe("Modern Boko draft");
      expect(p.credits.join("\n")).toContain(SOURCE_LABEL[t.source.collection]);
      expect(p.credits.join("\n")).toContain(t.source.work);
      expect(p.credits.join("\n")).toContain(t.source.pages);
    }));
  });
  it("word notes are attributed as ours", () => {
    fc.assert(fc.property(tale, (t) => { expect(buildPacket(t).notesLabel).toMatch(/ours/i); }));
  });
});

describe("the compiled auta-dodo tale", () => {
  const real = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8"));
  it("builds from the compiled data without changing a word", () => {
    const p = buildPacket(real);
    expect(p.rows).toHaveLength(real.beats.length);
    expect(p.rows.map((r) => r.ha)).toEqual(real.beats.map((b: { ha: string }) => b.ha));
    expect(p.label).toBe("Modern Boko draft");
    expect(p.prompts).toEqual([]);
  });
});

describe("the schema's prompts field", () => {
  const real = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8"));
  const ok = (prompts: unknown) => validateTale({ ...real, prompts }).errors.filter((e) => e.path.startsWith("prompts"));
  it("accepts 0 or 3 prompts", () => {
    expect(ok([])).toEqual([]);
    expect(ok(["a", "b", "c"])).toEqual([]);
  });
  it("rejects 1, 2 or 4 prompts and an empty prompt", () => {
    for (const n of [1, 2, 4]) expect(ok(Array.from({ length: n }, () => "q")).length).toBeGreaterThan(0);
    expect(ok(["a", "b", ""]).length).toBeGreaterThan(0);
  });
});
