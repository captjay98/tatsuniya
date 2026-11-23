// @vitest-environment jsdom
// FRIGHT 2.2 carry-over (review SF-A). Requirements FRIGHT-R3.7; docs/interfaces.md section 4 (`stone` event) and
// section 8 (`tatsuniya.progress.v2` holds `stonesThrown`). The engine keeps no private stones key: it resumes from
// `settings.initial.stonesThrown`, emits `{type: "stone", thrown}` on every change, and a stored 7 (a finished
// read-through) starts a new one at 0. The host writes the progress record (`src/stage/progress-store.js`).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { readTaleProgress, writeTaleProgress, PROGRESS_KEY } from "../../src/stage/progress-store.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const privateKeys = () => Object.keys(localStorage).filter((k) => k.startsWith("tatsuniya_stones_"));

describe("the engine reports stones through the event and keeps no private key", () => {
  it("resumes from settings.initial.stonesThrown and emits stone on Skip", async () => {
    const seen: number[] = [];
    const h = mountStage(host(), demoTale(), { skipGate: true, frightMode: "fulldark", initial: { beatIdx: 3, stonesThrown: 3 } });
    h.on("stone", (e: { thrown: number }) => seen.push(e.thrown));
    await h.ready;
    expect(document.getElementById("stones-count")!.textContent).toBe("3 of 7");
    document.getElementById("btn-skip-stones")!.click();
    expect(seen).toEqual([7]);
    expect(privateKeys()).toEqual([]);
    h.destroy();
  });

  it("ignores a legacy private key", async () => {
    localStorage.setItem("tatsuniya_stones_auta-dodo", "5");
    const h = mountStage(host(), demoTale(), { skipGate: true, frightMode: "fulldark", initial: { beatIdx: 3 } });
    await h.ready;
    expect(document.getElementById("stones-count")!.textContent).toBe("0 of 7");
    h.destroy();
  });

  it("a stored 7 is a finished read-through: the bar starts again at 0", async () => {
    const h = mountStage(host(), demoTale(), { skipGate: true, frightMode: "fulldark", initial: { beatIdx: 3, stonesThrown: 7 } });
    await h.ready;
    expect(document.getElementById("stones-count")!.textContent).toBe("0 of 7");
    h.destroy();
  });
});

describe("progress-store: the section 8 record in the localStorage fallback", () => {
  const NOW = new Date("2026-11-23T13:00:00Z");
  it("writes { lastTaleId, tales: { slug: { beatIdx, frightMode, stonesThrown, completed, updatedAt } } } and reads it back", () => {
    writeTaleProgress(localStorage, "auta-dodo", { stonesThrown: 4, beatIdx: 3, frightMode: "fulldark" }, NOW);
    const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY)!);
    expect(PROGRESS_KEY).toBe("tatsuniya.progress.v2");
    expect(raw).toEqual({ lastTaleId: "auta-dodo", tales: { "auta-dodo": { beatIdx: 3, frightMode: "fulldark", stonesThrown: 4, completed: false, updatedAt: NOW.toISOString() } } });
    expect(readTaleProgress(localStorage, "auta-dodo")?.stonesThrown).toBe(4);
  });

  it("merges a patch into the existing record and keeps other tales", () => {
    writeTaleProgress(localStorage, "lion-leopard", { beatIdx: 1, frightMode: "gentle" }, NOW);
    writeTaleProgress(localStorage, "auta-dodo", { beatIdx: 2, frightMode: "night" }, NOW);
    writeTaleProgress(localStorage, "auta-dodo", { stonesThrown: 2 }, NOW);
    expect(readTaleProgress(localStorage, "auta-dodo")).toMatchObject({ beatIdx: 2, frightMode: "night", stonesThrown: 2 });
    expect(readTaleProgress(localStorage, "lion-leopard")).toMatchObject({ beatIdx: 1 });
  });

  it("drops a record that fails its schema, and survives blocked or corrupt storage", () => {
    localStorage.setItem(PROGRESS_KEY, "{not json");
    expect(readTaleProgress(localStorage, "auta-dodo")).toBeNull();
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ lastTaleId: "auta-dodo", tales: { "auta-dodo": { beatIdx: "x" } } }));
    expect(readTaleProgress(localStorage, "auta-dodo")).toBeNull();
    const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    expect(readTaleProgress(blocked as unknown as Storage, "auta-dodo")).toBeNull();
    expect(() => writeTaleProgress(blocked as unknown as Storage, "auta-dodo", { stonesThrown: 1 }, NOW)).not.toThrow();
  });

  it("rejects a stonesThrown outside 0..7 and an unknown frightMode", () => {
    writeTaleProgress(localStorage, "auta-dodo", { stonesThrown: 12, frightMode: "bogus" as never }, NOW);
    const r = readTaleProgress(localStorage, "auta-dodo");
    expect(r?.stonesThrown).toBeUndefined();
    expect(r?.frightMode).toBe("night");
  });
});
