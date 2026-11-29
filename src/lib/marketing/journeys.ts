// Beat 1 of each compiled tale as on file (scripts/lib/tale-previews.mjs buildJourneys, owner 28 Nov 2026): the 1913 print line, the page
// scans, the print-to-modern change list and the proofread record. Its own module so only How it's made and Sources bundle it; the pages
// that bundle tale-previews.json (the FAQ, every tale page) stay inside their script budget.
import JOURNEY_DATA from "./tale-journeys.json";

export type Journey = { print: string | null; scans: { img: string; caption: string }[]; changes: { from: string; to: string }[]; proofread: { by: string; date: string; against?: string } | null };
export const JOURNEYS = JOURNEY_DATA as Record<string, Journey>;
