// CORP 6.2 (CORP-R10.2 to R10.4; property CORP-P17): the animation asset checks, one mutation per rule.
// Run: node --test scripts/tests/animation-assets.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkAnimationAssets } from "../lib/animation-assets.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PACK = { clipMaxSeconds: 6 };
const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

// A minimal WebM-like header: the Tracks element carries the codec id strings, which is what the audio check looks for.
const webm = (codec) => Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.from(`webm....V_VP9....${codec}`)]);

/** A temp root with public/ files, a tale with an atlas, a clip, an effect and one interactive beat. */
function setup(patch = () => {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "anim-"));
  cleanup.push(root);
  const put = (rel, body = "x") => { fs.mkdirSync(path.dirname(path.join(root, "public", rel)), { recursive: true }); fs.writeFileSync(path.join(root, "public", rel), body); };
  put("art/t/s1.avif"); put("art/t/atlas.webp"); put("art/t/clip.poster.webp"); put("art/t/clip.webm", webm(""));
  const tale = {
    slug: "t",
    fright: { interactive: "seven-stones", interactiveSkipLabel: { ha: "x", en: "Skip to story" } },
    scenes: {
      s1: {
        id: "s1", src: "art/t/s1.avif", layers: [],
        atlas: { src: "art/t/atlas.webp", frames: 12, cols: 4, frameW: 100, frameH: 100, fps: 8, stillFrame: 3, revealInLampOnly: true },
        effects: [{ kind: "fog", ref: "fog" }],
        clips: [{ src: "art/t/clip.webm", poster: "art/t/clip.poster.webp", bytes: 10, durationSec: 4, loop: true, maskedByLamp: true, beat: 2 }],
      },
      s2: { id: "s2", src: "art/t/s1.avif", layers: [] },
    },
    beats: [{ n: 1, sceneId: "s1" }, { n: 2, sceneId: "s1", interactive: "seven-stones" }, { n: 3, sceneId: "s2" }],
  };
  patch(tale, put);
  return { root, tale };
}
const run = (patch) => { const { root, tale } = setup(patch); return checkAnimationAssets(tale, { root, pack: PACK }); };
const paths = (f) => f.map((x) => x.path);

test("a valid scene with atlas, effect, clip and one interactive moment passes", () => {
  assert.deepEqual(run(), []);
});

test("a tale with no animation assets passes", () => {
  assert.deepEqual(run((t) => { delete t.scenes.s1.atlas; delete t.scenes.s1.clips; delete t.scenes.s1.effects; }), []);
});

for (const frames of [7, 25, 0, 8.5]) {
  test(`an atlas of ${frames} frames is a fault`, () => {
    assert.ok(paths(run((t) => { t.scenes.s1.atlas.frames = frames; })).includes("scenes.s1.atlas.frames"));
  });
}
for (const frames of [8, 24]) {
  test(`an atlas of ${frames} frames passes`, () => {
    assert.deepEqual(run((t) => { t.scenes.s1.atlas.frames = frames; }), []);
  });
}

test("an atlas without stillFrame, or with a stillFrame outside its frames, is a fault", () => {
  assert.ok(paths(run((t) => { delete t.scenes.s1.atlas.stillFrame; })).includes("scenes.s1.atlas.stillFrame"));
  assert.ok(paths(run((t) => { t.scenes.s1.atlas.stillFrame = 12; })).includes("scenes.s1.atlas.stillFrame"));
  assert.ok(paths(run((t) => { t.scenes.s1.atlas.stillFrame = -1; })).includes("scenes.s1.atlas.stillFrame"));
});

test("a missing atlas file, clip file or poster file is a fault that names the path", () => {
  const a = run((t) => { t.scenes.s1.atlas.src = "art/t/none.webp"; });
  assert.ok(a.some((f) => f.path === "scenes.s1.atlas.src" && /missing/.test(f.message)));
  const c = run((t) => { t.scenes.s1.clips[0].src = "art/t/none.webm"; });
  assert.ok(c.some((f) => f.path === "scenes.s1.clips.0.src" && /missing/.test(f.message)));
  const p = run((t) => { t.scenes.s1.clips[0].poster = "art/t/none.webp"; });
  assert.ok(p.some((f) => f.path === "scenes.s1.clips.0.poster" && /missing/.test(f.message)));
});

