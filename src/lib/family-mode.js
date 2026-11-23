// Family Mode (FRIGHT-R5.5, R5.7; property FRIGHT-P12). Pure.
// It hides every full-dark and nightmare tale from the shelf (LIB-R1.4) and caps any opened tale at Gentle.
// The cap is the reader's `intensityCap` set to 0, so the ladder in first-run.js tops out at gentle and Gentle stays
// selectable (levelUnavailable never refuses it). An unknown or missing level fails closed: it is hidden.

const SAFE = new Set(["gentle", "night"]);

/** The message the shelf shows when Family Mode hid every tale (docs/ui/screens.md, shelf states). */
export const FAMILY_EMPTY = "No tales match; turn off Family Mode";

/** @param {{ frightLevel?: string }} entry an index.json entry @returns {boolean} true when Family Mode hides it */
export const hiddenByFamily = (entry) => !SAFE.has(entry?.frightLevel);

/**
 * @template {{ frightLevel?: string }} T
 * @param {T[]} entries
 * @param {boolean} familyMode
 * @returns {T[]} the entries the shelf may list
 */
export const visibleTales = (entries, familyMode) => (familyMode ? entries.filter((e) => !hiddenByFamily(e)) : entries);

/**
 * The `intensityCap` the reader runs with: 0 (Gentle only) in Family Mode, otherwise the reader's own cap.
 * @param {boolean} familyMode
 * @param {number | undefined} readerCap
 * @returns {number | undefined}
 */
export const familyCap = (familyMode, readerCap) => (familyMode ? 0 : readerCap);

/**
 * @param {object[]} all every entry before the filters
 * @param {object[]} shown the entries after the mood filter and Family Mode
 * @param {boolean} familyMode
 * @returns {string | null} the empty-state line, or null when something is shown
 */
export function shelfEmptyMessage(all, shown, familyMode) {
  if (shown.length > 0) return null;
  return familyMode && all.length > 0 ? FAMILY_EMPTY : "No tales match";
}
