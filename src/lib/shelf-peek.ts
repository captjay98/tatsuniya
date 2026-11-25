// Read-only, schema-library-free reads of the two records the shelf shows on mount (review B-1 of marketing 7.1 to 7.4, MKT-R13.2).
// They use the same backends, order and keys as storage.ts (storage-kv.ts), and keep only fields that pass the same checks as
// the zod schemas in storage.ts (a bad field is dropped, never repaired). Writes and anything the visitor does go through
// storage-lazy.ts, so the schema library loads on the first action, never with the page.
import { SETTINGS_KEY, browserBackends, type KV } from "./storage-kv";
import type { Progress, ProgressEntry, Settings } from "./storage";

const PROGRESS_KEY = "tatsuniya.progress.v2"; // = STORE_KEYS.progress in storage.ts (pinned by ShelfPeekTest)
const MODES = ["gentle", "night", "fulldark", "nightmare"] as const;
const FILTER_NAMES = ["All", "Dusk", "Evening", "Late Night"] as const;

async function peekJson(key: string, backends: readonly KV[]): Promise<unknown | undefined> {
  let failures = 0;
  for (const b of backends) {
    try {
      const raw = await b.get(key);
      if (raw === undefined) continue;
      try { return JSON.parse(raw); } catch { return undefined; }
    } catch { failures++; }
  }
  void failures;
  return undefined;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The shelf's two settings (`filter`, `familyMode`), or an empty object when the record is missing or unreadable. */
export async function peekShelfSettings(backends: readonly KV[] = browserBackends()): Promise<Pick<Settings, "filter" | "familyMode">> {
  const raw = await peekJson(SETTINGS_KEY, backends);
  const out: Pick<Settings, "filter" | "familyMode"> = {};
  if (!isObj(raw)) return out;
  if ((FILTER_NAMES as readonly unknown[]).includes(raw.filter)) out.filter = raw.filter as NonNullable<Settings["filter"]>;
  if (typeof raw.familyMode === "boolean") out.familyMode = raw.familyMode;
  return out;
}

function entryOf(v: unknown): ProgressEntry | null {
  if (!isObj(v)) return null;
  const { beatIdx, frightMode, stonesThrown, completed, updatedAt } = v;
  if (typeof beatIdx !== "number" || !Number.isInteger(beatIdx) || beatIdx < 0) return null;
  if (!(MODES as readonly unknown[]).includes(frightMode)) return null;
  if (typeof completed !== "boolean" || typeof updatedAt !== "string" || Number.isNaN(Date.parse(updatedAt))) return null;
  const e: ProgressEntry = { beatIdx, frightMode: frightMode as ProgressEntry["frightMode"], completed, updatedAt };
  if (typeof stonesThrown === "number" && Number.isInteger(stonesThrown) && stonesThrown >= 0 && stonesThrown <= 7) e.stonesThrown = stonesThrown;
  return e;
}

/** The progress record with every invalid entry dropped, or `null` when there is none. */
export async function peekProgress(backends: readonly KV[] = browserBackends()): Promise<Progress | null> {
  const raw = await peekJson(PROGRESS_KEY, backends);
  if (!isObj(raw)) return null;
  const out: Progress = { lastTaleId: typeof raw.lastTaleId === "string" ? raw.lastTaleId : null, tales: Object.create(null) as Record<string, ProgressEntry> };
  if (isObj(raw.tales)) {
    for (const [slug, v] of Object.entries(raw.tales)) {
      const e = entryOf(v);
      if (e) Object.defineProperty(out.tales, slug, { value: e, enumerable: true, writable: true, configurable: true });
    }
  }
  return out;
}
