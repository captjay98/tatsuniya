// LIB 5.1. The settings sheet model (docs/ui/screens.md S7, docs/interfaces.md section 8 `settings`).
import { describe, expect, it } from "vitest";
import { FRIGHT_OPTIONS, SPEEDS, patchFor, settingsView } from "../../src/lib/settings-sheet";

describe("settingsView", () => {
  it("first-ever open starts at Night, English on, sound off (D16)", () => {
    const v = settingsView({});
    expect(v.fright).toBe("night");
    expect(v.reduced).toBe(false);
    expect(v.speed).toBe(1);
    expect(v.showEnglish).toBe(true);
    expect(v.sound).toBe(false);
    expect(v.exam).toBe(false);
    expect(v.loop).toBe(false);
  });

  it("offers the four levels with the D15 labels", () => {
    expect(FRIGHT_OPTIONS.map((o) => [o.id, o.label])).toEqual([
      ["gentle", "Gentle (sauƙi)"],
      ["night", "Night (dare)"],
      ["fulldark", "Full Dark (duhu)"],
      ["nightmare", "Nightmare (tsoro)"],
    ]);
    expect(SPEEDS).toEqual([0.75, 1, 1.15]);
  });

  it("Reduced Motion forces Gentle and disables the higher levels with a reason", () => {
    const v = settingsView({ reducedMotion: true, frightMode: "fulldark" });
    expect(v.reduced).toBe(true);
    expect(v.fright).toBe("gentle");
    expect(v.disabled.night).toMatch(/Reduced Motion/);
    expect(v.disabled.nightmare).toMatch(/Reduced Motion/);
    expect(v.disabled.gentle).toBeUndefined();
  });

  it("an unknown stored level fails closed to Gentle", () => {
    // @ts-expect-error a corrupt value
    expect(settingsView({ frightMode: "zzz" }).fright).toBe("gentle");
  });
});

describe("settingsView context (review SF-1, SF-2)", () => {
  it("SF-1: the phone asking for reduced motion counts as Reduced Motion, even when the store says otherwise", () => {
    for (const stored of [{}, { reducedMotion: false }]) {
      const v = settingsView(stored, { osReducedMotion: true });
      expect(v.reduced).toBe(true);
      expect(v.fright).toBe("gentle");
      expect(v.disabled.fulldark).toMatch(/Reduced Motion/);
      expect(v.disabled.nightmare).toMatch(/Reduced Motion/);
    }
  });
  it("SF-1: with the phone setting off the stored value decides", () => {
    expect(settingsView({ reducedMotion: false }, { osReducedMotion: false }).reduced).toBe(false);
  });
  it("SF-2: a gentle tale disables the three higher levels with a reason that names the tale's level", () => {
    const v = settingsView({}, { taleLevel: "gentle" });
    expect(v.fright).toBe("gentle");
    for (const id of ["night", "fulldark", "nightmare"] as const) expect(v.disabled[id]).toMatch(/Gentle/);
    expect(v.disabled.gentle).toBeUndefined();
  });
  it("SF-2: a Night tale allows Gentle and Night only; a full-dark tale allows up to Full Dark", () => {
    const night = settingsView({}, { taleLevel: "night" });
    expect(night.disabled.night).toBeUndefined();
    expect(night.disabled.fulldark).toBeDefined();
    const dark = settingsView({ frightMode: "nightmare" }, { taleLevel: "full-dark" });
    expect(dark.fright).toBe("fulldark");
    expect(dark.disabled.fulldark).toBeUndefined();
    expect(dark.disabled.nightmare).toBeDefined();
  });
});

describe("patchFor", () => {
  it("reduce motion also writes Gentle; full motion only clears the switch", () => {
    expect(patchFor({ motion: "reduce" })).toEqual({ reducedMotion: true, frightMode: "gentle" });
    expect(patchFor({ motion: "full" })).toEqual({ reducedMotion: false });
  });
  it("one control writes one field", () => {
    expect(patchFor({ fright: "night" })).toEqual({ frightMode: "night", firstRunDone: true });
    expect(patchFor({ speed: 0.75 })).toEqual({ speed: 0.75 });
    expect(patchFor({ loop: true })).toEqual({ loop: true });
    expect(patchFor({ showEnglish: false })).toEqual({ showEnglish: false });
    expect(patchFor({ exam: true })).toEqual({ exam: true });
    expect(patchFor({ sound: true })).toEqual({ sound: true });
  });
  it("refuses a speed that is not offered", () => {
    expect(patchFor({ speed: 3 })).toEqual({});
  });
});
