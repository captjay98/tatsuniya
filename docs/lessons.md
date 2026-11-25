# Lessons learned

Mined on 24 Nov 2026 from rejected or fixed work. The short checklist agents load is `.kiro/steering/lessons-learned.md`; this file keeps the context. Every row cites the file that holds the evidence. Agent-checked, not an owner review. Nothing here is a count of anything beyond the rows themselves.

How to use it: read the group for your lane before you start, and name any rule you could not follow in your report. Add a row when a reviewer rejects something new, with its source file.

## Plates

| ID | What went wrong | Rule | Source |
|---|---|---|---|
| PL-1 | The first `dodo-lair` cutout had a brow ridge, muzzle, ear and mouth line, and read as a stock Minotaur. | Head bowed or turned away; two ember points only; no brow, muzzle, ear or mouth. | `docs/evidence/visual/plates-auta-dodo.md` (first review), `art/briefs/auta-dodo.md` |
| PL-2 | The round-4 `dodo-lair` stood inside the porch over the fire, taller than the arch. The engine draws a cutout at 0,0 over the whole plate with no offset or scale, so the figure's place in its canvas is its place on screen. | Lay the figure out in plate coordinates inside its 1376x768 canvas before shipping. | `docs/evidence/visual/plates-auta-dodo.md` (round 4), `src/stage/monster-25d.js` |
| PL-3 | The `dodo-dawn` cutout covered the third woman of the new dawn plate; its bounds were x 0.23 to 0.80. The dawn plate had put the women at the right, where the cutout goes. | Composite every cutout over its plate and check its bounding box sits in the target aperture, clear of other figures and the caption third. | `docs/evidence/visual/plates-auta-dodo.md`, `art/briefs/auta-dodo.md` (round 5) |
| PL-4 | Rounds 4 and 5 fixed placement by `magick` crop, resize and composite, not a new render. Round 4 re-rendered only the three rejected images. | Placement faults are fixed by rescale and move. Re-render only what was rejected. | `art/briefs/auta-dodo.md` |
| PL-5 | A retry cutout had a #00FF00 fringe and green spill, and the figure was cropped at the thighs. | Count green-fringe pixels (0), check the whole figure is inside the frame with margin. | `docs/evidence/visual/plates-auta-dodo.md` (retry round 1) |
| PL-6 | Dawn put the women at the right; court drew the tail as a rolled mat, the boy large over the caption third, and a facade whose hotspot fell on the wrong object. | Check each plate against its brief at 360 px wide (sizes, positions, readable objects, the gesture the beat names). Re-derive hotspots from the shipped plate. | `docs/evidence/visual/plates-auta-dodo.md` |
| PL-7 | The court facade read as a ribbed mosque front; some town window frames read as Southwest adobe. | Hausa palace gate or compound only; flag doubts for the Hausa reader. | `docs/evidence/visual/plates-auta-dodo.md` |
| PL-8 | The primary key was rejected (HTTP 400); `agy` later returned RESOURCE_EXHAUSTED (429, reset in about 4h39m). | Probe first; on 400 or 429 stop, log "NOT rendered", keep the existing image. | `art/briefs/auta-dodo.md` |
| PL-9 | The tale JSON still read `alt: "Plate not yet made."`, `layers: []`, no hotspots, after plates were shipped. | Carry alt, layers and corrected hotspots into the tale in the same batch. | `docs/evidence/visual/plates-auta-dodo.md` |
| PL-10 | Commercial-use terms for the images were not confirmed by the owner. | Say so in the brief; no image is cleared for the paid edition before the owner confirms. | `art/briefs/auta-dodo.md` |

## Reader and UI

