// Lazy loading rules (LIB-R8.1, R8.2, R8.4, R8.6; properties LIB-P20, LIB-P22). Pure: the engine and the pack manager ask it.
// Lazy files are exactly sprites, shaders and clips. Online reading fetches one only within `lazyAheadBeats` of its
// beat and never before the first gesture. Gentle and Reduced Motion show the poster only. With data saving on, the
// download asks before the clips and leaves them out without a yes.
import type { PackFile, PackKind } from "./packs";

export interface LazyEntry { url: string; kind: PackKind; beat: number }
export type ClipMode = "play" | "poster" | "none";

/** @returns true for the kinds a pack marks `lazy: true` */
export const isLazyKind = (kind: PackKind): boolean => kind === "sprite" || kind === "shader" || kind === "clip";

/** Lazy entries to fetch now: none before the first gesture, else those from this beat to `ahead` beats on. */
export function dueLazy(entries: readonly LazyEntry[], currentBeat: number, ahead: number, gestureSeen: boolean): LazyEntry[] {
  if (!gestureSeen) return [];
  return entries.filter((e) => isLazyKind(e.kind) && e.beat >= currentBeat && e.beat <= currentBeat + ahead);
}

/** "none": no clip request yet (no gesture). "poster": the still only. "play": the video may load. */
export function clipMode(o: { gentle: boolean; reducedMotion: boolean; gestureSeen: boolean }): ClipMode {
  if (!o.gestureSeen) return "none";
  return o.gentle || o.reducedMotion ? "poster" : "play";
}

/** True when the browser reports data saving (`navigator.connection.saveData`). */
export const askBeforeClips = (conn: { saveData?: boolean } | undefined | null): boolean => conn?.saveData === true;

/** Bytes of the clip files in a pack, for the question ("clips add n MB"). */
export const clipBytes = (files: readonly Pick<PackFile, "kind" | "bytes">[]): number =>
  files.reduce((a, f) => a + (f.kind === "clip" ? f.bytes : 0), 0);
