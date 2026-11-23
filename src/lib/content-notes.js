// Content notes (FRIGHT-R6.3, property FRIGHT-P14). Pure, plus a tiny settings-store reader and writer.
// A tale's `contentNotes` show on its landing page and, once, as a one-tap notice on the first entry to a `full-dark` or
// `nightmare` tale. They are plain words, never age brackets (cultural-respect rule). The seen list lives in the settings
// store `tatsuniya.settings.v2` as `seenFullDarkNotice: string[]` (docs/interfaces.md section 8).

export const SETTINGS_KEY = "tatsuniya.settings.v2";
const CALM = new Set(["gentle", "night"]);

/** @param {string[] | undefined} notes @returns {string} the line for the landing page and the notice */
export function contentNotesLine(notes) {
  const list = Array.isArray(notes) ? notes.filter((n) => typeof n === "string" && n.trim() !== "") : [];
  return list.length ? `Content notes: ${list.join(", ")}.` : "No content notes are recorded for this tale.";
}

/**
 * True the first time a reader enters a full-dark or nightmare tale. An unknown level fails closed: it shows the notice.
 * @param {string | undefined} level the tale's fright.level
 * @param {string} taleId
 * @param {string[]} seen
 */
export const noticeNeeded = (level, taleId, seen) => !CALM.has(String(level)) && !seen.includes(taleId);

/** @param {string[]} seen @param {string} taleId @returns {string[]} a new list; the id appears once */
export const markSeen = (seen, taleId) => (seen.includes(taleId) ? [...seen] : [...seen, taleId]);

const readAll = (store) => {
  try {
    const v = JSON.parse(store.get(SETTINGS_KEY) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
};

/** @param {{ get: (k: string) => string | null }} store @returns {string[]} blocked or corrupt storage gives [] */
export function readSeen(store) {
  const v = readAll(store).seenFullDarkNotice;
  return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}

/** Keeps every other settings key. A blocked store is ignored: the reader still works. */
export function writeSeen(store, ids) {
  try {
    store.set(SETTINGS_KEY, JSON.stringify({ ...readAll(store), seenFullDarkNotice: ids }));
  } catch {
    /* storage may be blocked */
  }
}
