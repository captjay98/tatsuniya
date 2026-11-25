// IFACE 2.2 (IFACE-R2.2, IFACE-R2.3, IFACE-R2.4; IFACE-P6). The `iface:tale-index`, `iface:candidates` and
// `iface:clean-transcript` blocks of docs/interfaces.md against the catalogue builder, corpus/candidates.json and the compiler.
// Where a block and the code differ today, the difference is pinned as a named drift with its docs/spec-issues.md entry,
// so it can neither pass silently nor be fixed silently: when the block or the file changes, the pin fails.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import { parseTypes, flatten } from "../../scripts/lib/interfaces-types.mjs";
import { LAUNCH_ORDER, STRETCH_ORDER, FREE_TIER } from "../../scripts/lib/catalogue.mjs";
import { buildIndex } from "../../src/lib/build-catalogue.js";
import { compileTale, parseBoko } from "../../src/lib/compile-tale.js";
import { BADGE_HUMAN, BADGE_PREVIEW, BADGE_SYNTHETIC, BADGE_SYNTHETIC_GEMINI } from "../../src/lib/tale-status.js";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(read(p));
const blocks = parse(read("docs/interfaces.md")).blocks;
const ISSUES = read("docs/spec-issues.md");
const blockKeys = (name: string, root: string) => {
  // ReviewStatus is defined in the tale-v2 block and used by tale-index.
  const f = flatten(parseTypes(`${blocks.get(name) ?? ""}\n${blocks.get("tale-v2") ?? ""}`), root);
  return { req: [...f.required], opt: [...f.optional], enums: f.enums };
};
const top = (keys: string[]) => keys.filter((k) => !k.includes(".") && !k.includes("["));

// The `candidates` block is prose-like (`Candidate { id, title (English), ..., launch: ... }`), so it has its own tiny reader.
function candidateBlock() {
  const text = blocks.get("candidates") ?? "";
  const body = /Candidate \{([\s\S]*?)\}/.exec(text)?.[1] ?? "";
  const keys = body.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").split(",").map((s) => /^\s*([A-Za-z_]+)/.exec(s)?.[1] ?? "").filter(Boolean);
  const launch = [...(/launch: ([^}]*)$/.exec(body.trim())?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1] as string).sort();
  const night = (/night: ([\d |]+)/.exec(body)?.[1] ?? "").split("|").map((s) => s.trim()).filter(Boolean).sort();
  const used = (/Used by the pipeline: ([^\n]+)/.exec(text)?.[1] ?? "").split(",").map((s) => s.replace(/\(.*?\)/g, "").replace(/\.$/, "").trim()).filter(Boolean);
  return { text, keys, launch, night, used };
}

const candidates: any[] = json("corpus/candidates.json");
const tale = json("public/data/tales/auta-dodo.json");

