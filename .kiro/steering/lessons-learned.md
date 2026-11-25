---
inclusion: always
---
# Lessons learned (checklist)

Each rule comes from a fault that was rejected or fixed. Full context and ids: `docs/lessons.md`. Read the group for your lane before you start.

## Plates
- PL-1 A threat cutout shows no brow, muzzle, ear or mouth: head bowed or turned away, two ember points only. `docs/evidence/visual/plates-auta-dodo.md`
- PL-2 The engine draws a cutout at 0,0 over the whole plate. Lay the figure out in plate coordinates inside its 1376x768 canvas before it ships. `src/stage/monster-25d.js`, `docs/evidence/visual/plates-auta-dodo.md`
- PL-3 Before shipping, composite each cutout over its plate and check its bounding box sits inside the target aperture and clear of every other figure and the caption third. `art/briefs/auta-dodo.md`
- PL-4 A mis-positioned cutout is fixed by `magick` rescale and move, not a new render. Re-render only the images that were rejected. `art/briefs/auta-dodo.md`
- PL-5 After keying a cutout, count green-fringe pixels (must be 0) and confirm the whole figure is in frame with margin. `docs/evidence/visual/plates-auta-dodo.md`
- PL-6 Compare each new plate with its brief at 360 px wide: figure sizes and positions, objects that must read (a tail is not a mat), the gesture the beat names. Re-derive hotspot positions from the shipped plate. `docs/evidence/visual/plates-auta-dodo.md`
- PL-7 Architecture must fit a Hausa palace or compound, not a mosque front or Southwest adobe. Flag it for the Hausa reader. `docs/evidence/visual/plates-auta-dodo.md`
- PL-8 A 400 (key rejected) or 429 (quota) ends the call. Probe first, log "NOT rendered" in the brief, keep the existing image, never loop. `art/briefs/auta-dodo.md`
- PL-9 Carry the brief's alt text, layers and corrected hotspots into the tale JSON; "Plate not yet made." must not survive a render. `docs/evidence/visual/plates-auta-dodo.md`
- PL-10 Say "commercial-use terms NOT confirmed" in the brief until the owner confirms; no image is cleared for the paid edition before. `art/briefs/auta-dodo.md`

## Reader and UI
- UI-1 Never put an overlay or notice inside `#stage-viewport` (its `perspective` makes a stacking context; a notice there took no taps and timed out 70 e2e tests). Put it in the HUD. `docs/devlog.md`
- UI-2 Do not write "fixed" without a fresh screenshot and a visual re-review of that fix. Otherwise write "unconfirmed by eye". `docs/devlog.md`, `docs/evidence/visual/ui-reader-s2-r3-verdict.md`
- UI-3 Every plate on the stage carries the static "AI-assisted art" label (H-1). `docs/evidence/visual/ui-auta-dodo-reader-verdict.md`
- UI-4 Check the right edge at 1440: the bottom bar and More must not be cut (N-1). `docs/evidence/visual/ui-auta-dodo-reader-verdict.md`
- UI-5 The last beat has an ending: a "Back to shelf" link (R-6). `docs/devlog.md`
- UI-6 Measure plate share per beat with every notice and sheet open (READ-R19.1), at 360 and 390. `docs/evidence/visual/ui-auta-dodo-reader-verdict.md`
- UI-7 Measure contrast of text over the brightest plate (R-5), not only the darkest. `docs/evidence/visual/ui-auta-dodo-reader-verdict.md`
- UI-8 Set `hidden` on an SVG with the attribute, not the property. Scope a threat fix narrowly: hiding the whole threat plane failed the reduced-motion e2e. `docs/devlog.md`
- UI-9 The next action is the filled button ("Read" on the landing, L-1). `docs/evidence/visual/ui-auta-dodo-reader-verdict.md`
- UI-10 Build every control at 44 px from the first write; `a11y-min-target` blocked a 24 px checkbox. `docs/devlog.md`
- UI-11 Draw a Source-sheet mark only for a measured box; placeholder data must not render as real (R-4). `docs/devlog.md`
- UI-12 Never hide an element that holds focus: move focus first. A live region that is `hidden` announces nothing, so test visibility, not text, and run axe after the interaction (Exam S-1, S-3). `.kiro/workflow-output/review.md`, `docs/spec-issues.md`
- UI-13 `storage.update` returns `{ ok: false }` and does not throw: check `r.ok` and show the "not saved" notice the settings sheet uses (Exam S-2). `.kiro/workflow-output/review.md`, `docs/spec-issues.md`

