// Owner-ruled edits to the modern-Boko `ha` re-spelling (3 Dec 2026, relayed by the owner from Jamal Ibrahim Umar).
// Applied by agent, not signed: no review record is touched here. Source-fidelity ruling: `wuciyar Dodo` (tail) stays.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const dir = process.env.TALES_DIR ?? path.resolve(__dirname, "../../public/data/tales");
const slugs = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, ""));
const load = (slug: string) => JSON.parse(fs.readFileSync(path.join(dir, `${slug}.json`), "utf8")) as { beats: { ha: string; colonial1913: string; en: string }[]; review?: Record<string, unknown> };
const ha = (slug: string, n: number): string => load(slug).beats[n - 1]!.ha;
const words = (s: string) => s.split(/[^\p{L}\p{M}ƙɓɗƴ’']+/u).filter(Boolean);
const OLD = ["safi", "zamna", "zamma", "rua", "tuo", "dutsi"];

describe("owner-ruled ha edits: whole-word old forms are gone from every tale", () => {
  it("covers the seven launch tales", () => expect(slugs.length).toBe(7));
  for (const slug of slugs) {
    it(`${slug}: no whole-word ${OLD.join("/")} in any ha`, () => {
      const hits: string[] = [];
      load(slug).beats.forEach((b, i) => {
        for (const w of words(b.ha)) if (OLD.includes(w.toLowerCase())) hits.push(`beat ${i + 1}: ${w}`);
      });
      expect(hits).toEqual([]);
    });
  }
});

describe("auta-dodo named beats", () => {
  it("beat 1 keeps rafoniya", () => expect(ha("auta-dodo", 1)).toContain("rafoniya"));
  it("beat 3", () => {
    expect(ha("auta-dodo", 3)).toContain("kana hauka ne?");
    expect(ha("auta-dodo", 3)).toContain("ɗaki");
    expect(ha("auta-dodo", 3)).toContain("ka ɓuya"); // the second `ka` is not changed
  });
  it("beats 4, 6, 7, 8: duwatsu when plural, dutse when singular", () => {
    expect(ha("auta-dodo", 4)).toContain("duwatsu guda bakwai");
    expect(ha("auta-dodo", 6)).toContain("dutse ɗaya");
    expect(ha("auta-dodo", 7)).toContain("wani dutse kuma");
    expect(ha("auta-dodo", 8)).toContain("duwatsu bakwai");
  });
  it("beat 6", () => {
    expect(ha("auta-dodo", 6)).toContain("kama yaro");
    expect(ha("auta-dodo", 6)).not.toContain("kaman");
    expect(ha("auta-dodo", 6)).toContain("koma waje");
    expect(ha("auta-dodo", 6)).not.toContain("koma a waje");
  });
  it("beat 8", () => {
    expect(ha("auta-dodo", 8)).toContain("ya zauna");
    expect(ha("auta-dodo", 8)).not.toContain("zamma");
  });
  it("beat 10", () => {
    const b = ha("auta-dodo", 10);
    expect(b).toContain("yana da rai");
    expect(b).toContain("ya kashe shi");
    expect(b).toContain("masu yaƙinsa");
    for (const old of ["shina", "kissa", "yaƙinshi"]) expect(b).not.toContain(old);
  });
  it("beat 13", () => {
    const b = ha("auta-dodo", 13);
    expect(b).toContain("maikashe");
    expect(b).toContain("yaro yana amsa");
    for (const old of ["shina", "maikissa"]) expect(b).not.toContain(old);
  });
  it("beat 16", () => {
    expect(ha("auta-dodo", 16)).toContain("'yarsa");
    expect(ha("auta-dodo", 16)).not.toContain("yarshi");
  });
  it("source-fidelity ruling: wuciyar Dodo stays in beats 9 and 15", () => {
    expect(ha("auta-dodo", 9)).toContain("wuciyar Dodo");
    expect(ha("auta-dodo", 15)).toContain("wuciyar Dodo");
  });
});

describe("baby-witch-town named beats", () => {
  it("beat 1", () => {
    const b = ha("baby-witch-town", 1);
    expect(words(b)).toContain("mayya");
    expect(words(b)).toContain("budurwa");
    expect(words(b)).toContain("zauna");
    expect(words(b)).not.toContain("maya");
    expect(words(b)).not.toContain("buduri");
  });
  it("beat 2", () => {
    expect(words(ha("baby-witch-town", 2))).toContain("budurwa");
    expect(words(ha("baby-witch-town", 2))).not.toContain("buduri");
  });
  it("beat 3", () => {
    const w = words(ha("baby-witch-town", 3));
    expect(w).toContain("budurwa");
    expect(w).toContain("budurwansa");
    expect(w.filter((x) => x === "ruwa").length).toBe(3);
    for (const old of ["buduri", "buduransa", "rua"]) expect(w).not.toContain(old);
  });
  it("beat 4", () => {
    const w = words(ha("baby-witch-town", 4));
    expect(w).toContain("budurwa");
    expect(w.filter((x) => x === "tuwo").length).toBe(2);
    for (const old of ["buduri", "tuo"]) expect(w).not.toContain(old);
  });
});

describe("baby-witch-town second owner ruling (3 Dec, five more spellings)", () => {
  it("beat 2: maya -> mayya", () => {
    expect(words(ha("baby-witch-town", 2))).toContain("mayya");
    expect(words(ha("baby-witch-town", 2))).not.toContain("maya");
  });
  it("beat 4: buduransa -> budurwansa", () => {
    expect(words(ha("baby-witch-town", 4))).toContain("budurwansa");
    expect(words(ha("baby-witch-town", 4))).not.toContain("buduransa");
  });
  it("beat 6: budrua -> budurwa", () => {
    const w = words(ha("baby-witch-town", 6));
    expect(w).toContain("budurwa");
    expect(w).not.toContain("budrua");
  });
  it("beat 6: gidan buduri -> gidan budurwa (third ruling, 3 Dec)", () => {
    const b = ha("baby-witch-town", 6);
    expect(b).toContain("gidan budurwa");
    expect(words(b)).not.toContain("buduri");
  });
  it("beat 6 print keeps gidan budūri", () => {
    expect(load("baby-witch-town").beats[5]!.colonial1913).toContain("gidan budūri");
  });
  it("beat 13: zamne -> zaune", () => {
    const w = words(ha("baby-witch-town", 13));
    expect(w).toContain("zaune");
    expect(w).not.toContain("zamne");
  });
  it("beat 32: ruan zafi -> ruwan zafi", () => {
    const b = ha("baby-witch-town", 32);
    expect(b).toContain("ruwan zafi");
    expect(b).not.toContain("ruan");
  });
  it("print text fields keep the print spellings", () => {
    const beats = load("baby-witch-town").beats;
    expect(beats[5]!.colonial1913).toContain("budrua");
    expect(beats[31]!.colonial1913).toContain("ruan");
    expect(beats[12]!.colonial1913).toContain("su-na-zamne");
  });
});

describe("global edits", () => {
  it("safi -> safe (whole word)", () => {
    expect(ha("auta-dodo", 9)).toContain("da safe");
    expect(ha("auta-dodo", 10)).toContain("da safe");
    expect(ha("dodo-magic-door", 7)).toContain("da safe");
  });
  it("baby-witch-town beats 24 and 25", () => {
    expect(ha("baby-witch-town", 24)).toContain("Zauna ki duba gida");
    expect(ha("baby-witch-town", 25)).toContain("sabke ruwa");
  });
});

describe("no review status is changed by these edits", () => {
  for (const slug of slugs) {
    it(`${slug}: still a Modern Boko draft`, () => {
      const r = (load(slug).review ?? {}) as Record<string, unknown>;
      expect(r.needsNativeReview).toBe(true);
      expect(r.by ?? null).toBeNull();
    });
  }
});