| ID | What went wrong | Rule | Source |
|---|---|---|---|
| UI-1 | A notice placed inside `#stage-viewport` sat under the HUD and took no taps (`perspective` makes a stacking context). 70 e2e tests timed out. | No overlay inside the stage viewport; put it in the HUD. When many e2e tests time out together, suspect a covering layer first. | `docs/devlog.md` (round 3 fixes) |
| UI-2 | Round 2 and round 3 fixes were reported "Not run: a fresh QA capture". The commit note says "round-3 fixes not re-reviewed". | "Fixed" needs a fresh screenshot and a re-review. Otherwise "unconfirmed by eye". | `docs/devlog.md`, `docs/evidence/visual/ui-reader-s2-r3-verdict.md` |
| UI-3 | H-1: no AI-assisted label on the plates. | Static "AI-assisted art" label on every plate. | `docs/evidence/visual/ui-auta-dodo-reader-verdict.md` |
| UI-4 | N-1: More was cut by the right edge at 1440. | Check the right edge at 1440 for every bar. | `docs/evidence/visual/ui-auta-dodo-reader-verdict.md` |
| UI-5 | R-6: no ending on the last beat. | Last beat shows "Back to shelf". | `docs/devlog.md` |
| UI-6 | R-1: the content-note card covered the stage on phones; plate share was below READ-R19.1. The fix measured 51.9% at 360 and 57.6% at 390 by the engineer's own probe, not by a review. | Measure plate share per beat with every notice and sheet open. | `docs/evidence/visual/ui-auta-dodo-reader-verdict.md`, `docs/devlog.md` |
| UI-7 | R-5: the provenance line was low contrast over the bright court plate on phones. | Measure contrast over the brightest plate. | `docs/evidence/visual/ui-auta-dodo-reader-verdict.md` |
| UI-8 | R-2: `svg.hidden = …` does nothing, so the spider never hid. The first R-3 fix hid the whole threat plane and failed the reduced-motion e2e. | `setAttribute` for SVG; narrow a threat fix to what the finding names. | `docs/devlog.md` |
| UI-9 | L-1: "Read" was an outline pill, the same weight as "Download". | The next action is the filled button. | `docs/evidence/visual/ui-auta-dodo-reader-verdict.md` |
| UI-10 | `a11y-min-target` blocked a 24 px checkbox. | 44 px from the first write. | `docs/devlog.md` |
| UI-11 | R-4: the compiled tale carried a placeholder scan box on every beat, and the sheet drew it. | Draw a mark only for a measured box (`boxMeasured: true`). | `docs/devlog.md` |
| UI-12 | Exam 2.1 review S-1: after Reveal, `#sub-en` kept focus and `tabindex="-1"`, and the next beat set `aria-hidden` on the focused element. S-3: a hidden live region was written to and the test checked only its text. | Never hide an element that holds focus: move focus first. A live region that is `hidden` announces nothing; test visibility, not text. Run axe after the interaction, not only before. | `.kiro/workflow-output/review.md` (S-1, S-3), `docs/spec-issues.md` (24 Nov 2026, findings the task-auditor and reviewer could not log) |
| UI-13 | Exam 2.1 review S-2: `storage.update` returns `{ ok: false }` and does not throw, so a `.catch` never saw a failed save. | Check `r.ok` on every `storage.update` and show the "not saved" notice used by the settings sheet. | `.kiro/workflow-output/review.md` (S-2), `docs/spec-issues.md` |

## Tests

| ID | What went wrong | Rule | Source |
|---|---|---|---|
| TE-1 | `ReaderReviewR3Test.ts` was written after the code for H-1, N-1 and R-6; only the notice-placement case was seen red. | Red first, every fix. | `docs/devlog.md`, `tests/unit/ReaderReviewR3Test.ts` |
| TE-2 | A python one-liner wrote a CSS edit once. | File tools only. | `docs/devlog.md` |
| TE-3 | A shell `sed -i` was refused by the agent-profile permission rule (also noted in three earlier entries). | Use `str_replace`. | `docs/devlog.md` |
| TE-4 | S-1 shelf order and S-2 Free marker were tried and reverted: `tests/e2e/shelf.spec.ts` pins the tier order and 3 Free markers. | Read the pinning tests before a reorder; log the conflict and ask. | `tests/e2e/shelf.spec.ts`, `docs/spec-issues.md` |
| TE-5 | An on-disk migration case was `it.skipIf`, so a missing file showed as skipped, not passed. | Report skipped counts; a skip is not evidence. | `docs/spec-issues.md` |
| TE-6 | Exam 2.1 review S-4: the underline rule was proved by a regex on CSS text, which a later higher-specificity rule would defeat. Library 4.4: a header named LIB-R7.3 with no assertion for it. | Prove a visual rule with computed style in a browser, and make every requirement id a test names have an assertion. | `.kiro/workflow-output/review.md` (S-4), `docs/spec-issues.md` |
| TE-8 | A fresh compile left derived files stale twice (gizo-greedy-birds, then dodo-magic-door, 25 Nov 2026): `tests/unit/TalePreviewPageTest.ts:32` failed because the previews file lacked the new tale. | After compiling a tale, run the derived generators (index, previews, sources facts, packs) before any test or verify; a fresh compile broke TalePreviewPageTest twice. Generators only, no hand edits. | `docs/drafts/lessons-workflow-patches.md` section 6 |
| TE-7 | `PortedIdsTest` and `bundle-budget` failed when another lane rebuilt `dist/` during the run, and passed alone. | Do not run a `dist/`-reading check while another lane builds; log failing step names to a file. A proposal for a build lock is in `docs/drafts/lessons-workflow-patches.md` section 5 (not applied). | `docs/drafts/lessons-workflow-patches.md`, `docs/spec-issues.md` |
| TE-9 | `tests/unit/AudioBlockPinTest.ts` and then `tests/unit/EnvAndErrorsBlockPinTest.ts:11,13` carried unused `// @ts-expect-error` lines, so `npx tsc --noEmit` exited 1 (TS2578) twice on 25 Nov 2026. The parallel-lane rule runs targeted vitest, which does not type-check. | A lane that runs only targeted tests also runs `npx tsc --noEmit` before reporting done (vitest does not type-check). | `.kiro/workflow-output/review.md` (B-1) |

