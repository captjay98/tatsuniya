// CORP 6.2, 6.3 (CORP-R10.2 to R10.5, CORP-P17, CORP-P18): the animation asset checks, pure over a parsed tale.
// A fault is { path, message }. No limit is held here: clipMaxSeconds comes from config/pack.json, the flash limit from
// src/stage/flash.js, and the built-in effect kinds from src/stage/effects.js.
import fs from "node:fs";
import path from "node:path";
import { EFFECT_KINDS } from "../../src/stage/effects.js";
import { MAX_FLASHES_PER_SEC } from "../../src/stage/flash.js";

const AUDIO_CODEC = /A_(?:OPUS|VORBIS|AAC|MPEG|AC3|EAC3|FLAC|PCM|DTS)/;

const stat = (root, rel) => {
  if (typeof rel !== "string" || !rel || rel.includes("..")) return null;
  try { const s = fs.statSync(path.join(root, "public", rel)); return s.isFile() ? s : null; } catch { return null; }
};

/** Whether the first 64 KB of a WebM name an audio codec in its Tracks element. */
function webmHasAudio(root, rel) {
  try {
    const fd = fs.openSync(path.join(root, "public", rel), "r");
    try {
      const buf = Buffer.alloc(65536);
      const n = fs.readSync(fd, buf, 0, buf.length, 0);
      return AUDIO_CODEC.test(buf.subarray(0, n).toString("latin1"));
    } finally { fs.closeSync(fd); }
  } catch { return false; }
}

/**
 * @param {any} tale
 * @param {{ root: string, pack: { clipMaxSeconds: number } }} ctx
 * @returns {{ path: string, message: string }[]}
 */
export function checkAnimationAssets(tale, ctx) {
  const out = [];
  const add = (p, message) => out.push({ path: p, message });
  const scenes = tale?.scenes && typeof tale.scenes === "object" ? tale.scenes : {};
  const beats = Array.isArray(tale?.beats) ? tale.beats : [];

  for (const [key, s] of Object.entries(scenes)) {
    const p = `scenes.${key}`;
    const a = s?.atlas;
    if (a) {
      if (!Number.isInteger(a.frames) || a.frames < 8 || a.frames > 24) add(`${p}.atlas.frames`, `atlas has ${JSON.stringify(a.frames)} frames; it must be a whole number from 8 to 24`);
      if (!Number.isInteger(a.stillFrame) || a.stillFrame < 0 || (Number.isInteger(a.frames) && a.stillFrame >= a.frames)) add(`${p}.atlas.stillFrame`, `atlas stillFrame ${JSON.stringify(a.stillFrame)} must be a frame index inside the atlas (the Reduced Motion still)`);
      if (!stat(ctx.root, a.src)) add(`${p}.atlas.src`, `atlas file public/${a.src} is missing`);
    }
    (Array.isArray(s?.effects) ? s.effects : []).forEach((e, i) => {
      const builtin = EFFECT_KINDS.includes(e?.kind) && e?.ref === e.kind;
      const file = typeof e?.ref === "string" && e.ref.includes("/") && EFFECT_KINDS.includes(e?.kind);
      if (!builtin && !file) add(`${p}.effects.${i}.ref`, `effect ref ${JSON.stringify(e?.ref)} for kind ${JSON.stringify(e?.kind)} names no known module`);
      else if (file && !stat(ctx.root, e.ref)) add(`${p}.effects.${i}.ref`, `effect module public/${e.ref} is missing`);
    });
    (Array.isArray(s?.clips) ? s.clips : []).forEach((c, i) => {
      const q = `${p}.clips.${i}`;
      if (typeof c?.poster !== "string" || !c.poster) add(`${q}.poster`, "clip has no poster image");
      else if (!stat(ctx.root, c.poster)) add(`${q}.poster`, `clip poster public/${c.poster} is missing`);
      if (c?.maskedByLamp !== true) add(`${q}.maskedByLamp`, "clip must set maskedByLamp: true");
      const max = ctx.pack?.clipMaxSeconds;
      if (!(c?.durationSec > 0) || (Number.isFinite(max) && c.durationSec > max)) add(`${q}.durationSec`, `clip is ${JSON.stringify(c?.durationSec)} s; the limit is clipMaxSeconds ${max} in config/pack.json`);
      if (typeof c?.src !== "string" || !/\.webm$/i.test(c.src)) add(`${q}.src`, `clip ${JSON.stringify(c?.src)} must be a .webm container`);
      else if (!stat(ctx.root, c.src)) add(`${q}.src`, `clip file public/${c.src} is missing`);
      else if (webmHasAudio(ctx.root, c.src)) add(`${q}.src`, `clip public/${c.src} carries an audio track; clips are silent`);
      if (c?.audio !== undefined) add(`${q}.audio`, "clip declares an audio track; clips are silent");
      if (c?.hasAudio === true) add(`${q}.hasAudio`, "clip declares an audio track; clips are silent");
      const b = beats.find((x, j) => (x?.n ?? j + 1) === c?.beat);
      if (!b || b.sceneId !== key) add(`${q}.beat`, `clip is attached to beat ${JSON.stringify(c?.beat)}, which is not a beat of scene ${key}`);
    });
  }

  // CORP-R10.4: at most one interactive moment, and a skip label whenever there is one.
  const inter = [];
  beats.forEach((b, i) => { if (b?.interactive) inter.push(i); });
  inter.slice(1).forEach((i) => add(`beats.${i}.interactive`, "a second interactive moment; a tale has at most one"));
  const fi = tale?.fright?.interactive;
  if (inter.length && !fi) add("fright.interactive", "a beat is interactive but fright.interactive is not set");
  if (fi && (typeof tale?.fright?.interactiveSkipLabel?.en !== "string" || !tale.fright.interactiveSkipLabel.en.trim() || typeof tale.fright.interactiveSkipLabel.ha !== "string" || !tale.fright.interactiveSkipLabel.ha.trim())) {
    add("fright.interactiveSkipLabel", "an interactive moment needs a skip label in both languages (Skip to story)");
  }
  return out;
}

