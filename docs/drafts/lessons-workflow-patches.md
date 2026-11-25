# Proposed workflow patches from the lessons (for the owner to apply)

Draft only. Nothing in `.kiro/workflows/` or `.kiro/agents/` was edited. Each patch names the lessons in `docs/lessons.md` it closes. I did not read the workflow JSON, so step names below are to be matched by the owner to the real steps in the files named.

## 1. `.kiro/workflows/render-plates.workflow.json`: pre-flight and pre-ship checks
Before the render step:
1. Probe the provider (one cheap call). On HTTP 400 or 429, stop that image, log "NOT rendered" in `art/briefs/<slug>.md` and keep the existing file. No retry loop. (PL-8)
2. Render only the images named in the last visual-reviewer REJECTED line, not the whole scene list. (PL-4)

After each cutout is made, before it is shipped:
3. Despill check: count pixels with alpha > 0.05 and green above max(red, blue) by 0.12; must be 0. (PL-5)
4. Aperture check: compute the alpha bounding box (`magick ... -format %@`), convert to fractions of 1376x768, and compare with the aperture named in the brief (for example the arch or the path at 0.58, 0.55). Fail if the box leaves the aperture, overlaps another figure's box, or reaches the caption third (y above 0.667). If it fails, rescale and move with `magick` into the 1376x768 canvas; do not re-render. (PL-2, PL-3, PL-4)
5. Composite the cutout over its plate at the origin (as `src/stage/monster-25d.js` draws it) and save the composite under `docs/evidence/visual/plates-<slug>-rN/` for the reviewer. (PL-2)
6. Open each plate at 360 px wide and compare with the brief for figure size, position and readable objects; update hotspots from the shipped plate. (PL-6)
7. Copy alt text, layers and corrected hotspots into the tale JSON in the same batch. (PL-9)

Proposed script (new, owner to approve): `scripts/check-cutout-bbox.mjs <cutout> <x0> <y0> <x1> <y1>`, exit 1 when the alpha bbox is outside the box. Its test goes first.

## 2. `.kiro/workflows/visual-gate.workflow.json`: fresh evidence before any "fixed"
1. A fix step may not end in "fixed". It ends in "fix applied, awaiting capture". (UI-2, PR-1)
2. After a fix step, re-run the capture scripts (`docs/evidence/qa/capture-reader-s2-r3.mjs` is the model) into a new folder, then call the visual-reviewer on that folder. The gate stays NOT APPROVED until that review exists. (UI-2, PR-1)
3. Add to the reviewer's checklist: AI-assisted label on the stage (UI-3), right edge at 1440 (UI-4), last-beat ending (UI-5), plate share per beat with each notice open (UI-6), contrast over the brightest plate (UI-7), primary action (UI-9).
4. If two rounds ask for opposite changes to one element, the step ends BLOCKED with both findings quoted, for the owner. (SP-2)

## 3. `.kiro/workflows/deliver-spec-tasks.workflow.json`: spec-conflict scan before implementing
Add a step ahead of the engineer, run by the same lane that reads the task:
1. Grep the requirement ids the task cites across `.kiro/specs/*/requirements.md`, `docs/interfaces.md`, `docs/ui/screens.md` and the tests in `tests/` that pin the same element (tier order, counts, heights). List any pair that disagrees. (SP-1, TE-4)
2. If any pair disagrees, write it to `docs/spec-issues.md` and stop for an owner ruling before code. (SP-1, SP-2)
3. Check the task's target paths against the engineer's write lane (`art/**` is denied). If a path is outside it, plan a `docs/drafts/` file and a BLOCKED line from the start. (SP-4)
4. Engineer prompt: add "write the test first for every review finding, not only the one you think is risky", with the pre-existing red-first rule. (TE-1)
5. Engineer prompt: no overlay inside `#stage-viewport` (UI-1); `str_replace` instead of `sed -i` (TE-3); file tools only (TE-2).

## 4. Agent prompts (owner-only files)
- `tatsuniya-engineer`: copy the one-line rules TE-1 to TE-3, UI-1 and UI-10 into HARD RULES or point it at `.kiro/steering/lessons-learned.md` (already loaded: inclusion always).
- `plate-renderer`: the despill and aperture checks above, and "write the render log even for a not-rendered image".
- `visual-reviewer`: report the alpha bounds for every cutout in the plate review table.

