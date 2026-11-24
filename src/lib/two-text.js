// CORP 1.6 (CORP-R3.7, CORP-R3.8; property CORP-P10): the two-text rule and the Ajami flag per collection.
// Pure functions: no I/O, so the app, the compiler and verify-tales can share them.
import { tokenise } from "./tale-core.js";

const present = (s) => typeof s === "string" && tokenise(s).length > 0;

/**
 * CORP-R3.7: every beat has a non-empty `ha` (modern Boko) and `colonial1913` (the print) with the same word count,
 * except the listed word-division fixes. A fix is the allowed difference `ha words - colonial1913 words` for that
 * one-based beat number, taken from the tale's change list (`corpus/clean/<slug>.boko.md`).
 * @param {{ beats?: { n?: number, ha?: string, colonial1913?: string }[] }} tale
 * @param {{ wordDivisionFixes?: Record<number, number> }} [opts]
 * @returns {{ path: string, message: string }[]}
 */
export function checkTwoText(tale, opts = {}) {
  const fixes = opts.wordDivisionFixes ?? {};
  const out = [];
  const beats = Array.isArray(tale?.beats) ? tale.beats : [];
  beats.forEach((b, i) => {
    let ok = true;
    for (const key of ["ha", "colonial1913"]) {
      if (!present(b?.[key])) {
        out.push({ path: `beats.${i}.${key}`, message: `${key} is missing or empty (the two-text rule needs both texts)` });
        ok = false;
      }
    }
    if (!ok) return;
    const nHa = tokenise(b.ha).length;
    const nPrint = tokenise(b.colonial1913).length;
    const allowed = Number.isInteger(fixes[b.n ?? i + 1]) ? fixes[b.n ?? i + 1] : 0;
    if (nHa - nPrint !== allowed) {
      out.push({
        path: `beats.${i}`,
        message: `${nPrint} words in colonial1913 but ${nHa} in ha${allowed ? ` (the change list allows a difference of ${allowed})` : " (no word-division fix is listed for this beat)"}`,
      });
    }
  });
  return out;
}

/**
 * CORP-R3.8: a Rattray tale has `source.hasAjami: true` and facing-leaf scan paths on every beat; a Tremearne tale
 * has `hasAjami: false`.
 * @param {{ source?: { collection?: string, hasAjami?: boolean }, beats?: { sourceSpread?: { ajamiImg?: string, textImg?: string } }[] }} tale
 * @returns {{ path: string, message: string }[]}
 */
export function checkAjamiFlag(tale) {
  const out = [];
  const collection = tale?.source?.collection;
  const want = collection === "rattray-1913" ? true : collection === "tremearne-1913-1914" ? false : null;
  if (want === null) {
    out.push({ path: "source.collection", message: `unknown collection ${JSON.stringify(collection)}` });
    return out;
  }
  if (tale.source.hasAjami !== want) {
    out.push({ path: "source.hasAjami", message: `a ${collection} tale must have hasAjami ${want}` });
  }
  if (want) {
    (Array.isArray(tale.beats) ? tale.beats : []).forEach((b, i) => {
      for (const key of ["ajamiImg", "textImg"]) {
        if (typeof b?.sourceSpread?.[key] !== "string" || !b.sourceSpread[key].trim()) {
          out.push({ path: `beats.${i}.sourceSpread.${key}`, message: `a Rattray tale needs the facing-leaf scan path ${key}` });
        }
      }
    });
  }
  return out;
}
