# Merged review: class-packet-and-exam-mode 1.1, 1.2, 1.3 (workflow wf_a6f5ed0b5fe110f7), fix round

Sources: the rules and behaviour review (fix round) and the task audit. Findings are deduplicated and carry the highest severity either report gave. Nothing was re-run here (not run).

## Task audit
- 1.1 DONE. `buildPacket` and the 0-or-3 `prompts` rule. PacketPropertyTest 10 passed.
- 1.2 DONE. `packetToMarkdown` and `packetDownload`. PacketMarkdownPropertyTest 7 passed.
- 1.3 DONE. `print.css`. print.spec 10 passed (A4 and Letter, 18 mm margin against a 15 mm floor).
- Packet tests together: 25 of 25 passed. `tsc --noEmit` printed no errors (exit code not captured by the audit; the review's own run exited 0).
- Not ticked by the audit lane. Tick only after `node .kiro/hooks/scripts/post-task-verify.mjs` is green, with no writes in between. Then run `node scripts/traceability.mjs` and `--check`.

## Blockers
None. Round-1 blocker F1 (credit omitted Malam Shaihu) is fixed via `SOURCE_LABEL` at `packet.ts:65`.

## Should-fix
- **S1. `print.css:58-59`, `:64-65`.** The black-on-white and Gentium Plus 11pt rules reach only `.packet-print`. The real `#packet-dialog` table has no such ancestor and keeps the dialog's font. The print test builds its own HTML, so it cannot catch this. Fix: use `#packet-dialog *`, add `#packet-dialog .packet-table` to the font rule, and add a print test on the real dialog markup with `reader.css`. Until then the 1.3 tick must say R2.1 is proven on generated HTML only.
- **S2. No wiring task.** Nothing connects `packet.ts` or `print.css` to the reader. The real dialog is still built by `engine.js:1310-1318` (hard-coded "Story 86" caption, no credits, unescaped `innerHTML`). `print.css` is imported by no route, so whether the real dialog picks it up is untested. Fix: record in `docs/spec-issues.md` and add a wiring task (stage or visual-gate lane). Once wired, add `print.css` to the precache list or print loses its styles offline.
- **G1. `npm run verify` is red (gate, other lane).** `script-tests` fails with `expected 10 declarations ..., got 11` because of a new 'Tatsu Hooks' face in `src/styles/fonts.css` ("V-5b"). Latest run: 17 passed, 1 failed. A first run showed 16 passed, 2 failed, and the second failing step was not captured. Reader JS is 177970 B gzipped (limit 204800). The visual-gate lane must make verify green before the conductor ticks.
- **Owner items outside this lane, open:** F7 (`.kiro/agents/tatsuniya-reviewer.json` drops `docs/interfaces.md`) and F8 (no `docs/hook-patches.md` entry for the `no-ai-plot-text` patch).

## Recorded for the owner (in `docs/spec-issues.md`)
- F3: `workbench.ts` vs `packet.ts`.
- F14: no source page column.

## Nits
- N1 `print.css:36-41`: `.packet-dialog { display: block }` makes a closed dialog print. Scope to `[open]` or record that printing always prints the packet.
- N2 `PacketReviewFixTest.ts:76`: the whitespace-prompt test checks only `.ok`. Filter errors on the `prompts` path.
- N3 `docs/devlog.md`: no entry for the fix round; it still says 17 tests, now 25.
- N4 `PacketPropertyTest.ts:93`: the real auta-dodo test compares `ha` only. Add `colonial1913`, `en`, `sourcePage`.
- N5 `packet.ts:65`: the auta-dodo credit says "(1914)" twice.
- F6, F12, F13 (round-1 nits) remain open.

## Fixed since round 1
F1, F4 (download returns `false` without Blob or URL, link revoked after 4 s), F5 (PDF test renamed), F9 (notes label no longer says "agent-checked"), F10 (row numbers from `b.n`), F11 (whitespace-only prompt rejected).

## Checks run by the review
- `node .kiro/hooks/tests/run.mjs`: 1450/1450.
- `manifest.mjs --check`: 209 protected files match.
- vitest, three packet files: 25 passed.
- `npx tsc --noEmit`: clean.
- `npx playwright test tests/e2e/print.spec.ts`: 10 passed.
- `npm run verify`: red (see G1).
- Not run: mutation run, print test of the real `#packet-dialog`, a real printer, Safari and Firefox downloads, hook logs (no hook firing claimed), `post-task-verify`, traceability check.

No fault found in tale text, stage contract, fright and safety, accessibility and budget, or secrets. The packet shows "Modern Boko draft" and contains no prompts written by us.

OWNER COMMAND: decide S2 (add a wiring task or hand it to the stage or visual-gate lane), decide F7 and F8, have the visual-gate lane make `npm run verify` green (`font-glyphs` expects 10 font faces), then run `post-task-verify` and tick 1.1 to 1.3.

VERDICT: APPROVED