## Not proposed
No change to hooks, tests, fixtures or `tasks.md`.

## 5. Stale `dist/` race between lanes (proposal, 24 Nov 2026; no script edited)
Evidence: `PortedIdsTest` and `scripts/bundle-budget.mjs` read `dist/`. When another lane runs `npm run build` while they run, they see a half-written or older `dist/` and fail; the same test passes alone (interfaces 3.1 to 5.1 notice). The port 5199 clash (`playwright.config.ts`, `reuseExistingServer: false`) is the same kind of shared-resource fault.

Options for the owner, smallest first:
1. **One build lock.** `scripts/build-lock.mjs` (new, owner-approved) takes `.cache/build.lock` with `mkdir` (atomic), waits up to a set time, and releases on exit. `npm run build` and `npm run verify` both take it, so a build and a test run cannot overlap. The lock holds the lane's pid; a stale lock whose pid is gone is removed. Risk: a killed run leaves a lock until the pid check clears it.
2. **Build before test, in the same step.** `verify.mjs` runs `npm run build` as its first step and every dist-reading step after it in the same process, so a test never relies on a `dist/` another lane made. This does not stop a second lane rebuilding mid-run; combine with option 1.
3. **Per-lane output.** Build each lane to `dist-<lane>/` and give `PortedIdsTest` and `bundle-budget` an env var for the directory. Most work: touches the Vite config and two tests.
4. **Workflow rule only.** In `deliver-spec-tasks.workflow.json`, run lanes that touch `src/` one at a time, or give the tick step the instruction "rebuild, then run `post-task-verify`, with no other lane building". Cheapest; relies on discipline, which already failed once.

Recommendation: 1 plus 2. Also log the failing step names in `verify.mjs` output to a file (review N-4), so the next flake is identified, not guessed.

## 6. `compile-and-audit-a-tale`: run the derived generators after compile (proposal, 25 Nov 2026; not applied)

Lesson TE-8. A compile writes `public/data/tales/<id>.json` but not the files derived from it, so `TalePreviewPageTest` failed after gizo-greedy-birds and again after dodo-magic-door.

No single npm script chains them today: `npm run build` runs only `make-packs.mjs` (then vite and `stamp-sw.mjs`). Proposed change to the compile step of `.kiro/workflows/compile-and-audit-a-tale.workflow.json`, run in this order after `compile-tales.mjs <id>` and before any test, verify or `ASK tale-auditor`:

1. `node scripts/compile-tales.mjs --index`
2. `node scripts/make-tale-previews.mjs`
3. `node scripts/sources-facts.mjs`
4. `node scripts/make-packs.mjs`

Note: `make-packs.mjs` exits non-zero for a tale whose plates or scans are named but not on disk (a placeholder tale); the step should report that, not hide it. Option: add an `npm run derive` script chaining the four (owner approval, since it edits `package.json`).

## 7. Recipe changes from the 24-25 Nov run (proposal, 25 Nov 2026; not applied, owner to apply)

Lessons PR-5, PR-6, PR-11. These are changes to `.kiro/workflows/*.workflow.json`, which the engineer does not edit.

1. `visual-gate`: add a first step "freshness check". It fails unless the capture-log `generated` time is later than `dist/client/index.html`, which is later than the newest file under `src/`. It also lists listeners on the known preview ports (5231 and the other preview ports) and stops orphaned `vite preview` processes before the capture starts. Run `make-tale-previews` and the other derived generators before it (TE-8).
2. Single-verify lock: `npm run build`, `npm run verify`, e2e and `render-plates` take one lock (for example a `.verify.lock` file holding the lane and a timestamp, created with `mkdir`-style atomic create). A second lane that finds the lock runs targeted unit tests only, or waits. Release in a `finally`; a lock older than 30 minutes is reported, not silently taken.
3. `compile-and-audit-a-tale`: the compile step of every fix round receives the previous audit's findings file path and text in its prompt (round 1 gets none). Without it, later compile rounds repeated faults the audit had already listed.
4. `compile-and-audit-a-tale`: gate the enrich steps (previews, sources facts, packs, art, narration handoff) on the audit verdict PASS. On NEEDS_CHANGES or FAIL the recipe stops and reports; steps that would be "NOT RUN" are not started.
5. Paused steps: the conductor resumes with `update_workflow` and replies to the step. An info `send_message` does not resume it (one pause sat about an hour).
