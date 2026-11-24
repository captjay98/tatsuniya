// JUDGE 2.1 (JUDGE-R1.6, JUDGE-P4). The tour sets one local flag and nothing else (docs/interfaces.md section 8: tatsuniya.tour.v2).
import type { TourStep } from "../tour";

export const TOUR_FLAG_KEY = "tatsuniya.tour.v2";

/** Writes { seen: true }. A blocked or full store is ignored: the tour never depends on it. */
export function markTourSeen(store: Pick<Storage, "setItem">): void {
  try {
    store.setItem(TOUR_FLAG_KEY, JSON.stringify({ seen: true }));
  } catch {
    // storage is blocked: nothing to do
  }
}

/** Where a step lands: the reader of the step's tale. `beat` is one-based in the URL, as the reader shows it. */
export function stepHref(step: TourStep): string {
  return `/tales/${step.tale}/read?tour=${step.id}&beat=${step.beat + 1}`;
}
