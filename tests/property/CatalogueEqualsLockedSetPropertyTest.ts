// CORP 3.3. Property CORP-P1 (and P2 for the index), requirements CORP-R1.1 to CORP-R1.6.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { buildIndex } from "../../src/lib/build-catalogue.js";

const ids = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}-${i + 1}`);
const LOCKED = ids("l", 7);
const STRETCH = ids("s", 3);

const cand = (id: string, launch: string | null, i: number): any => ({
  id,
  title: `Title ${id}`,
  source: i % 2 ? `Tremearne, Hausa Superstitions and Customs (1913), story ${10 + i} (Hausa text: Hausa Folk-Tales, 1914, story ${10 + i})` : `Rattray, Hausa Folk-Lore (1913), vol 2, no. ${10 + i}`,
  archive: "https://archive.org/details/x",
  flags: i % 3 ? ["killing"] : [],
  night: (i % 3) + 1,
  minutes: 3 + i,
  launch,
});
const taleOf = (c: any, i: number): any => ({
  id: c.id, slug: c.id, number: 10 + i, roman: "X", night: c.night,
  title: { ha: `Ha ${c.id}`, en: c.title },
  source: { collection: i % 2 ? "tremearne-1913-1914" : "rattray-1913", story: 10 + i },
  status: "retelling-draft",
  review: { status: "retelling-draft", by: null, date: null, needsNativeReview: true },
  contentNotes: [...c.flags],
  fright: { level: "night" },
  beats: [{ n: 1, audio: null }],
});

function world(lockedOrder: string[], extra: { reserve: number; nul: number }) {
  const candidates: any[] = [];
  let i = 0;
  for (const id of [...LOCKED].reverse()) candidates.push(cand(id, "locked", i++)); // file order is not build order
  for (const id of STRETCH) candidates.push(cand(id, "stretch", i++));
  for (let r = 0; r < extra.reserve; r++) candidates.push(cand(`r-${r}`, "reserve", i++));
  for (let r = 0; r < extra.nul; r++) candidates.push(cand(`n-${r}`, null, i++));
  const launch: any = {
    reviewOrder: lockedOrder,
    stretchOrder: [...STRETCH],
    free: lockedOrder.slice(0, 3),
    tales: Object.fromEntries([...LOCKED, ...STRETCH].map((id) => [id, { frightLevel: "night", title: { ha: `Ha ${id}` } }])),
  };
  const tales: any = {};
  candidates.forEach((c, k) => { if (c.launch === "locked") tales[c.id] = taleOf(c, k); });
  return { candidates, launch, tales, packBytes: {} as any };
}

const perm = fc.shuffledSubarray(LOCKED, { minLength: 7, maxLength: 7 });

describe("CORP-P1 the catalogue is the locked set, in order, then the stretch set", () => {
  it("lists the locked ids in build order, then the stretch ids, and nothing else", () => {
    fc.assert(
      fc.property(perm, fc.nat(4), fc.nat(4), (order, reserve, nul) => {
        const w = world(order, { reserve, nul });
        const { index } = buildIndex({ ...w, release: false });
        expect(index.tales.map((t: any) => t.id)).toEqual([...order, ...STRETCH]);
        expect(index.tales.map((t: any) => t.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        expect(index.tales.map((t: any) => t.launch)).toEqual([...Array(7).fill("locked"), ...Array(3).fill("stretch")]);
        expect(index.tales.map((t: any) => t.free)).toEqual(order.map((_, i) => i < 3).concat([false, false, false]));
        for (const t of index.tales) {
          const c = w.candidates.find((x: any) => x.id === t.id);
          expect(t.title.en).toBe(c.title);
          expect(t.night).toBe(c.night);
          expect(t.minutes).toBe(c.minutes);
        }
      }),
      { numRuns: 100 },
    );
  });

  it("fails with the count when the locked set is not seven", () => {
    const w = world([...LOCKED], { reserve: 0, nul: 0 });
    const six = { ...w, candidates: w.candidates.map((c: any) => (c.id === "l-7" ? { ...c, launch: null } : c)) };
    expect(() => buildIndex({ ...six, release: false })).toThrow(/locked.*6|6.*locked/i);
    const eight = { ...w, candidates: [...w.candidates, cand("extra", "locked", 99)] };
    expect(() => buildIndex({ ...eight, release: false })).toThrow(/locked.*8|8.*locked/i);
  });

  it("fails with the count when the stretch set is not three", () => {
    const w = world([...LOCKED], { reserve: 0, nul: 0 });
    const two = { ...w, candidates: w.candidates.map((c: any) => (c.id === "s-3" ? { ...c, launch: "reserve" } : c)) };
    expect(() => buildIndex({ ...two, release: false })).toThrow(/stretch.*2|2.*stretch/i);
  });

  it("fails when launch.json names a tale that is not catalogued, or disagrees with candidates.json", () => {
    const w = world([...LOCKED], { reserve: 1, nul: 0 });
    expect(() => buildIndex({ ...w, launch: { ...w.launch, tales: { ...w.launch.tales, "r-0": { frightLevel: "night", title: { ha: "x" } } } }, release: false })).toThrow(/r-0/);
    expect(() => buildIndex({ ...w, launch: { ...w.launch, reviewOrder: [...LOCKED.slice(1), "s-1"] }, release: false })).toThrow(/reviewOrder/);
    expect(() => buildIndex({ ...w, launch: { ...w.launch, free: ["s-1"] }, release: false })).toThrow(/free/);
  });

  it("accepts no override: a tale whose title or night differs from candidates.json fails", () => {
    const w = world([...LOCKED], { reserve: 0, nul: 0 });
    const bad = { ...w.tales, "l-1": { ...w.tales["l-1"], title: { ha: "x", en: "A different title" } } };
    expect(() => buildIndex({ ...w, tales: bad, release: false })).toThrow(/l-1.*title/);
    const bad2 = { ...w.tales, "l-2": { ...w.tales["l-2"], night: 3 === w.tales["l-2"].night ? 1 : 3 } };
    expect(() => buildIndex({ ...w, tales: bad2, release: false })).toThrow(/l-2.*night/);
  });
});

describe("a locked tale without a compiled file (CORP-R1.7)", () => {
  it("fails a release build and is reported (not stubbed) in a working build", () => {
    const w = world([...LOCKED], { reserve: 0, nul: 0 });
    delete w.tales["l-4"];
    expect(() => buildIndex({ ...w, release: true })).toThrow(/l-4/);
    const r = buildIndex({ ...w, release: false });
    expect(r.missing).toEqual(["l-4"]);
    expect(r.index.tales.map((t: any) => t.id)).not.toContain("l-4");
  });

  it("an unbuilt stretch tale is a Coming entry with packBytes 0, a text-preview badge and no tale body", () => {
    const w = world([...LOCKED], { reserve: 0, nul: 0 });
    const { index } = buildIndex({ ...w, release: true });
    const s = index.tales.find((t: any) => t.id === "s-1");
    expect(s.packBytes).toBe(0);
    expect(s.audioBadge).toBe("Text preview");
    expect(s.provenanceLabel).toBe("Coming");
    expect(s.status).toBe("retelling-draft");
  });
});

describe("CORP-P2 the index is deterministic", () => {
  it("is byte-identical for the same input and has no timestamp", () => {
    const w = world([...LOCKED], { reserve: 1, nul: 1 });
    const a = JSON.stringify(buildIndex({ ...w, release: true }).index, null, 2);
    const b = JSON.stringify(buildIndex({ ...w, release: true }).index, null, 2);
    expect(a).toBe(b);
    expect(a).not.toMatch(/20\d\d-\d\d-\d\dT/);
    expect(Object.keys(JSON.parse(a))).toEqual(["schemaVersion", "tales"]);
    expect(Object.keys(JSON.parse(a).tales[0])).toEqual([
      "id", "slug", "number", "roman", "night", "title", "source", "frightLevel", "status", "audioBadge", "provenanceLabel",
      "launch", "order", "free", "minutes", "contentNotes", "packBytes",
    ]);
  });

  it("takes packBytes from the input and the badge and label from the tale", () => {
    const w = world([...LOCKED], { reserve: 0, nul: 0 });
    w.packBytes["l-1"] = 1234;
    const { index } = buildIndex({ ...w, release: true });
    const e = index.tales[0];
    expect(e.packBytes).toBe(1234);
    expect(e.audioBadge).toBe("Text preview");
    expect(e.provenanceLabel).toBe("Modern Boko draft");
  });
});
