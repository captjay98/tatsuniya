// Audio asset check (CORP 4.3). Requirements CORP-R5.2 to CORP-R5.5. Property CORP-P12. Naming: docs/interfaces.md 9.2.
// Pure over a `stat(src)` callback so the same code runs on a generated manifest or on real files (scripts/verify-tales).

const KINDS = ["human", "spitch", "synthetic"];
const DURATION_SLACK = 0.05;
export const DEFAULT_MAX_BYTES = 100000;

/** Beat number padded to two digits (three digits are kept as they are). */
export const pad2 = (n) => String(n).padStart(2, "0");

/** The file name suffix a kind requires: human has none, synthetic is ".synthetic", legacy spitch is ".spitch". */
const suffixOf = (kind) => (kind === "human" ? "" : `.${kind}`);

/**
 * @param {{ slug: string, beats: { n: number, audio?: any, words?: { t1: number }[] }[] }} tale
 * @param {(src: string) => { bytes: number, durationSec?: number | null } | null} stat the shipped file, or null if absent
 * @param {{ maxBytes?: number }} [opts]
 * @returns {string[]} one line per fault, each starting "beat <n>:"
 */
export function checkAudioAssets(tale, stat, opts = {}) {
  const maxBytes = opts.maxBytes ?? DEFAULT_MAX_BYTES;
  const faults = [];
  for (const beat of tale.beats ?? []) {
    const a = beat.audio;
    if (a === null || a === undefined) continue;
    const f = (msg) => faults.push(`beat ${beat.n}: ${msg}`);
    if (typeof a !== "object" || typeof a.src !== "string" || typeof a.kind !== "string" || typeof a.durationSec !== "number") {
      f("audio has the wrong shape (expected { src, kind, durationSec, voice? } or null)");
      continue;
    }
    if (!KINDS.includes(a.kind)) f(`audio kind ${JSON.stringify(a.kind)} is not one of ${KINDS.join(", ")}`);
    if (a.voice !== undefined && typeof a.voice !== "string") f("audio voice must be a string");
    const want = `audio/${tale.slug}/${pad2(beat.n)}${KINDS.includes(a.kind) ? suffixOf(a.kind) : ""}.opus`;
    if (KINDS.includes(a.kind) && a.src !== want) f(`audio src ${JSON.stringify(a.src)} should be ${JSON.stringify(want)}`);
    const words = beat.words ?? [];
    const floor = words.length ? words[words.length - 1].t1 - DURATION_SLACK : 0;
    if (a.durationSec < floor) f(`declared durationSec ${a.durationSec} is under the last word end minus ${DURATION_SLACK} (${floor.toFixed(2)})`);
    const file = stat(a.src);
    if (!file) { f(`audio file ${a.src} is missing`); continue; }
    if (file.bytes > maxBytes) f(`audio file ${a.src} is ${file.bytes} bytes, over ${maxBytes}`);
    if (typeof file.durationSec === "number" && file.durationSec < floor) f(`audio file ${a.src} lasts ${file.durationSec.toFixed(2)} s, under the last word end minus ${DURATION_SLACK} (${floor.toFixed(2)})`);
  }
  return faults;
}

const OGGS = [0x4f, 0x67, 0x67, 0x53];
const at = (b, i) => OGGS.every((v, k) => b[i + k] === v);

/**
 * Duration in seconds of an Ogg Opus file: the last page's granule position minus the OpusHead pre-skip, at 48 kHz.
 * @param {Uint8Array} bytes
 * @returns {number | null} null when the bytes are not Ogg Opus
 */
export function oggOpusDuration(bytes) {
  if (!bytes || bytes.length < 47 || !at(bytes, 0)) return null;
  let head = -1;
  for (let i = 0; i + 8 <= Math.min(bytes.length, 200); i++) {
    if (String.fromCharCode(...bytes.subarray(i, i + 8)) === "OpusHead") { head = i; break; }
  }
  if (head < 0 || head + 12 > bytes.length) return null;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const preSkip = dv.getUint16(head + 10, true);
  for (let i = bytes.length - 27; i >= 0; i--) {
    if (at(bytes, i)) {
      const granule = Number(dv.getBigUint64(i + 6, true));
      return Math.max(0, granule - preSkip) / 48000;
    }
  }
  return null;
}