test("a clip with no poster is a fault", () => {
  assert.ok(paths(run((t) => { delete t.scenes.s1.clips[0].poster; })).includes("scenes.s1.clips.0.poster"));
});

test("a clip without maskedByLamp: true is a fault", () => {
  assert.ok(paths(run((t) => { delete t.scenes.s1.clips[0].maskedByLamp; })).includes("scenes.s1.clips.0.maskedByLamp"));
  assert.ok(paths(run((t) => { t.scenes.s1.clips[0].maskedByLamp = false; })).includes("scenes.s1.clips.0.maskedByLamp"));
});

test("a clip over clipMaxSeconds (from config) is a fault; at the limit it passes", () => {
  assert.ok(paths(run((t) => { t.scenes.s1.clips[0].durationSec = 6.5; })).includes("scenes.s1.clips.0.durationSec"));
  assert.deepEqual(run((t) => { t.scenes.s1.clips[0].durationSec = 6; }), []);
  const { root, tale } = setup();
  assert.deepEqual(checkAnimationAssets(tale, { root, pack: { clipMaxSeconds: 3 } }).map((f) => f.path), ["scenes.s1.clips.0.durationSec"]);
});

test("a clip that is not a webm container is a fault", () => {
  assert.ok(paths(run((t, put) => { put("art/t/clip.mp4", webm("")); t.scenes.s1.clips[0].src = "art/t/clip.mp4"; })).includes("scenes.s1.clips.0.src"));
});

test("a clip with an audio track is a fault (declared, or found in the file)", () => {
  assert.ok(paths(run((t) => { t.scenes.s1.clips[0].audio = { codec: "opus" }; })).includes("scenes.s1.clips.0.audio"));
  assert.ok(paths(run((t) => { t.scenes.s1.clips[0].hasAudio = true; })).includes("scenes.s1.clips.0.hasAudio"));
  for (const codec of ["A_OPUS", "A_VORBIS"]) {
    const f = run((t, put) => { put("art/t/clip.webm", webm(codec)); });
    assert.ok(f.some((x) => x.path === "scenes.s1.clips.0.src" && /audio track/.test(x.message)), codec);
  }
});

test("a clip attached to a beat outside its scene is a fault", () => {
  assert.ok(paths(run((t) => { t.scenes.s1.clips[0].beat = 3; })).includes("scenes.s1.clips.0.beat"));
  assert.ok(paths(run((t) => { t.scenes.s1.clips[0].beat = 9; })).includes("scenes.s1.clips.0.beat"));
});

test("an effect whose ref names no known module is a fault", () => {
  assert.ok(paths(run((t) => { t.scenes.s1.effects[0].ref = "lightning"; })).includes("scenes.s1.effects.0.ref"));
  assert.ok(paths(run((t) => { t.scenes.s1.effects[0].kind = "rain"; })).includes("scenes.s1.effects.0.ref"));
  assert.deepEqual(run((t) => { t.scenes.s1.effects.push({ kind: "soot", ref: "soot" }); }), []);
});

test("a second interactive moment is a fault", () => {
  assert.ok(paths(run((t) => { t.beats[2].interactive = "seven-stones"; })).includes("beats.2.interactive"));
});

test("an interactive beat with fright.interactive null is a fault", () => {
  assert.ok(paths(run((t) => { t.fright.interactive = null; })).includes("fright.interactive"));
});

test("an interactive moment without a skip label is a fault", () => {
  assert.ok(paths(run((t) => { delete t.fright.interactiveSkipLabel; })).includes("fright.interactiveSkipLabel"));
  assert.ok(paths(run((t) => { t.fright.interactiveSkipLabel = { ha: "x", en: "" }; })).includes("fright.interactiveSkipLabel"));
});

test("verify-tales runs the check on a compiled tale (a bad atlas shows as [animation])", () => {
  const src = fs.readFileSync(path.join(repo, "scripts/lib/verify-tales.mjs"), "utf8");
  assert.match(src, /checkAnimationAssets/);
  assert.match(src, /"animation"/);
});
