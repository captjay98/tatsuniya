// CORP 2.1 (CORP-R7.2 to R7.5): the checks of scripts/verify-tales.mjs as pure functions over a parsed tale.
// A fault is { check, file, beat?, path, message }; check is one of schema, parity, hash, fright, audio, nfc.
import fs from "node:fs";
import path from "node:path";
import { validateTale } from "../../src/lib/tale-schema.js";
import { checkNumbering, checkWordParity, checkNfc } from "../../src/lib/tale-checks.js";
import { haHash } from "../../src/lib/tale-core.js";
import { checkBudget } from "../../src/stage/dread-budget.js";
import { checkScenes } from "./scene-rules.mjs";
import { checkPackBudget, listPackFiles } from "./pack-budget.mjs";
import { scanTree } from "./external-requests.mjs";
import { checkAnimationAssets, checkBabyWitchAssets, checkFlashRates } from "./animation-assets.mjs";
import { checkBriefs } from "./art-briefs.mjs";

/** TATSU-R1.4, R6.6, P4 (task 1.5): the shared no-outbound-request scanner over src, public and mocks. */
export function checkExternalRequests(root) {
  return scanTree(root).faults.map((f) => ({ check: "external", file: f.file, path: f.kind, message: f.message }));
}

const pad2 = (n) => String(n).padStart(2, "0");
const beatOf = (p) => {
  const m = /^beats\.(\d+)(\.|$)/.exec(p);
  return m ? Number(m[1]) + 1 : undefined;
};

/**
 * Runs of dread above `narrow` longer than four beats need a silenceBefore inside the run (CORP-R7.3).
 * @returns {{ start: number, end: number }[]} one-based, inclusive, of the runs that have none
 */
function unsilencedRuns(dread, silenceBefore, narrow) {
  const bad = [];
  let i = 0;
  while (i < dread.length) {
    if (!(dread[i] > narrow)) { i++; continue; }
    let j = i;
    while (j + 1 < dread.length && dread[j + 1] > narrow) j++;
    const start = i + 1, end = j + 1;
    if (end - start + 1 > 4 && !silenceBefore.some((s) => s >= start && s <= end)) bad.push({ start, end });
    i = j + 1;
  }
  return bad;
}

/**
 * @param {any} tale parsed tale JSON
 * @param {{ file: string, mock: boolean, root: string, fright: any, pack: any }} ctx
 * @returns {{ check: string, file: string, beat?: number, path: string, message: string }[]}
 */
export function verifyTale(tale, ctx) {
  const out = [];
  const add = (check, p, message, beat = beatOf(p)) => out.push({ check, file: ctx.file, ...(beat ? { beat } : {}), path: p, message });

  // 1. schema v2 (the mock instance is validated in mock mode)
  const schema = validateTale(tale, { mock: ctx.mock });
  for (const e of schema.errors) add("schema", e.path, e.message);

  const beats = Array.isArray(tale?.beats) ? tale.beats : [];
  const slug = tale?.slug;

  // 2. parity: numbering, tokens, then the hash
  const numbering = checkNumbering(tale);
  for (const f of numbering.filter((f) => f.code === "beat-number")) add("parity", f.path, f.message);
  for (const f of checkWordParity(tale)) add("parity", f.path, f.message);
  if (beats.length && beats.every((b) => typeof b?.ha === "string")) {
    const want = haHash(beats);
    if (tale?.review?.haSha256 !== want) add("hash", "review.haSha256", `stored ${String(tale?.review?.haSha256)} but the beats hash to ${want}`);
  }

  // 3. fright: ranges, the budget, the silence rule
  for (const f of numbering.filter((f) => f.code !== "beat-number")) add("fright", f.path, f.message);
  const f = tale?.fright;
  if (f?.budget !== undefined || !ctx.mock) {
    for (const m of checkBudget(tale, ctx.fright).errors) add("fright", "fright.budget", m);
  }
  if (Array.isArray(f?.dread) && f.dread.every((d) => typeof d === "number")) {
    const narrow = ctx.fright?.narrowDread ?? 0.7;
    for (const r of unsilencedRuns(f.dread, Array.isArray(f.silenceBefore) ? f.silenceBefore : [], narrow)) {
      add("fright", "fright.silenceBefore", `beats ${r.start} to ${r.end} run above dread ${narrow} for more than four beats and fright.silenceBefore has no beat inside the run`);
    }
  }

  // 4. audio: ownership, name, file, size, duration (CORP-R5.2 to R5.4)
  beats.forEach((b, i) => {
    const a = b?.audio;
    if (!a || typeof a !== "object") return;
    const p = `beats.${i}.audio`;
    const n = b.n ?? i + 1;
    const expected = `audio/${slug}/${pad2(n)}${a.kind === "spitch" ? ".spitch" : a.kind === "synthetic" ? ".synthetic" : ""}.opus`;
    if (a.src !== expected) {
      add("audio", `${p}.src`, `name ${JSON.stringify(a.src)} must be ${expected} for kind ${a.kind}${typeof a.src === "string" && !a.src.startsWith(`audio/${slug}/`) ? " (it belongs to another tale)" : ""}`);
    }
    if (typeof a.src === "string") {
      let size = null;
      try { size = fs.statSync(path.join(ctx.root, "public", a.src)).size; } catch { /* missing */ }
      if (size === null) add("audio", `${p}.src`, `file public/${a.src} is missing`);
      else {
        const max = ctx.pack?.audioBeatMaxBytes;
        if (Number.isFinite(max) && size > max) add("audio", `${p}.src`, `file is ${size} bytes, above the configured limit ${max}`);
      }
    }
    const words = Array.isArray(b.words) ? b.words : [];
    const last = words[words.length - 1]?.t1;
    if (Number.isFinite(last) && !(a.durationSec >= last - 0.05 - 1e-9)) {
      add("audio", `${p}.durationSec`, `duration ${a.durationSec} s is shorter than the last word end ${last} s minus 0.05 s`);
    }
  });

  // 5. NFC, hooked letters as single code points, no ellipsis cut in ha
  for (const x of checkNfc(tale)) add("nfc", x.path, x.message);
  beats.forEach((b, i) => {
    if (typeof b?.ha === "string" && b.ha.includes("...")) add("nfc", `beats.${i}.ha`, `ha contains "..." (an ellipsis cut)`);
  });

  // 5b. scene rule (CORP-R8) and pack budget (CORP-R9.2, R7.9). The mock instance predates both (no reason, own art paths).
  if (!ctx.mock) {
    let paragraphCount;
    try {
      const tr = JSON.parse(fs.readFileSync(path.join(ctx.root, "corpus/clean", `${slug}.json`), "utf8"));
      if (Array.isArray(tr?.paragraphs)) paragraphCount = tr.paragraphs.length;
    } catch { /* no clean transcript here: the scene-per-paragraph check is skipped */ }
    const scenes = checkScenes(tale, { paragraphCount });
    for (const x of scenes.faults) add("scene", x.path, x.message);
    if (Array.isArray(ctx.warnings)) for (const x of scenes.warnings) ctx.warnings.push({ file: ctx.file, path: x.path, message: x.message });
    // CORP-R10 animation assets, CORP-R10.5 flash rates and baby-witch stills, CORP-R13 briefs and provenance.
    for (const x of checkAnimationAssets(tale, { root: ctx.root, pack: ctx.pack })) add("animation", x.path, x.message);
    for (const x of [...checkBabyWitchAssets(tale), ...checkFlashRates(tale)]) add("animation", x.path, x.message);
    for (const x of checkBriefs(tale, ctx.root)) add("provenance", x.path, x.message);
    if (ctx.pack) {
      for (const x of checkPackBudget(listPackFiles(tale, ctx.root).files, ctx.pack)) add("pack", x.key, x.message);
    }
  }

  // 6. baby-witch-town staging (FRIGHT-R6.1, R6.2, R6.4): the acts are told, never pictured, at every level.
  if (slug === "baby-witch-town") for (const x of checkBabyWitchStaging(tale, ctx.root)) add("staging", x.path, x.message);
  return out;
}

