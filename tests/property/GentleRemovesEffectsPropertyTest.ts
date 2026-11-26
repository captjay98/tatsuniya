// TATSU 3.3. Property TATSU-P9. Requirement TATSU-R6.2.
// With Gentle or Family Mode on, for every compiled tale and every beat: no scare event, no vibration, no creep.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { effectsFor } from "../../src/stage/fright-policy.js";
import { familyCap } from "../../src/lib/family-mode.js";
import cfg from "../../config/fright.json";

const dir = path.resolve(__dirname, "../../public/data/tales");
const tales = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".json") && f !== "index.json")
  .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));

const MODES = ["gentle", "night", "fulldark", "nightmare"];

describe("TATSU-P9 Gentle removes every effect", () => {
  it("reads every compiled tale (a missing folder must not pass silently)", () => {
    expect(tales.length).toBeGreaterThanOrEqual(7);
    for (const t of tales) expect(t.beats.length).toBeGreaterThan(0);
  });

  it("Gentle: zero events, vibration, creep, silence, lamp-out and word drop on every beat of every tale", () => {
    for (const t of tales) {
      for (let i = 0; i < t.beats.length; i++) {
        const fx = effectsFor({ tale: t, beatIdx: i, mode: "gentle", cfg });
        expect(fx.events, `${t.id} beat ${i + 1}`).toEqual([]);
        expect(fx.vibrate, `${t.id} beat ${i + 1}`).toBe(false);
        expect(fx.creepRate, `${t.id} beat ${i + 1}`).toBe(0);
        expect(fx.silenceMs).toBe(0);
        expect(fx.lampOut).toBe(0);
        expect(fx.wordDrop).toBe(0);
      }
    }
  });

  it("Family Mode (cap 0) forces the same, whatever mode is requested", () => {
    const cap = familyCap(true, undefined);
    for (const t of tales) {
      for (let i = 0; i < t.beats.length; i++) {
        for (const mode of MODES) {
          const fx = effectsFor({ tale: t, beatIdx: i, mode, maxIntensity: cap, cfg });
          expect(fx.mode).toBe("gentle");
          expect(fx.events).toEqual([]);
          expect(fx.vibrate).toBe(false);
          expect(fx.creepRate).toBe(0);
        }
      }
    }
  });

  it("Reduced Motion forces the same (D16)", () => {
    for (const t of tales) {
      for (let i = 0; i < t.beats.length; i++) {
        const fx = effectsFor({ tale: t, beatIdx: i, mode: "nightmare", reducedMotion: true, cfg });
        expect(fx.mode).toBe("gentle");
        expect(fx.events).toEqual([]);
        expect(fx.vibrate).toBe(false);
        expect(fx.creepRate).toBe(0);
      }
    }
  });

  it("is not vacuous: the same beats do carry effects when Gentle is off", () => {
    let events = 0;
    let creep = 0;
    for (const t of tales) {
      for (let i = 0; i < t.beats.length; i++) {
        const fx = effectsFor({ tale: t, beatIdx: i, mode: "nightmare", cfg });
        events += fx.events.length;
        if (fx.creepRate > 0) creep++;
      }
    }
    expect(events).toBeGreaterThan(0);
    expect(creep).toBeGreaterThan(0);
  });
});
