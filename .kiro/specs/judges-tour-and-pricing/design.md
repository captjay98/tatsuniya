# Design: Judges' tour, sources and pricing

Implements `requirements.md` (JUDGE-R1 to JUDGE-R3). Cites READ-R7, CORP-R4, DEPLOY-R7, TATSU-R1, TATSU-R2, TATSU-R5, `docs/spec-issues.md` TATSU-SI-6, SI-27.

## Overview

Three prerendered shell routes: `/judges`, `/sources` and `/pricing`. The tour is data-driven (`src/lib/tour.ts`): an ordered list of steps, each a `{ id, label, tale, beat, fright?, open? }` that the reader route applies through `stage.goTo` and dialog openers. The gate summary and the `.kiro` counts are produced at build time by `scripts/judge-facts.mjs`, which reads the filesystem and the last recorded gate output and writes `public/data/judge-facts.json`. The page never invents a number.

## Components

- **`tour.ts`**: `TOUR_STEPS` constant, `applyStep(handle, step)`.
- **`judge-facts.mjs`**: counts `.kiro/specs/*`, hooks, agents, skills, steering, workflows; reads `docs/gate-last-run.json` (written by `scripts/gate.mjs`); prints `not run` when a source is missing.
- **`/sources`**: renders from `index.json` and each tale's `source`.
- **`/pricing`**: a form component with the Zod schema shared with the server function.

## Data models

`judge-facts.json`, the waitlist request and the error responses: `docs/interfaces.md` sections 6 and 7.

## Correctness properties

- **P1: The tour lands on the four stops.** For each of the four steps, applying it puts the reader on the named tale and beat in the named state (gate shown, gloss open, source sheet open, Full Dark with the stones bar visible), and applying all four in order from a fresh page succeeds. Validates: JUDGE-R1.1.
- **P2: The tour never traps.** From any step, Escape, Skip and Close each end the tour, focus returns to the opener, and the reader remains operable. Validates: JUDGE-R1.2, JUDGE-R1.5.
- **P3: The summary tells the truth.** For any combination of present and missing source files, `judge-facts.json` counts equal the filesystem counts, a missing gate result prints "not run", and no number appears that has no source. Validates: JUDGE-R1.3, JUDGE-R1.4.
- **P4: Only a local flag is stored.** After a tour, the only new storage key is the tour flag. Validates: JUDGE-R1.6.
- **P5: Credits and licence are present.** The `/sources` HTML contains the three names, the MIT and public-domain statements, the draft statement and one scan link per tale (two for each Rattray tale), and each link is an `archive.org` URL. Validates: JUDGE-R2.1, JUDGE-R2.2, JUDGE-R2.3.
- **P6: Audio and privacy statements are derived.** The sources page's per-tale audio line equals `audioBadge(tale)`, and the privacy text lists exactly the fields the forms send. Validates: JUDGE-R2.4, JUDGE-R2.5.
- **P7: Sources works offline.** After install, `/sources` loads with the network blocked. Validates: JUDGE-R2.6.
- **P8: Tiers come from the catalogue.** The free list on `/pricing` equals the `free` entries of `index.json`, and the two forms exist. Validates: JUDGE-R3.1.
- **P9: Waitlist validation is shared.** For any input, client and server accept the same set; `course-licence` without institution, a bad email or an over-long field is refused on both. Validates: JUDGE-R3.2, JUDGE-R3.3.
- **P10: No third-party script, no commitment.** The pricing page loads zero third-party requests and contains the sentence that nothing is charged and no price figure outside a "planned" label. Validates: JUDGE-R3.4, JUDGE-R3.5.
- **P11: Form errors keep input.** For 429, a network failure and a 400, the form shows its message and the typed values are unchanged. Validates: JUDGE-R3.6.

- **P12: Public inner pages pass the visual gate.** For `/judges`, `/sources` and `/pricing` at 360x800, 390x844 and 1440x900, there is no horizontal overflow, no clipped text, every control is at least 44x44 px, body text meets WCAG AA contrast, no third-party font or script loads, and a screenshot with the qa review and the owner's signature exists for each page and viewport. Validates: JUDGE-R4.2, JUDGE-R4.3, JUDGE-R4.4.
- **P13: Every form state is designed.** For each form, the states empty, typing, error, sending, success, offline and rate-limited render distinct, readable messages at 360x800 and keep the typed values on failure. Validates: JUDGE-R4.2, JUDGE-R3.2.
- **P14: Ported and honest, parity recorded.** Every id and token `#judge-drawer` takes from the mock exists in the app, the parity report lists each difference as accepted or fixed, and the polished pages still show only counts and results a file supports and the closed label list. Validates: JUDGE-R4.1, JUDGE-R4.5, JUDGE-R4.6.

## Error handling

- A step that cannot find its target (for example the tale JSON failed to load) shows "This step is unavailable" and moves on.
- `judge-facts.mjs` exits 1 if a counted directory is missing; the page then shows "facts unavailable" and no numbers.

## Testing strategy

`tour.ts`, `judge-facts` and the waitlist schema are unit and property tested. The tour, sources and pricing pages are tested with Playwright at 360x800 and 1440x900 with the console-error and external-request guards.