describe("iface:tale-index pin", () => {
  const launch = {
    reviewOrder: [...LAUNCH_ORDER],
    stretchOrder: [...STRETCH_ORDER],
    free: [...FREE_TIER],
    tales: Object.fromEntries([...LAUNCH_ORDER, ...STRETCH_ORDER].map((s) => [s, { frightLevel: s === "auta-dodo" ? tale.fright.level : "night", title: { ha: "Taken" } }])),
  };
  const { index } = buildIndex({ candidates, launch, tales: { "auta-dodo": tale }, packBytes: { "auta-dodo": 123 } });
  const entryKeys = blockKeys("tale-index", "IndexEntry");
  const indexKeys = blockKeys("tale-index", "Index");

  it("the Index keys equal the builder's output keys, in the block's order", () => {
    expect(Object.keys(index)).toEqual(top(indexKeys.req));
    expect(index.schemaVersion).toBe(2);
  });

  it("an IndexEntry has exactly the block's keys, for a built tale and for a stretch stub, in the block's order", () => {
    expect(top(indexKeys.req)).toEqual(["schemaVersion", "tales"]);
    const keys = (e: object) => Object.keys(e);
    const topLevel = top(entryKeys.req);
    expect(topLevel).toHaveLength(17);
    expect(entryKeys.opt).toEqual([]);
    const built = index.tales.find((e: any) => e.id === "auta-dodo");
    const stub = index.tales.find((e: any) => e.id === "gizo-lion");
    expect(built && stub).toBeTruthy();
    expect(keys(built)).toEqual(topLevel);
    expect(keys(stub)).toEqual(topLevel);
    expect(keys(built.title)).toEqual(["ha", "en"]);
    expect(keys(built.source)).toEqual(["collection", "story"]);
  });

  it("entries come in build order: the seven launch tales, then the three stretch tales, with order 1 to 10", () => {
    const ids = index.tales.map((e: any) => e.id);
    expect(ids).toEqual(["auta-dodo", ...STRETCH_ORDER]);
    expect(index.tales.map((e: any) => e.order)).toEqual([1, 8, 9, 10]);
    expect(index.tales.find((e: any) => e.id === "auta-dodo").free).toBe(true);
    expect(index.tales.filter((e: any) => e.launch === "stretch").every((e: any) => e.packBytes === 0 && e.free === false)).toBe(true);
  });

  it("the enums of the block equal the values the builder and the status module produce", () => {
    expect(entryKeys.enums.get("launch")).toEqual(["locked", "stretch"]);
    expect(entryKeys.enums.get("night")).toEqual(["1", "2", "3"]);
    expect(entryKeys.enums.get("frightLevel")).toEqual(["full-dark", "gentle", "night"]);
    expect(entryKeys.enums.get("audioBadge")).toEqual([BADGE_HUMAN, BADGE_PREVIEW, BADGE_SYNTHETIC, BADGE_SYNTHETIC_GEMINI].sort());
    expect(entryKeys.enums.get("status")).toEqual(["complete", "proofread", "retelling-draft", "reviewed"]);
    for (const e of index.tales) {
      expect(["locked", "stretch"]).toContain(e.launch);
      expect([1, 2, 3]).toContain(e.night);
      expect(["gentle", "night", "full-dark"]).toContain(e.frightLevel);
      expect([BADGE_HUMAN, BADGE_PREVIEW, BADGE_SYNTHETIC, BADGE_SYNTHETIC_GEMINI]).toContain(e.audioBadge);
    }
  });

  it("a one-key mutation of the block is seen: the entry no longer has the block's keys", () => {
    const drifted = flatten(parseTypes((blocks.get("tale-index") ?? "").replace("packBytes: integer", "packSize: integer")), "IndexEntry");
    const real = top(blockKeys("tale-index", "IndexEntry").req);
    expect(real).toEqual(Object.keys(index.tales[0])); // control: the undrifted block matches
    expect(top([...drifted.required])).not.toEqual(Object.keys(index.tales[0]));
  });
});

describe("iface:candidates pin", () => {
  const c = candidateBlock();
  const fileKeys = new Set(candidates.flatMap((x) => Object.keys(x)));

  it("every field the block lists is a key of corpus/candidates.json, and every key of the file is in the block", () => {
    expect(c.keys.filter((k) => !fileKeys.has(k)).sort()).toEqual([]);
    expect([...fileKeys].filter((k) => !c.keys.includes(k)).sort()).toEqual([]);
  });

  it("the launch and night enums equal the values in the file", () => {
    const launchValues = new Set(candidates.map((x) => x.launch ?? null));
    expect([...launchValues].filter((v) => v !== null).sort()).toEqual(c.launch);
    expect(launchValues.has(null)).toBe(true); // the block says `| null`
    expect([...new Set(candidates.map((x) => String(x.night)))].sort()).toEqual(c.night);
  });

  it("the 'Used by the pipeline' fields exist, `age` is never used, and the launch counts are D22's", () => {
    const used = c.used;
    expect(used.length).toBeGreaterThanOrEqual(8);
    for (const k of used) expect(fileKeys.has(k), `${k} is in candidates.json`).toBe(true);
    expect(used).not.toContain("age");
    expect(c.text).toMatch(/Never used: age/);
    expect(candidates.filter((x) => x.launch === "locked").map((x) => x.id)).toEqual(expect.arrayContaining([...LAUNCH_ORDER]));
    expect(candidates.filter((x) => x.launch === "locked")).toHaveLength(7);
    expect(candidates.filter((x) => x.launch === "stretch")).toHaveLength(3);
  });
});