## Tests
- TE-1 Write the test first and watch it fail, for every fix. `ReaderReviewR3Test.ts` was written after the code for H-1, N-1 and R-6. `tests/unit/ReaderReviewR3Test.ts`, `docs/devlog.md`
- TE-2 Write files with the file tools only; a python one-liner was used once against the rule. `docs/devlog.md`
- TE-3 `sed -i` in a shell is refused by the agent profile. Use `str_replace`. `docs/devlog.md`
- TE-4 Before changing order or counts, read the e2e that pins them (the shelf test pins tier order and 3 Free markers). `tests/e2e/shelf.spec.ts`, `docs/spec-issues.md`
- TE-5 A skipped test is not a pass. Report skipped counts and do not let a missing file skip a check silently. `docs/spec-issues.md`
- TE-6 Prove a visual rule with computed style in a browser, not a regex on CSS text, and give every requirement id a test names a real assertion (Exam S-4, Library 4.4 LIB-R7.3). `.kiro/workflow-output/review.md`, `docs/spec-issues.md`
- TE-8 After compiling a tale, run the derived generators (index, previews, sources facts, packs) before any test or verify; a fresh compile broke TalePreviewPageTest twice. `docs/drafts/lessons-workflow-patches.md`, `docs/lessons.md`
- TE-7 Do not run a `dist/`-reading check (`PortedIdsTest`, `bundle-budget`) while another lane rebuilds `dist/`; log failing step names to a file. `docs/drafts/lessons-workflow-patches.md`, `docs/spec-issues.md`
- TE-9 A lane that runs only targeted tests also runs `npx tsc --noEmit` before reporting done (vitest does not type-check); unused `@ts-expect-error` failed tsc twice on 25 Nov. `.kiro/workflow-output/review.md`, `docs/lessons.md`

## Specs
- SP-1 Before implementing, scan the spec, `docs/interfaces.md`, `docs/ui/screens.md` and the pinning tests for the same rule; record any conflict in `docs/spec-issues.md` first. `docs/spec-issues.md`
- SP-2 When a review asks for the opposite of an earlier round (cap the sheet, then enlarge it), stop and ask the owner. Do not follow the latest. `docs/evidence/visual/ui-reader-s2-r3-verdict.md`
- SP-3 Where the spec names a path that steering and code do not use (`docs/art/<slug>.md` against `art/briefs/<slug>.md`), log it and name the path you followed. `docs/spec-issues.md`
- SP-4 Check that your lane can write the target path (`art/**` is denied to the engineer) before you start; otherwise stage the file in `docs/drafts/` and report BLOCKED. `docs/spec-issues.md`
- SP-5 Page labels come from the beat's own `sourcePage`, never the tale range (R3-F1, R3-F2, P6). `docs/evidence/visual/ui-reader-s2-r3-verdict.md`
- SP-6 Anything the product writes (a moral, a note) is labelled as ours. `docs/evidence/visual/ui-reader-s2-r3-verdict.md`

## Narration
- NA-1 One path to the speech provider: `scripts/narrate.mjs` must use the `SpeechAdapter`, not its own client. `docs/spec-issues.md`
- NA-2 Agents make no live call. The owner runs it with the key in the environment; a rejected key (HTTP 400) ends the run. `.kiro/steering/narration-pipeline.md`, `art/briefs/auta-dodo.md`

## Process
- PR-1 A report lists "Not run" items and keeps the gate "NOT APPROVED" until a re-review of the fixes. `docs/evidence/visual/ui-reader-s2-r3-verdict.md`, `docs/devlog.md`
- PR-2 Keep secret-file names out of shell text where you can: `no-secret-read` blocked commands that only mentioned them (patch 9 narrowed that). Never edit the hook or load the key yourself; the owner does. `docs/hook-patches.md`
- PR-3 A stop-gate red caused by another lane's red-first test or a rebuilt `dist/` is not your fault, but you still run `npm run build` then `npm run verify` and show the output before you say done. `docs/spec-issues.md`, `docs/drafts/lessons-workflow-patches.md`
- PR-4 Verify every claimed write on disk (ls, grep, or the compile output) before reporting it; a report claimed six align files and a passing compile that did not exist. `docs/RUN-LEDGER.json`

## Process rules from the 24-25 Nov run (root causes of wasted rounds)
- PR-5 Before any capture, review or verify, check the artifact is newer than its inputs (capture-log generated > dist/client/index.html > last src change); stop orphaned preview servers (port 5231) first; after a compile or render run the derived generators (index, previews, sources facts, packs) before any test. `docs/RUN-LEDGER.json`, `docs/evidence/qa/defects.md`
- PR-6 Only one lane runs `npm run build`, `npm run verify` or e2e at a time; the other runs targeted unit tests only; never run render-plates while another lane builds or verifies. `docs/RUN-LEDGER.json`
- PR-7 Before delegating, check the lane can write every path the job needs (compiler: `corpus/align`, `docs/drafts`; auditors: `docs/spec-issues.md`); route the write to a lane that can, in the same job. `docs/RUN-LEDGER.json`
- PR-8 Precheck every `corpus/clean` file once, for all tales, before the first compile (page labels without HA/EN, page fields against the scan, Rattray macrons, inline footnote digits, editorialNotes as code strings) and send the owner one combined list. `docs/RUN-LEDGER.json`
- PR-9 Derive tale lists, labels and story numbers from compiled data or one explicit gate; never hard-code a slug or story number in product code or tests (HAS_READER, "Story 86" in `stage.html`). `docs/evidence/qa/defects.md`
- PR-10 The conductor verifies every claimed write on disk (ls, grep, timestamps) before recording it; a capture dated in the future is a false claim (PR-4). `docs/RUN-LEDGER.json`
- PR-11 After a workflow pause, resume with `update_workflow` and reply to the step (an info reply does not resume it); give each fix round the previous findings in its prompt; stop a recipe whose audit failed, so enrich steps do not run. `docs/RUN-LEDGER.json`
- PR-12 Classify each finding as blocker, should-fix or owner item before a fix round; never spend a round on an owner item (beat 2 framing, budgets). `docs/RUN-LEDGER.json`