// The three acts that are told through darkness, sound and narration only (steering fright-and-safety, FRIGHT-R6.1).
const STAGING_DENY = [/\bthroats?\b/i, /\bcut(?:s|ting)?\b/i, /\beyes?\s+in\s+(?:the\s+)?milk\b/i, /\bboil(?:ed|ing|s)?\b/i];

/**
 * Everything that describes or names something drawn: scene label and alt, layer ids and sources, the sprite atlas,
 * clip files, hotspot ids, labels and notes, and word notes. The beats' own words (the telling) are not checked.
 * @returns {{ path: string, message: string }[]}
 */
export function checkBabyWitchStaging(tale, root) {
  const found = [];
  const look = (p, v) => {
    if (typeof v !== "string") return;
    for (const re of STAGING_DENY) {
      const m = re.exec(v);
      if (m) { found.push({ path: p, message: `names "${m[0]}" (${JSON.stringify(v)}); the staging rule keeps the throat-cutting, the eyes in the milk and the boiled daughter out of every plate, clip, sprite, hotspot and note` }); break; }
    }
  };
  for (const [key, s] of Object.entries(tale?.scenes ?? {})) {
    const p = `scenes.${key}`;
    for (const k of ["id", "label", "alt", "src", "brief"]) look(`${p}.${k}`, s?.[k]);
    (s?.layers ?? []).forEach((l, i) => { look(`${p}.layers.${i}.id`, l?.id); look(`${p}.layers.${i}.src`, l?.src); });
    look(`${p}.atlas.src`, s?.atlas?.src);
    (s?.clips ?? []).forEach((c, i) => { look(`${p}.clips.${i}.src`, c?.src); look(`${p}.clips.${i}.poster`, c?.poster); });
    (s?.effects ?? []).forEach((e, i) => look(`${p}.effects.${i}.ref`, e?.ref));
  }
  (tale?.beats ?? []).forEach((b, i) => {
    (b?.hotspots ?? []).forEach((h, j) => {
      const p = `beats.${i}.hotspots.${j}`;
      look(`${p}.id`, h?.id); look(`${p}.label.ha`, h?.label?.ha); look(`${p}.label.en`, h?.label?.en); look(`${p}.note`, h?.note);
    });
    (b?.notes ?? []).forEach((n, j) => { for (const k of ["w", "pos", "gloss", "diff1913"]) look(`beats.${i}.notes.${j}.${k}`, n?.[k]); });
  });
  const brief = `art/briefs/${tale?.slug}.md`;
  let ok = false;
  try { ok = fs.statSync(path.join(root, brief)).size > 0; } catch { /* missing */ }
  if (!ok) found.push({ path: brief, message: `the art brief ${brief} is missing or empty (FRIGHT-R6.4)` });
  return found;
}