describe("iface:clean-transcript pin", () => {
  const ct = blockKeys("clean-transcript", "CleanTranscript");
  const clean = json("corpus/clean/auta-dodo.json");

  it("the block's keys are the keys the compiler reads", () => {
    expect(ct.req.sort()).toEqual([
      "editorialNotes", "paragraphs", "paragraphs[].colonial1913", "paragraphs[].en", "paragraphs[].n", "paragraphs[].page",
      "paragraphs[].proofread", "paragraphs[].proofread.against", "paragraphs[].proofread.by", "paragraphs[].proofread.date", "slug",
    ].sort());
  });

  it("every key of the block is in corpus/clean/auta-dodo.json", () => {
    expect(Object.keys(clean)).toEqual(expect.arrayContaining(["slug", "paragraphs", "editorialNotes"]));
    for (const p of clean.paragraphs) {
      expect(Object.keys(p)).toEqual(expect.arrayContaining(["n", "page", "colonial1913", "en", "proofread"]));
      expect(Object.keys(p.proofread).sort()).toEqual(["against", "by", "date"]);
    }
  });

  it("DRIFT (pinned, TATSU-SI entry in docs/spec-issues.md): the file carries four keys the block does not list", () => {
    const extra = Object.keys(clean).filter((k) => !ct.req.includes(k)).sort();
    expect(extra).toEqual(["changes", "note", "openQuestions", "status"]);
    expect(ISSUES).toMatch(/clean-transcript[^\n]*`status`[^\n]*`note`[^\n]*`changes`[^\n]*`openQuestions`/);
  });

  it("DRIFT (pinned, same entry): proofread.by may be an agent string, and the compiler tells it apart by a leading 'agent'", () => {
    const by = new Set(clean.paragraphs.map((p: any) => p.proofread.by));
    expect([...by].every((b: any) => /^agent-checked \(/.test(b))).toBe(true);
    expect(ISSUES).toMatch(/clean-transcript[^\n]*proofread\.by[^\n]*agent-checked/);
  });

  it("DRIFT (pinned, same entry): the real clean transcript does not compile today: paragraph 2 will not align sentence for sentence", () => {
    const candidate = candidates.find((x) => x.id === "auta-dodo");
    const changes = parseBoko(read("corpus/clean/auta-dodo.boko.md"));
    const run = () => compileTale({ candidate, launchEntry: { frightLevel: tale.fright.level, title: { ha: "Auta da Dodo" } }, transcript: clean, changes, fright: json("config/fright.json") });
    expect(run).toThrow(/paragraph 2: English has 7 sentence\(s\) for 8 Hausa sentence\(s\)/);
    expect(ISSUES).toMatch(/clean-transcript[^\n]*paragraph 2[^\n]*8 Hausa sentence/);
  });

  it("a paragraph with no proofread record, or with one field missing, is refused by the compiler (the block's Errors line)", () => {
    const candidate = candidates.find((x) => x.id === "auta-dodo");
    const changes = parseBoko(read("corpus/clean/auta-dodo.boko.md"));
    const launchEntry = { frightLevel: tale.fright.level, title: { ha: "Auta da Dodo" } };
    const fright = json("config/fright.json");
    const run = (t: any) => compileTale({ candidate, launchEntry, transcript: t, changes, fright });
    // One paragraph, so the proofread check (first in the loop) is what decides; a valid record gets as far as the change list.
    const copy = () => ({ ...structuredClone(clean), paragraphs: structuredClone(clean.paragraphs.slice(0, 1)) });
    expect(() => run(copy())).toThrow(/change list has \d+ entries for 1 beats/);
    const noRecord = copy(); delete noRecord.paragraphs[0].proofread;
    expect(() => run(noRecord)).toThrow(/paragraph 1 has no proofread record/);
    for (const k of ["by", "date", "against"]) {
      const t = copy(); delete t.paragraphs[0].proofread[k];
      expect(() => run(t), `missing ${k}`).toThrow(/paragraph 1 has no proofread record/);
    }
  });
});
