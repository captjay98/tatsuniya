// Shared tale helpers (CORP 1.1). Plain JS so the app and scripts/*.mjs import the same code.
// Requirements CORP-R3.2, CORP-R2.6. Properties CORP-P6, CORP-P3.
// Node only: haHash uses node:crypto. Do not import this module from the reader bundle.
import { createHash } from "node:crypto";

/**
 * The tokens of a Hausa string: runs of non-whitespace, in order. Punctuation stays on its token.
 * @param {string} s
 * @returns {string[]}
 */
export function tokenise(s) {
  return String(s ?? "").split(/\s+/).filter(Boolean);
}

/**
 * review.haSha256 (CORP-R3.2): lowercase hex SHA-256 (UTF-8) of beats.map(b => b.ha.trim()).join("\n").
 * @param {{ ha: string }[]} beats
 * @returns {string}
 */
export function haHash(beats) {
  return createHash("sha256").update(beats.map((b) => b.ha.trim()).join("\n"), "utf8").digest("hex");
}

/**
 * The golden join (steering tale-pipeline): the colonial1913 of a paragraph's beats joined with one space,
 * paragraphs joined with a blank line.
 * @param {string[][]} paragraphs one array of beat colonial1913 strings per paragraph
 * @returns {string}
 */
export function joinGolden(paragraphs) {
  return paragraphs.map((beats) => beats.join(" ")).join("\n\n");
}

/**
 * Index of the first character where the golden join differs from the transcript, or -1 when they are identical.
 * @param {string[][]} paragraphs
 * @param {string} transcript
 * @returns {number}
 */
export function goldenDiff(paragraphs, transcript) {
  const joined = joinGolden(paragraphs);
  if (joined === transcript) return -1;
  const n = Math.min(joined.length, transcript.length);
  for (let i = 0; i < n; i++) if (joined[i] !== transcript[i]) return i;
  return n;
}
