// FRIGHT 1.6. Properties FRIGHT-P18, P19. Requirements FRIGHT-R9.4, R9.5, R9.6, R8.5 and the review carry-over:
// a missing or unknown tale level fails closed to gentle.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import cfg from "../../config/fright.json";
import { effectiveMode, effectsFor } from "../../src/stage/fright-policy.js";
import { loadFrightConfig, readerIntensity, levelUnavailable } from "../../src/stage/fright-config.js";

const ORDER = ["gentle", "night", "fulldark", "nightmare"];
const capFor = (m: number) => (m >= 0.9 ? "nightmare" : m >= 0.5 ? "fulldark" : m >= 0.2 ? "night" : "gentle");

describe("carry-over: unknown tale level fails closed to gentle", () => {
  it.each([undefined, null, "", "Night", "scary", 3, {}])("effectiveMode(%j) is gentle", (bad) => {
    expect(effectiveMode(bad as never, "nightmare", 1, cfg)).toBe("gentle");
  });
  it("effectsFor on a tale with no fright.level plays no event and no effect", () => {
    const tale = { fright: { dread: [1], events: [{ beat: 1, kind: "sound", score: 3 }], silenceBefore: [1] } };
    const fx = effectsFor({ tale, beatIdx: 0, mode: "nightmare", maxIntensity: 1, cfg });
    expect(fx.mode).toBe("gentle");
    expect(fx.events).toEqual([]);
    expect(fx.silenceMs).toBe(0);
    expect(effectsFor({ tale: {}, beatIdx: 0, mode: "nightmare", cfg }).mode).toBe("gentle");
  });
  it("an unknown reader mode is not raised to night by a valid tale level", () => {
    expect(effectiveMode("nightmare", "bogus" as never, 1, cfg)).toBe("gentle");
  });
  it("a missing reader mode still defaults to night (explicit default)", () => {
    expect(effectiveMode("nightmare", undefined, 1, cfg)).toBe("night");
  });
});

describe("loadFrightConfig (FRIGHT-R9.4, R9.5, R8.5)", () => {
  it("returns the shipped config values", () => {
    const c = loadFrightConfig(cfg);
    expect(c.maxIntensity).toBe(1);
    expect(c.firstRunLevel).toBe("night");
    expect(c.topLevelEnabled).toBe(true);
    expect((c as { ceilings?: unknown }).ceilings).toEqual(cfg.ceilings);
  });
  it("clamps maxIntensity to [0, 1] and fails closed on a bad value", () => {
    expect(loadFrightConfig({ ...cfg, maxIntensity: 7 }).maxIntensity).toBe(1);
    expect(loadFrightConfig({ ...cfg, maxIntensity: -1 }).maxIntensity).toBe(0);
    expect(loadFrightConfig({ ...cfg, maxIntensity: "high" }).maxIntensity).toBe(0);
    expect(loadFrightConfig({ ...cfg, maxIntensity: undefined }).maxIntensity).toBe(0);
  });
  it("an unknown firstRunLevel fails closed to gentle; a missing one is night (D16)", () => {
    expect(loadFrightConfig({ ...cfg, firstRunLevel: "terror" }).firstRunLevel).toBe("gentle");
    expect(loadFrightConfig({ ...cfg, firstRunLevel: undefined }).firstRunLevel).toBe("night");
    expect(loadFrightConfig({ ...cfg, firstRunLevel: "full-dark" }).firstRunLevel).toBe("fulldark");
  });
  it("topLevelEnabled is true only when exactly true (a missing or odd value turns the top level off)", () => {
    expect(loadFrightConfig({ ...cfg, topLevelEnabled: false }).topLevelEnabled).toBe(false);
    expect(loadFrightConfig({ ...cfg, topLevelEnabled: "yes" }).topLevelEnabled).toBe(false);
  });
  it("a missing config yields the most closed ceilings, not open ones", () => {
    const c = loadFrightConfig(undefined);
    expect(c.maxIntensity).toBe(0);
    expect(effectiveMode("nightmare", "nightmare", 1, c)).toBe("gentle");
  });
  it("does not mutate its input", () => {
    const copy = JSON.parse(JSON.stringify(cfg));
    loadFrightConfig(cfg);
    expect(cfg).toEqual(copy);
  });
});

describe("readerIntensity: the reader can only lower (FRIGHT-R9.4, P19)", () => {
  it("is min(config, reader) for any reader value", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), fc.oneof(fc.double({ min: -5, max: 5, noNaN: true }), fc.constant(undefined), fc.constant(NaN)), (conf, reader) => {
        const c = loadFrightConfig({ ...cfg, maxIntensity: conf });
        const got = readerIntensity(c, reader as number | undefined);
        expect(got).toBeLessThanOrEqual(conf);
        expect(got).toBeGreaterThanOrEqual(0);
        if (Number.isFinite(reader as number)) expect(got).toBe(Math.min(conf, Math.max(0, reader as number)));
        else expect(got).toBe(conf);
      }),
    );
  });
  it("the effective mode never exceeds the level the config allows, whatever the reader asks", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), fc.double({ min: -2, max: 9, noNaN: true }), (conf, asked) => {
        const c = loadFrightConfig({ ...cfg, maxIntensity: conf });
        const mode = effectiveMode("nightmare", "nightmare", readerIntensity(c, asked), c);
        expect(ORDER.indexOf(mode)).toBeLessThanOrEqual(ORDER.indexOf(capFor(conf)));
      }),
    );
  });
});

describe("levelUnavailable (FRIGHT-R9.6): why a level cannot be chosen", () => {
  const c = loadFrightConfig(cfg);
  it("is null for an available level", () => {
    expect(levelUnavailable("gentle", "nightmare", c)).toBeNull();
    expect(levelUnavailable("nightmare", "nightmare", c)).toBeNull();
  });
  it("names the tale when it does not declare the level", () => {
    expect(levelUnavailable("nightmare", "fulldark", c)).toMatch(/tale/i);
  });
  it("names the intensity limit when maxIntensity is below the threshold", () => {
    expect(levelUnavailable("nightmare", "nightmare", loadFrightConfig({ ...cfg, maxIntensity: 0.6 }))).toMatch(/intensity/i);
  });
  it("names the switch when topLevelEnabled is false", () => {
    expect(levelUnavailable("nightmare", "nightmare", loadFrightConfig({ ...cfg, topLevelEnabled: false }))).toMatch(/turned off/i);
  });
  it("Gentle is always available, even at maxIntensity 0", () => {
    expect(levelUnavailable("gentle", "gentle", loadFrightConfig({ ...cfg, maxIntensity: 0 }))).toBeNull();
  });
});
