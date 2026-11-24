// What the reader route hands mountStage from the settings store (docs/interfaces.md section 8; screens.md S7).
// The shelf and landing sheet write `tatsuniya.settings.v2`; the stage reads these keys from its `settings` argument.
import type { Settings } from "./storage";

const LEVELS = ["gentle", "night", "fulldark", "nightmare"];

export interface ReaderSettings {
  frightMode?: string;
  reducedMotion?: boolean;
  speed?: number;
  loop?: boolean;
  showEnglish?: boolean;
  exam?: boolean;
  sound?: boolean;
  firstRunDone?: boolean;
}

/** Only fields the reader chose are passed, so an empty store leaves the engine's first-run Night rule alone (D16). */
export function readerSettings(s: Settings): ReaderSettings {
  const out: ReaderSettings = {};
  if (typeof s.reducedMotion === "boolean") out.reducedMotion = s.reducedMotion;
  if (s.frightMode != null && LEVELS.includes(s.frightMode)) out.frightMode = s.reducedMotion === true ? "gentle" : s.frightMode;
  if (s.speed != null) out.speed = s.speed;
  if (s.loop != null) out.loop = s.loop;
  if (s.showEnglish != null) out.showEnglish = s.showEnglish;
  if (s.exam != null) out.exam = s.exam;
  if (s.sound != null) out.sound = s.sound;
  if (s.firstRunDone != null) out.firstRunDone = s.firstRunDone;
  return out;
}