## Specs

| ID | What went wrong | Rule | Source |
|---|---|---|---|
| SP-1 | READ-R19.1 (plate share, "any open sheet") met tall phone sheets (680 of 800 px at 360) after round 2, and was found only in round 3. | Before implementing, scan spec, `docs/interfaces.md`, `docs/ui/screens.md` and pinning tests for the same rule; log conflicts first. | `docs/evidence/visual/ui-reader-s2-r3-verdict.md`, `docs/spec-issues.md` |
| SP-2 | Round 1 asked for a cap on the sheet and round 2 for a taller sheet; the builder followed the latest. | Opposite review asks go to the owner. | `docs/evidence/visual/ui-reader-s2-r3-verdict.md` |
| SP-3 | FRIGHT-R6.4 names `docs/art/<slug>.md`; steering and the compiler use `art/briefs/<slug>.md`. | Log the path conflict and say which you followed. | `docs/spec-issues.md` |
| SP-4 | The engineer profile denies `art/**`, so three creature briefs sat in `docs/drafts/art-briefs/` and `verify-tales` would fail `baby-witch-town`. | Check your write lane first; stage in `docs/drafts/` and report BLOCKED. | `docs/spec-issues.md`, `docs/drafts/art-briefs/baby-witch-town.md` |
| SP-5 | Beat 1 said "EN p. 409", beat 6 said "HA p. 151", and the overview mixed beat Hausa page with tale English range. | Page labels come from the beat's `sourcePage`. | `docs/evidence/visual/ui-reader-s2-r3-verdict.md` |
| SP-6 | The closing moral was unlabelled product text. | Label product-written text as ours. | `docs/evidence/visual/ui-reader-s2-r3-verdict.md` |

## Narration

| ID | What went wrong | Rule | Source |
|---|---|---|---|
| NA-1 | `scripts/narrate.mjs` kept its own Spitch client, so the code a live run executes was not the tested `SpeechAdapter`. | One provider path through the adapter. | `docs/spec-issues.md` |
| NA-2 | A rejected key (HTTP 400) stopped the primary renderer; keys are the owner's, loaded in the owner's shell. | Agents make no live call and read no key; stop on 400. | `.kiro/steering/narration-pipeline.md`, `art/briefs/auta-dodo.md` |

## Process

| ID | What went wrong | Rule | Source |
|---|---|---|---|
| PR-1 | Fix rounds ended with "Not run" items and the gate stayed "NOT APPROVED after 2 rounds". | List what was not run; do not claim approval before a re-review. | `docs/evidence/visual/ui-reader-s2-r3-verdict.md`, `docs/devlog.md` |
| PR-2 | `no-secret-read` blocked three shell commands that only mentioned the file name in prose (patch 9 narrowed it). | Avoid the file name in shell text; never edit the hook. | `docs/hook-patches.md` |

| PR-3 | A stop-gate went red from another lane's red-first test and from a rebuilt `dist/`, not from the engineer's change. | The cause may be another lane's, but still run `npm run build` then `npm run verify` and show the output before saying done. | `docs/spec-issues.md`, `docs/drafts/lessons-workflow-patches.md` |
| PR-4 | A report claimed six align files and a passing compile that did not exist on disk. | Verify every claimed write on disk (ls, grep, or the compile output) before reporting it. | `docs/RUN-LEDGER.json` |

Total: 41 rules (PL 10, UI 13, TE 7, SP 6, NA 2, PR 3).

## Enforced by (added 24 Nov 2026)

Rules a test can check from files or the markup run in `npm run verify` (the `unit-tests` step). Each test has a mutation guard that proves it fails on the original fault. Agent-checked, not an owner review.

