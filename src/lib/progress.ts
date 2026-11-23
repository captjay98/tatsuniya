// Progress records: write on every reader event, resume on open. LIB 2.2.
// Requirements LIB-R2.1, LIB-R2.3, LIB-R2.4. Property LIB-P6. Shape: docs/interfaces.md section 8 (`tatsuniya.progress.v2`).
import { FrightModeSchema, type Progress, type ProgressEntry, type Result, type Storage2 } from "./storage";

export interface ProgressPatch {
  beatIdx?: number;
  frightMode?: string;
  stonesThrown?: number;
  /** The tale's beat count. With `beatIdx`, reaching the last beat marks the tale completed (LIB-R2.3). */
  beatCount?: number;
  /** Set by the `ended` event. */
  completed?: boolean;
}

/** Fold a patch into one tale's record. Fields outside their range are ignored, never stored. Pure. */
export function applyPatch(prev: ProgressEntry | undefined, patch: ProgressPatch, now: Date): ProgressEntry {
  const next: ProgressEntry = { beatIdx: 0, frightMode: "night", completed: false, ...(prev ?? {}), updatedAt: now.toISOString() };
  if (Number.isInteger(patch.beatIdx) && (patch.beatIdx as number) >= 0) {
    next.beatIdx = patch.beatIdx as number;
    if (Number.isInteger(patch.beatCount) && (patch.beatCount as number) > 0) next.completed = next.beatIdx >= (patch.beatCount as number) - 1;
  }
  const m = FrightModeSchema.safeParse(patch.frightMode);
  if (m.success) next.frightMode = m.data;
  if (Number.isInteger(patch.stonesThrown) && (patch.stonesThrown as number) >= 0 && (patch.stonesThrown as number) <= 7) next.stonesThrown = patch.stonesThrown as number;
  if (patch.completed === true) next.completed = true;
  return next;
}

/** Persist one reader event for `slug`. One locked read-modify-write, so events that overlap all land. Never throws. */
export async function recordProgress(storage: Storage2, slug: string, patch: ProgressPatch, now: Date): Promise<Result<Progress>> {
  if (!slug) return { ok: false, error: "no tale id" };
  return storage.update("progress", (cur) => {
    const tales = Object.assign(Object.create(null) as Record<string, ProgressEntry>, cur.tales);
    Object.defineProperty(tales, slug, { value: applyPatch(tales[slug], patch, now), enumerable: true, writable: true, configurable: true });
    return { lastTaleId: slug, tales };
  });
}

/**
 * Where to open a tale: the stored beat and stone count for an unfinished tale, `{ beatIdx: 0 }` for a finished one
 * (a second reading starts over), null when nothing is stored or storage fails.
 */
export async function resumePoint(storage: Storage2, slug: string): Promise<{ beatIdx: number; stonesThrown?: number } | null> {
  const got = await storage.get("progress");
  if (!got.ok) return null;
  const rec = Object.hasOwn(got.value.tales, slug) ? got.value.tales[slug] : undefined;
  if (!rec) return null;
  if (rec.completed) return { beatIdx: 0 };
  return rec.stonesThrown !== undefined ? { beatIdx: rec.beatIdx, stonesThrown: rec.stonesThrown } : { beatIdx: rec.beatIdx };
}
