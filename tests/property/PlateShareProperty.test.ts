// READ 7.5. Property READ-P33. Requirements READ-R19.1 to READ-R19.5.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { visiblePlateShare, plateShareFor, chromeHeight, phoneLayout } from "../../src/stage/plate-share.js";

const cfg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../config/reader.json"), "utf8"));

describe("config/reader.json", () => {
  it("holds the plate and chrome budget as configuration", () => {
    expect(cfg.plateShare).toEqual({ reading: 0.4, listening: 0.5, immersive: 0.5 });
    expect(cfg.chromeShare).toBe(0.5);
  });
});

describe("visiblePlateShare", () => {
  it("is the uncovered part of the plate over the viewport height", () => {
    const view = { w: 360, h: 800 };
    expect(visiblePlateShare({ view, plate: { top: 0, height: 800 }, covers: [] })).toBe(1);
    expect(visiblePlateShare({ view, plate: { top: 0, height: 800 }, covers: [{ top: 0, height: 100 }, { top: 50, height: 100 }] })).toBeCloseTo((800 - 150) / 800);
    expect(visiblePlateShare({ view, plate: { top: 0, height: 800 }, covers: [{ top: -50, height: 100 }, { top: 700, height: 500 }] })).toBeCloseTo(650 / 800);
  });
  it("picks the configured share by density", () => {
    expect(plateShareFor("reading", cfg)).toBe(0.4);
    expect(plateShareFor("listening", cfg)).toBe(0.5);
    expect(plateShareFor("immersive", cfg)).toBe(0.5);
  });
  it("sums the heights of non-plate elements without double counting", () => {
    expect(chromeHeight([{ top: 0, height: 40 }, { top: 20, height: 40 }, { top: 100, height: 10 }])).toBe(70);
  });
});

describe("READ-P33 phoneLayout keeps the plate share", () => {
  it("for any beat length, density, sheet and width 320 to 480", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 480 }),
        fc.integer({ min: 560, max: 940 }),
        fc.integer({ min: 1, max: 80 }),
        fc.constantFrom("reading", "listening", "immersive"),
        fc.boolean(),
        fc.boolean(),
        (w, h, textLines, density, sheetOpen, englishOpen) => {
          const L = phoneLayout({ view: { w, h }, density, textLines, sheetOpen, englishOpen, cfg });
          const share = visiblePlateShare({ view: { w, h }, plate: { top: 0, height: h }, covers: L.covers });
          expect(share).toBeGreaterThanOrEqual(plateShareFor(density, cfg) - 1e-9);
          expect(chromeHeight(L.covers) / h).toBeLessThanOrEqual(cfg.chromeShare + 1e-9);
          expect(L.englishCollapsedByDefault).toBe(true);
          expect(L.moreControl.h).toBeGreaterThanOrEqual(44);
          expect(L.showEnglishControl.h).toBeGreaterThanOrEqual(44);
        },
      ),
    );
  });
});
