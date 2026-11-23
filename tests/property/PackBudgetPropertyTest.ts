// CORP 5.3. Property CORP-P16; requirements CORP-R9.1 to R9.3, R9.5. The verdict follows the configured numbers
// exactly, a bad key is refused naming it, and each failure carries the file, its size and the limit.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { checkPackBudget } from "../../scripts/lib/pack-budget.mjs";
import { validatePackConfig, PACK_KEYS } from "../../scripts/lib/pack-config.mjs";

const pos = fc.integer({ min: 1, max: 5_000_000 });
const cfgArb = fc.record({
  maxBytes: pos, plateTargetBytes: pos, clipMaxBytes: pos, clipsPerTaleMax: fc.integer({ min: 1, max: 6 }),
  clipBytesPerTaleMax: pos, scanMaxBytes: pos, audioBeatMaxBytes: pos,
});
const fileArb = fc.record({ path: fc.stringMatching(/^[a-z]{1,8}\.[a-z]{2,4}$/), bytes: fc.integer({ min: 0, max: 6_000_000 }), kind: fc.constantFrom("json", "plate", "layer", "sprite", "clip", "poster", "scan") });

/** What the rule says, written independently of the implementation. */
function expectedKeys(files: any[], c: any): string[] {
  const out: string[] = [];
  if (files.reduce((n, f) => n + f.bytes, 0) > c.maxBytes) out.push("maxBytes");
  if (files.some((f) => f.kind === "plate" && f.bytes > c.plateTargetBytes)) out.push("plateTargetBytes");
  if (files.some((f) => f.kind === "scan" && f.bytes > c.scanMaxBytes)) out.push("scanMaxBytes");
  const clips = files.filter((f) => f.kind === "clip");
  if (clips.some((f) => f.bytes > c.clipMaxBytes)) out.push("clipMaxBytes");
  if (clips.length > c.clipsPerTaleMax) out.push("clipsPerTaleMax");
  if (clips.reduce((n, f) => n + f.bytes, 0) > c.clipBytesPerTaleMax) out.push("clipBytesPerTaleMax");
  return out;
}

describe("CORP-P16: pack budget is configuration", () => {
  it("the set of failing keys equals the rule for any config and any pack, and every fault has its size and limit", () => {
    fc.assert(
      fc.property(cfgArb, fc.array(fileArb, { maxLength: 12 }), (cfg, files) => {
        const faults = checkPackBudget(files, cfg);
        const keys = [...new Set(faults.map((f: any) => f.key))].sort();
        expect(keys).toEqual([...new Set(expectedKeys(files, cfg))].sort());
        for (const f of faults) {
          expect(f.message).toContain(String(f.bytes));
          expect(f.message).toContain(String(f.limit));
        }
      }),
    );
  });

  it("a single plate fails exactly when it is over the configured target, so a config change flips the verdict", () => {
    fc.assert(
      fc.property(pos, pos, (bytes, target) => {
        const cfg = { maxBytes: 9_000_000, plateTargetBytes: target, clipMaxBytes: 1, clipsPerTaleMax: 1, clipBytesPerTaleMax: 1, scanMaxBytes: 1, audioBeatMaxBytes: 1 };
        const bad = checkPackBudget([{ path: "a.avif", bytes, kind: "plate" }], cfg).length > 0;
        expect(bad).toBe(bytes > target);
      }),
    );
  });

  it("a missing, non-integer or non-positive key is refused naming that key", () => {
    fc.assert(
      fc.property(cfgArb, fc.constantFrom(...PACK_KEYS), fc.constantFrom("missing", 0, -1, 2.5, "7"), (cfg, key, how) => {
        const c: any = { ...cfg, maxBytes: 9_000_000, clipBytesPerTaleMax: 1000 };
        if (how === "missing") delete c[key];
        else c[key] = how;
        const r = validatePackConfig(c);
        expect(r.ok).toBe(false);
        expect(r.errors.map((e: any) => e.key)).toContain(key);
      }),
    );
  });
});
