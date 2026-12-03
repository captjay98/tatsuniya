// MKT 1.1 (MKT-R1.1 to R1.4; design.md "Data models"). The owner-tunable files and the closed label list.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { marketingConfigSchema, trailerConfigSchema, originIsSet } from "../../src/content/marketing/lib/schema";
import { LABELS, LABEL_KINDS, isLabel } from "../../src/content/marketing/labels";

const ROOT = path.resolve(__dirname, "../..");
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

describe("config/marketing.json", () => {
  const cfg = readJson("config/marketing.json");

  it("parses and carries the design's keys", () => {
    const m = marketingConfigSchema.parse(cfg);
    // D39: owner-accepted exception (24 Nov 2026), 129,725 B measured against the original 70,000 B budget; amended 25 Nov 2026
    // (conductor ruling under the owner's standing budget instruction) to 132,000 for the MKT-R12 head tags (131,210 B measured).
    expect(m.budgets.homeJsGzipBytes).toBe(133000); // 28 Nov 2026: owner raised it from 132,000 for the home night head (eyes, lamp row)
    expect(m.budgets.otherJsGzipBytes).toBe(130000);
    expect(m.heroTale).toBe("auta-dodo");
    expect(m.heroMaxLevel).toBe("night");
    expect(m.contact).toBeNull();
  });

  it("says the origin is set once the owner has set it (3 Dec 2026), and still reports an unset placeholder as unset", () => {
    expect(originIsSet(marketingConfigSchema.parse(cfg))).toBe(true);
    expect(cfg.origin).toBe("https://tatsuniya.jamalibrahim.dev");
    expect(originIsSet({ ...marketingConfigSchema.parse(cfg), origin: "https://<set by the owner>" })).toBe(false);
    expect(originIsSet({ ...marketingConfigSchema.parse(cfg), origin: "https://tatsuniya.example" })).toBe(true);
  });

  it("refuses a missing budget, an unknown key and a hero level above Nightmare's ladder", () => {
    const { homeJsGzipBytes: _drop, ...rest } = cfg.budgets;
    expect(marketingConfigSchema.safeParse({ ...cfg, budgets: rest }).success).toBe(false);
    expect(marketingConfigSchema.safeParse({ ...cfg, extra: 1 }).success).toBe(false);
    expect(marketingConfigSchema.safeParse({ ...cfg, heroMaxLevel: "loud" }).success).toBe(false);
  });

  it("refuses a hero level above Night, and a contact that is not an email (review S-6, N-3)", () => {
    expect(marketingConfigSchema.safeParse({ ...cfg, heroMaxLevel: "full-dark" }).success).toBe(false);
    expect(marketingConfigSchema.safeParse({ ...cfg, heroMaxLevel: "nightmare" }).success).toBe(false);
    expect(marketingConfigSchema.safeParse({ ...cfg, heroMaxLevel: "gentle" }).success).toBe(true);
    expect(marketingConfigSchema.safeParse({ ...cfg, contact: "not an email" }).success).toBe(false);
    expect(marketingConfigSchema.safeParse({ ...cfg, contact: "press@tatsuniya.example" }).success).toBe(true);
  });

  it("refuses an http origin and a non-positive budget", () => {
    expect(marketingConfigSchema.safeParse({ ...cfg, origin: "http://x.example" }).success).toBe(false);
    expect(marketingConfigSchema.safeParse({ ...cfg, budgets: { ...cfg.budgets, lcpMs: 0 } }).success).toBe(false);
  });
});

describe("config/trailer.json", () => {
  const cfg = readJson("config/trailer.json");

  it("carries an end card whose labels are all in the closed list (review S-9)", () => {
    const t = trailerConfigSchema.parse(cfg);
    expect(t.endCard.title).toBe("Tatsuniya");
    expect(t.endCard.line).toBe("Seven tales, with more to come. Free to start.");
    for (const l of t.endCard.labels) expect(LABELS).toContain(l);
    expect(trailerConfigSchema.safeParse({ ...cfg, endCard: { ...cfg.endCard, labels: ["Synthetic narration (Spitch)"] } }).success).toBe(false);
    const { endCard: _e, ...noCard } = cfg;
    expect(trailerConfigSchema.safeParse(noCard).success).toBe(false);
  });

  it("parses: nine contiguous shots that sum to the target", () => {
    const t = trailerConfigSchema.parse(cfg);
    expect(t.shots).toHaveLength(9);
    const end = t.shots.reduce((at, s) => {
      expect(s.at).toBeCloseTo(at, 5);
      return s.at + s.dur;
    }, 0);
    expect(end).toBeCloseTo(t.targetSeconds, 1);
  });

  it("carries D18: narrator-male aliyu, Ga ta nan in shot 3 with earCheck pending, 600 KB clip budget", () => {
    const t = trailerConfigSchema.parse(cfg);
    expect(t.voice).toEqual({ role: "narrator-male", id: "aliyu", lang: "en" });
    expect(t.hausaLines).toEqual([{ id: "ga-ta-nan", shot: "s3", text: "Ga ta nan.", lang: "ha", earCheck: "pending" }]);
    expect(t.clipBudgetPerTaleBytes).toBe(600000);
    expect(t.picture).toBe("plates-and-frames");
  });

  it("refuses a gap, a length outside min and max, and a Hausa line on a missing shot", () => {
    const gap = structuredClone(cfg);
    gap.shots[2].at += 1;
    expect(trailerConfigSchema.safeParse(gap).success).toBe(false);
    expect(trailerConfigSchema.safeParse({ ...cfg, targetSeconds: 60 }).success).toBe(false);
    expect(trailerConfigSchema.safeParse({ ...cfg, hausaLines: [{ ...cfg.hausaLines[0], shot: "s99" }] }).success).toBe(false);
    expect(trailerConfigSchema.safeParse({ ...cfg, hausaLines: [{ ...cfg.hausaLines[0], earCheck: "good" }] }).success).toBe(false);
  });
});

describe("labels.ts (the closed list)", () => {
  it("holds the honest labels the specs name", () => {
    for (const l of ["AI-assisted art", "synthetic voice (Spitch)", "Human narration", "Modern Boko draft", "Complete", "Coming", "Coming · Text Preview"]) {
      expect(LABELS).toContain(l);
      expect(isLabel(l)).toBe(true);
    }
  });

  it("groups labels by kind and every label has one kind", () => {
    expect(Object.keys(LABEL_KINDS).sort()).toEqual(["plate", "scan", "status", "text", "voice"]); // "scan" added by marketing 6.1 (docs/spec-issues.md)
    const all = Object.values(LABEL_KINDS).flat();
    expect([...all].sort()).toEqual([...LABELS].sort());
  });

  it("refuses a label outside the list, case and all", () => {
    expect(isLabel("AI-generated art")).toBe(false);
    expect(isLabel("ai-assisted art")).toBe(false);
    expect(isLabel("Reviewed")).toBe(false);
  });
});
