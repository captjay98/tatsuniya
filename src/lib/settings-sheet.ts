// The settings sheet model (docs/ui/screens.md S7; the `settings` store of docs/interfaces.md section 8). Pure.
// The sheet is ported from the mock's #settings-dialog; this module decides what it shows and what a tap writes.
import type { Settings } from "./storage";

export type FrightId = "gentle" | "night" | "fulldark" | "nightmare";

export const FRIGHT_OPTIONS: readonly { id: FrightId; label: string }[] = [
  { id: "gentle", label: "Gentle (sauƙi)" },
  { id: "night", label: "Night (dare)" },
  { id: "fulldark", label: "Full Dark (duhu)" },
  { id: "nightmare", label: "Nightmare (tsoro)" },
];
export const SPEEDS: readonly number[] = [0.75, 1, 1.15];

const IDS = FRIGHT_OPTIONS.map((o) => o.id) as string[];
const REDUCED_REASON = "Reduced Motion keeps the tale Gentle.";

export interface SettingsView {
  fright: FrightId;
  reduced: boolean;
  speed: number;
  loop: boolean;
  showEnglish: boolean;
  exam: boolean;
  sound: boolean;
  /** Level id to the text reason it cannot be chosen now. */
  disabled: Partial<Record<FrightId, string>>;
}

export interface ViewContext {
  /** `prefers-reduced-motion: reduce` on the device. It always wins over the stored choice (D16). */
  osReducedMotion?: boolean;
  /** The tale's own level ("gentle", "night", "full-dark"). Levels above it are disabled with a reason (S7). */
  taleLevel?: string;
}

/** First-ever open starts at Night (D16). An unknown stored level fails closed to Gentle. Reduced Motion forces Gentle. */
export function settingsView(s: Settings, ctx: ViewContext = {}): SettingsView {
  const reduced = s.reducedMotion === true || ctx.osReducedMotion === true;
  const stored: string = s.frightMode ?? "night";
  let fright: FrightId = reduced ? "gentle" : ((IDS.includes(stored) ? stored : "gentle") as FrightId);
  const disabled: SettingsView["disabled"] = {};
  const cap = ctx.taleLevel ? IDS.indexOf(ctx.taleLevel.replace("-", "")) : -1;
  if (cap >= 0) {
    const name = FRIGHT_OPTIONS[cap]?.label.split(" (")[0] ?? "";
    FRIGHT_OPTIONS.forEach((o, i) => { if (i > cap) disabled[o.id] = `This tale's own level is ${name}.`; });
    if (IDS.indexOf(fright) > cap) fright = IDS[cap] as FrightId;
  }
  if (reduced) for (const o of FRIGHT_OPTIONS) if (o.id !== "gentle") disabled[o.id] = REDUCED_REASON;
  return {
    fright,
    reduced,
    speed: s.speed ?? 1,
    loop: s.loop ?? false,
    showEnglish: s.showEnglish ?? true,
    exam: s.exam ?? false,
    sound: s.sound ?? false,
    disabled,
  };
}

export type SettingsChange =
  | { fright: FrightId }
  | { motion: "full" | "reduce" }
  | { speed: number }
  | { loop: boolean }
  | { showEnglish: boolean }
  | { exam: boolean }
  | { sound: boolean };

/** The store patch for one tap. A choice the sheet does not offer writes nothing. */
export function patchFor(c: SettingsChange): Partial<Settings> {
  if ("fright" in c) return IDS.includes(c.fright) ? { frightMode: c.fright, firstRunDone: true } : {};
  if ("motion" in c) return c.motion === "reduce" ? { reducedMotion: true, frightMode: "gentle" } : { reducedMotion: false };
  if ("speed" in c) return SPEEDS.includes(c.speed) ? { speed: c.speed } : {};
  if ("loop" in c) return { loop: c.loop };
  if ("showEnglish" in c) return { showEnglish: c.showEnglish };
  if ("exam" in c) return { exam: c.exam };
  return { sound: c.sound };
}
