// IFACE 2.1 (IFACE-R2.1, IFACE-R2.4; IFACE-P5). The `iface:tale-v2` block in docs/interfaces.md equals the schema validator:
// the block's keys are the keys of a compiled tale, its enums are the validator's enums, the mock tale validates in mock mode,
// and a one-key mutation (a required key removed, an unknown key added) is rejected.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import { parseTypes, flatten, instancePaths } from "../../scripts/lib/interfaces-types.mjs";
import { validateTale } from "../../src/lib/tale-schema.js";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(read(p));

const block = parse(read("docs/interfaces.md")).blocks.get("tale-v2") ?? "";
const types = parseTypes(block);
const flat = flatten(types, "Tale");
const tale = json("public/data/tales/auta-dodo.json");
const clone = () => structuredClone(tale);
const STAR = new Set(["scenes"]);

/** The path of a key in an instance, with `[]` taken as index 0 and `*` as the first record key. */
function resolve(obj: any, p: string): { parent: any; key: string } | null {
  const segs = p.split(".").flatMap((s) => (s.endsWith("[]") ? [s.slice(0, -2), "[]"] : [s]));
  let cur = obj;
  for (let i = 0; i < segs.length - 1; i++) {
    const s = segs[i] as string;
    if (cur === null || cur === undefined) return null;
    cur = s === "[]" ? cur[0] : s === "*" ? cur[Object.keys(cur)[0] as string] : cur[s];
  }
  const key = segs[segs.length - 1] as string;
  if (cur === null || typeof cur !== "object" || Array.isArray(cur)) return null;
  return { parent: cur, key };
}

describe("iface:tale-v2 pin", () => {
  it("the block reads: 20+ keys, the top-level keys of Tale", () => {
    expect(flat.required.size + flat.optional.size).toBeGreaterThan(80);
    for (const k of ["schemaVersion", "id", "slug", "beats", "fright", "scenes", "hikima", "prompts"]) expect(flat.required.has(k)).toBe(true);
  });

  it("the compiled tale validates", () => {
    expect(validateTale(tale)).toEqual({ ok: true, errors: [] });
  });

  it("every required key of the block is in the tale and every key of the tale is in the block (both directions)", () => {
    const actual = instancePaths(tale, STAR);
    // A required key of an optional or empty parent (an atlas, a clip, an event, audio, a hotspot) is checked only where the parent is present.
    const hasSibling = (k: string) => { const prefix = `${k.replace(/\.[^.]+$/, "")}.`; return !k.includes(".") || [...actual].some((a) => a.startsWith(prefix)); };
    const missing = [...flat.required].filter((k) => !actual.has(k) && hasSibling(k));
    const extra = [...actual].filter((k) => !flat.required.has(k) && !flat.optional.has(k));
    expect({ missingFromTale: missing, notInBlock: extra }).toEqual({ missingFromTale: [], notInBlock: [] });
  });

  it("removing any one required key the tale carries is rejected by the validator", () => {
    const failures: string[] = [];
    let tried = 0;
    for (const p of flat.required) {
      const t = clone();
      const r = resolve(t, p);
      if (!r || !(r.key in r.parent)) continue;
      delete r.parent[r.key];
      tried++;
      if (validateTale(t).ok) failures.push(p);
    }
    expect(tried).toBeGreaterThan(60);
    expect(failures).toEqual([]);
  });

  it("adding an unknown key at any object the block describes is rejected", () => {
    const failures: string[] = [];
    const objs = new Set([...flat.required, ...flat.optional].map((k) => k.replace(/\.[^.]+$/, "")).filter((k) => k !== "" && !k.endsWith("[]")));
    objs.add("");
    let tried = 0;
    for (const p of objs) {
      const t = clone();
      let target: any = t;
      if (p !== "") {
        const r = resolve(t, `${p}.zzExtra`);
        if (!r) continue;
        target = r.parent;
      }
      if (!target || typeof target !== "object" || Array.isArray(target)) continue;
      target.zzExtra = 1;
      tried++;
      if (validateTale(t).ok) failures.push(p || "(root)");
    }
    expect(tried).toBeGreaterThan(8);
    expect(failures).toEqual([]);
  });

  it("the enums of the block equal the enums the validator accepts", () => {
    const set = (p: string, v: unknown) => {
      const t = clone();
      const r = resolve(t, p);
      if (!r) throw new Error(`no ${p}`);
      r.parent[r.key] = v;
      if (p === "status") t.review.status = v;
      if (p === "review.status") t.status = v;
      if (v === "reviewed" || v === "complete") { t.review.by = "A. Reviewer"; t.review.date = "2026-11-24"; if (v === "complete") t.review.needsNativeReview = false; }
      return t;
    };
    const checked: string[] = [];
    for (const p of ["night", "fright.level", "source.collection", "status", "review.status"]) {
      const values = flat.enums.get(p);
      expect(values, `block has an enum at ${p}`).toBeTruthy();
      for (const v of values as string[]) {
        const value = p === "night" ? Number(v) : v;
        expect(validateTale(set(p, value)).ok, `${p} = ${v} is accepted`).toBe(true);
      }
      expect(validateTale(set(p, p === "night" ? 4 : "zz-not-a-value")).ok, `${p} outside the enum is rejected`).toBe(false);
      checked.push(p);
    }
    expect(checked).toHaveLength(5);
    const kind = flat.enums.get("fright.events[].kind");
    expect(kind).toEqual(["clip", "creature", "haptic", "lamp", "sound", "text"]);
    const t = clone();
    t.fright.events = [{ beat: 1, kind: "zz", score: 1 }];
    expect(validateTale(t).ok).toBe(false);
    for (const k of kind as string[]) {
      const u = clone();
      u.fright.events = [{ beat: 1, kind: k, score: 1 }];
      expect(validateTale(u).ok, `event kind ${k}`).toBe(true);
    }
  });

  it("the legacy mock instance validates only in mock mode, and carries the key the block rejects", () => {
    const mock = json("mocks/theater/data/tales/86-auta-da-dodo.json");
    expect(validateTale(mock, { mock: true }).ok).toBe(true);
    expect(validateTale(mock).ok).toBe(false);
    expect(flat.required.has("fright.shock") || flat.optional.has("fright.shock")).toBe(false);
    const t = clone();
    t.fright.shock = { beat: 1, once: true };
    expect(validateTale(t).ok).toBe(false);
  });

  it("drift in the block is seen: a renamed key in the block text makes the key comparison differ", () => {
    const drifted = flatten(parseTypes(block.replace("night: 1 | 2 | 3", "nightX: 1 | 2 | 3")), "Tale");
    const actual = instancePaths(tale, STAR);
    expect(drifted.required.has("night")).toBe(false);
    expect([...actual].filter((k) => !drifted.required.has(k) && !drifted.optional.has(k))).toContain("night");
    expect([...drifted.required].filter((k) => !actual.has(k))).toContain("nightX");
  });

  it("narrator.dialect: the block and the validator both pin the literal \"Kano\" (see docs/spec-issues.md, auta-dodo narrator.dialect)", () => {
    expect(flat.enums.get("narrator.dialect")).toEqual(["Kano"]);
    const t = clone();
    t.narrator.dialect = "Sokoto";
    expect(validateTale(t).ok).toBe(false);
    expect(read("docs/spec-issues.md")).toMatch(/narrator\.dialect[^\n]*"Kano" because the schema forces it[^\n]*source/);
  });
});
