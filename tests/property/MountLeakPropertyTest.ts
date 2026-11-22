// @vitest-environment jsdom
// READ 4.1. Property READ-P15: mounting, using, destroying and mounting again leaks nothing.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs, liveListeners, type Counters } from "../unit/stage-harness";

let c: Counters;
beforeEach(() => { c = installBrowserStubs(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

const op = fc.oneof(
  fc.record({ kind: fc.constant("goTo" as const), i: fc.integer({ min: -2, max: 8 }) }),
  fc.record({ kind: fc.constant("play" as const) }),
  fc.record({ kind: fc.constant("pause" as const) }),
  fc.record({ kind: fc.constant("settings" as const), mode: fc.constantFrom("gentle" as const, "night" as const, "fulldark" as const) }),
);

describe("READ-P15 mount is single and clean", () => {
  it("for any sequence of mounts and operations, destroy leaves zero listeners, intervals and frames", async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(fc.array(op, { maxLength: 6 }), { minLength: 1, maxLength: 3 }), async (rounds) => {
        const el = host();
        for (const ops of rounds) {
          const h = mountStage(el, demoTale(), { clock: () => new Date(2026, 10, 22, 22), skipGate: true });
          await h.ready;
          for (const o of ops) {
            if (o.kind === "goTo") h.goTo(o.i);
            else if (o.kind === "play") await h.play();
            else if (o.kind === "pause") h.pause();
            else h.setSettings({ frightMode: o.mode });
          }
          h.destroy();
          expect(liveListeners(c)).toEqual([]);
          expect(c.intervals.size).toBe(0);
          expect(c.frames.size).toBe(0);
          expect(el.childElementCount).toBe(0);
        }
      }),
      { numRuns: 25, seed: 4242 },
    );
  }, 60_000);
});