| ID | Enforced by | What it checks |
|---|---|---|
| PL-9 | `tests/unit/LessonsPlateDataTest.ts` ("PL-9 / UI-3") | Every scene of every `public/data/tales/*.json` has real alt (not "Plate not yet made."), an existing plate file, and a layer for every `<scene>-creature.avif` that ships. |
| PL-3, PL-5 | `tests/unit/LessonsPlateDataTest.ts` ("lessons: cutouts") | Each layer image has the same canvas as its plate, its alpha bounding box keeps a 2% margin from every edge, and it has 0 green-screen pixels. Decoded with `sharp` (a transitive dependency, not declared in `package.json`). |
| UI-3 | `LessonsPlateDataTest.ts` and `tests/unit/LessonsStageMarkupTest.ts` | `aiAssisted` is true on every scene; `#plate-label` reads "AI-assisted art", is inside the viewport, not hidden, at least 12 px. |
| UI-5 | `LessonsStageMarkupTest.ts` | `#btn-back-shelf` is an `<a href="/shelf">` "Back to shelf", hidden until the engine shows it. |
| UI-1 | `LessonsStageMarkupTest.ts` | Only the pinned list of ids sits inside `#stage-viewport`; no dialog, alert, status or notice element does; the engine never appends into it. |
| SP-5 | `LessonsPlateDataTest.ts` and `LessonsStageMarkupTest.ts` | Each beat's `sourcePage` is its own "HA p. N · EN p. N" (a range only when the beat crosses a page), never the tale-wide range; the engine builds labels from `beat.sourcePage`, never `source.pages`. |

Not turned into tests, and why: PL-1, PL-6, PL-7 (a person must look at the picture); PL-2 and the aperture half of PL-3 (no machine-readable aperture exists in the tale data, so only canvas and margin are checked); PL-4, PL-8, PL-10 (process, or a statement in a brief); UI-2, UI-9 (review judgement); UI-4, UI-6, UI-7, UI-10 (need a rendered browser; the existing Playwright and a11y specs measure them); UI-8 (`tests/unit/SetHiddenTest.ts` already covers it); UI-11 (a prior test covers `boxMeasured`; not re-done here); TE-1 to TE-5, SP-1 to SP-4, SP-6, NA-1, NA-2, PR-1, PR-2 (process).

## Process rules from the 24-25 Nov run (root causes of wasted rounds)

Added 25 Nov 2026 from the run ledger and QA evidence. Agent-written; not an owner review.

| ID | What went wrong | Rule | Source |
|---|---|---|---|
| PR-5 | Stale artifacts cost rounds: auta-dodo r5 screenshots older than the build (twice); previews stale after a compile or plate render (gizo, dodo, water-of-ladi); an orphaned vite preview on port 5231 served old code, so gizo r1 reported "reader missing". | Before any capture, review or verify, check the artifact is newer than its inputs (capture-log generated > `dist/client/index.html` > last src change). Stop orphaned preview servers on the known ports first. After a compile or render run the derived generators (index, previews, sources facts, packs) before any test (TE-8). | `docs/RUN-LEDGER.json`, `docs/evidence/qa/defects.md` |
| PR-6 | Two lanes ran build, `npm test` and e2e in one tree at once: timeouts, missing `dist/`, false reds, wasted reviewer rounds. | One lane at a time runs `npm run build`, `npm run verify` or e2e; the other runs targeted unit tests only. Never run render-plates while another lane builds or verifies (TE-7). | `docs/RUN-LEDGER.json` |
| PR-7 | Write-scope mismatch stalled lanes: the compiler cannot write `corpus/align` or `docs/drafts`; auditors cannot write `docs/spec-issues.md`. | Before delegating, check the lane can write every path the job needs; route the write to a lane that can, in the same job (SP-4). | `docs/RUN-LEDGER.json` |
| PR-8 | Owner-only source faults were found late, one tale at a time: `corpus/clean` page labels without HA/EN, page fields that disagree with the scan, missing Rattray macrons, footnote digits inline, editorialNotes stored as code strings. | Precheck every clean file for these faults once, for all tales, before the first compile; send the owner one combined list. | `docs/RUN-LEDGER.json` |
| PR-9 | Hand-kept data drifted from compiled data: shelf-data `HAS_READER`, the `stage.html` "Story 86" header on a story-36 tale, tests pinning which tales exist. | Derive tale lists, labels and story numbers from the compiled data or one explicit gate; never hard-code a slug or story number in product code or tests. | `docs/evidence/qa/defects.md` (G2 rows) |
| PR-10 | Two lane reports claimed writes that did not exist (six align files; a capture dated in the future). | The conductor verifies every claimed write on disk (ls, grep, timestamps) before recording it (PR-4). | `docs/RUN-LEDGER.json` |
| PR-11 | Workflow mechanics: paused steps sat about an hour because an info reply does not resume a paused step; later compile rounds never received the audit's findings; enrich steps ran after a failed audit and reported NOT RUN. | After a pause, resume with `update_workflow` and reply to the step; put the previous findings in each fix round's prompt; stop a recipe whose audit failed. Concrete changes: `docs/drafts/lessons-workflow-patches.md`. | `docs/RUN-LEDGER.json` |
| PR-12 | Reviews repeated the same fix loop on findings that were owner decisions (beat 2 framing, budgets). | Classify each finding as blocker, should-fix or owner item before a fix round; never spend a round on an owner item (SP-2). | `docs/RUN-LEDGER.json` |