/**
 * CORP-R10.5, FRIGHT-R6.1: baby-witch-town carries no sprite atlas and no clip on any scene (the acts are told, never pictured).
 * @param {any} tale
 * @returns {{ path: string, message: string }[]}
 */
export function checkBabyWitchAssets(tale) {
  if (tale?.slug !== "baby-witch-town") return [];
  const out = [];
  for (const [key, s] of Object.entries(tale?.scenes ?? {})) {
    if (s?.atlas) out.push({ path: `scenes.${key}.atlas`, message: "baby-witch-town carries no sprite atlas (FRIGHT-R6.1: told through darkness and sound, never drawn)" });
    if (Array.isArray(s?.clips) && s.clips.length) out.push({ path: `scenes.${key}.clips`, message: "baby-witch-town carries no clip (FRIGHT-R6.1: told through darkness and sound, never drawn)" });
  }
  return out;
}

/**
 * CORP-R10.5: an atlas, clip or effect flagged `flashes: true` needs a recorded flashRatePerSec under the flash limit.
 * @param {any} tale
 * @returns {{ path: string, message: string }[]}
 */
export function checkFlashRates(tale) {
  const out = [];
  const look = (p, o) => {
    if (!o || o.flashes !== true) return;
    const r = o.flashRatePerSec;
    if (typeof r !== "number" || !Number.isFinite(r) || r < 0 || r >= MAX_FLASHES_PER_SEC) {
      out.push({ path: `${p}.flashRatePerSec`, message: `flagged flashes needs a recorded flashRatePerSec under ${MAX_FLASHES_PER_SEC}; found ${JSON.stringify(r)}` });
    }
  };
  for (const [key, s] of Object.entries(tale?.scenes ?? {})) {
    const p = `scenes.${key}`;
    look(`${p}.atlas`, s?.atlas);
    (Array.isArray(s?.effects) ? s.effects : []).forEach((e, i) => look(`${p}.effects.${i}`, e));
    (Array.isArray(s?.clips) ? s.clips : []).forEach((c, i) => look(`${p}.clips.${i}`, c));
  }
  return out;
}
