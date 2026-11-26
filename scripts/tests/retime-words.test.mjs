// Word timings scaled to the real beat audio duration (estimated, not forced-aligned).
import test from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { retimeWords, mergeEnrichment } from "../../src/lib/compile-tale.js";

const mk = (ws) => ws.map((w, j) => ({ w, t0: j * 0.4, t1: j * 0.4 + 0.3 }));

test("retimeWords: monotonic, positive length, inside the duration, proportional to characters", () => {
  fc.assert(
    fc.property(
      fc.array(fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== ""), { minLength: 1, maxLength: 40 }),
      fc.double({ min: 1, max: 30, noNaN: true }),
      (ws, d) => {
        const out = retimeWords(mk(ws), d);
        assert.equal(out.length, ws.length);
        out.forEach((x, i) => {
          assert.ok(x.t1 > x.t0, `word ${i} has zero length`);
          if (i > 0) assert.ok(x.t0 >= out[i - 1].t1 - 1e-9, "overlap");
          assert.equal(x.w, ws[i]);
        });
        assert.ok(out[0].t0 >= 0);
        assert.ok(out[out.length - 1].t1 <= d + 1e-9, "last word past the duration");
      },
    ),
  );
});

test("retimeWords: a word twice as long gets about twice the time", () => {
  const out = retimeWords(mk(["ab", "abcd", "ab"]), 8);
  const len = (x) => x.t1 - x.t0;
  assert.ok(Math.abs(len(out[1]) / len(out[0]) - 2) < 0.01);
});

test("retimeWords: empty list stays empty", () => {
  assert.deepEqual(retimeWords([], 5), []);
});

test("mergeEnrichment: a beat with audio gets its words scaled to audio.durationSec; one without keeps the placeholder", () => {
  const audio = { src: "audio/x/01.synthetic.opus", kind: "synthetic", durationSec: 4 };
  const b = (n, w) => ({ n, ha: "aa bb", colonial1913: "c", en: "e", sourcePage: "p", words: mk(["aa", "bb"]), ...w });
  const fresh = { beats: [b(1), b(2)] };
  const existing = { beats: [b(1, { audio }), b(2, { audio: null })] };
  const out = mergeEnrichment(fresh, existing);
  assert.equal(out.beats[0].words[1].t1, 4);
  assert.equal(out.beats[1].words[1].t0, 0.4);
});
