// CORP 5.1 (CORP-R8.1 to R8.5, CORP-P15): the scene rule. Pure function over a parsed tale.
// No cap on the number of scenes. A count outside the 5 to 9 guideline is a warning, never a fault.
// A fault is { path, message }; a warning has the same shape.
import { MONSTER_TALES } from "../../src/lib/compile-tale.js";

export const REASONS = ["location", "dread-shift", "reveal", "return"];
export const GUIDELINE = { min: 5, max: 9 };
export const ART_SIZE = { w: 1376, h: 768 };
export { MONSTER_TALES };

/**
 * @param {any} tale
 * @param {{ paragraphCount?: number, monster?: boolean }} [opts] paragraphCount is that of the clean transcript when known
 * @returns {{ faults: { path: string, message: string }[], warnings: { path: string, message: string }[] }}
 */
export function checkScenes(tale, opts = {}) {
  const faults = [];
  const warnings = [];
  const scenes = tale?.scenes && typeof tale.scenes === "object" ? tale.scenes : {};
  const beats = Array.isArray(tale?.beats) ? tale.beats : [];
  const monster = opts.monster ?? MONSTER_TALES.has(tale?.slug);

  // R8.4: a beat names an existing scene; every scene is named by a beat.
  const used = new Set();
  beats.forEach((b, i) => {
    if (typeof b?.sceneId === "string" && Object.hasOwn(scenes, b.sceneId)) used.add(b.sceneId);
    else faults.push({ path: `beats.${i}.sceneId`, message: `beat ${b?.n ?? i + 1} names scene ${JSON.stringify(b?.sceneId)}, which does not exist` });
  });
  for (const key of Object.keys(scenes)) {
    if (!used.has(key)) faults.push({ path: `scenes.${key}`, message: `scene ${key} is named by no beat` });
  }

  // R8.3: a scene entered by a change from the previous beat's scene carries one of the four reasons.
  const flagged = new Set();
  for (let i = 1; i < beats.length; i++) {
    const prev = beats[i - 1]?.sceneId;
    const cur = beats[i]?.sceneId;
    if (cur === prev || typeof cur !== "string" || !Object.hasOwn(scenes, cur) || flagged.has(cur)) continue;
    if (!REASONS.includes(scenes[cur]?.reason)) {
      flagged.add(cur);
      faults.push({ path: `scenes.${cur}.reason`, message: `beat ${beats[i]?.n ?? i + 1} changes scene to ${cur}, which has reason ${JSON.stringify(scenes[cur]?.reason)}; it must be one of ${REASONS.join(", ")}` });
    }
  }

  // R8.5: the plate size is fixed.
  for (const [key, s] of Object.entries(scenes)) {
    const a = s?.artSize;
    if (!a || a.w !== ART_SIZE.w || a.h !== ART_SIZE.h) {
      faults.push({ path: `scenes.${key}.artSize`, message: `scene ${key} artSize is ${JSON.stringify(a)}; plates are ${ART_SIZE.w}x${ART_SIZE.h}` });
    }
  }

  // R8.4: a scene per paragraph is the quota the rule replaces.
  const count = Object.keys(scenes).length;
  const pc = opts.paragraphCount;
  if (Number.isInteger(pc) && pc > 2 && count === pc) {
    faults.push({ path: "scenes", message: `${count} scenes for ${pc} paragraphs: one scene per paragraph is a quota; a scene is a location or a shift of dread` });
  }

  // R8.1, R8.2: no cap; the guideline only warns, and a monster tale has no upper bound.
  if (count < GUIDELINE.min || (!monster && count > GUIDELINE.max)) {
    warnings.push({ path: "scenes", message: `${count} scenes is outside the guideline of ${GUIDELINE.min} to ${GUIDELINE.max}${monster ? " (a monster tale may have more)" : ""}; a warning, not a fault` });
  }
  return { faults, warnings };
}
