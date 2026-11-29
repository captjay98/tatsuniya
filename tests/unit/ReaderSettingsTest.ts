// LIB 5.1 review B-1. The reader route hands the stage what the settings sheet saved (docs/ui/screens.md S7, D16).
import { describe, expect, it } from "vitest";
import { readerSettings } from "../../src/lib/reader-settings";

describe("readerSettings", () => {
  it("an empty record passes nothing, so the engine's first-run Night rule still decides", () => {
    expect(readerSettings({})).toEqual({});
  });

  it("passes every field the sheet writes, under the names mountStage reads", () => {
    expect(
      readerSettings({ frightMode: "fulldark", reducedMotion: false, speed: 1.15, loop: true, showEnglish: false, exam: true, sound: true, firstRunDone: true }),
    ).toEqual({ frightMode: "fulldark", reducedMotion: false, speed: 1.15, loop: true, showEnglish: false, exam: true, sound: true, firstRunDone: true });
  });

  it("Reduced Motion on the shelf means reducedMotion true and Gentle in the reader", () => {
    const r = readerSettings({ reducedMotion: true, frightMode: "gentle" });
    expect(r.reducedMotion).toBe(true);
    expect(r.frightMode).toBe("gentle");
  });

  it("Reduced Motion forces Gentle even if a darker level is stored", () => {
    expect(readerSettings({ reducedMotion: true, frightMode: "nightmare" }).frightMode).toBe("gentle");
  });

  it("an unknown stored level is dropped, so nothing darker than the engine's rule opens", () => {
    // @ts-expect-error a corrupt value
    expect(readerSettings({ frightMode: "zzz" }).frightMode).toBeUndefined();
  });

  it("drops keys the stage does not read", () => {
    expect(Object.keys(readerSettings({ filter: "Dusk", seenDragHint: true, frightMode: "night" }))).toEqual(["frightMode"]);
  });
});
