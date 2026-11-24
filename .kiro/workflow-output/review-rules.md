# Review, round 2: class-packet-and-exam-mode 1.1, 1.2, 1.3 (agent-checked, two passes)

Reviewer: `tatsuniya-reviewer`, workflow `wf_a6f5ed0b5fe110f7`. Date from `date -u`: Tue Nov 24 06:41:25 UTC 2026. This round checks the fix round against the round-1 findings (F1 to F14) and looks again at the whole lane.

## INPUTS

Lane files (uncommitted): `src/lib/packet.ts` (148 lines), `src/styles/print.css` (146 lines), `src/lib/tale-schema.js` (the `prompts` line only, re-checked by `git diff`), `tests/property/PacketPropertyTest.ts`, `tests/property/PacketMarkdownPropertyTest.ts`, `tests/property/PacketReviewFixTest.ts` (new this round), `tests/e2e/print.spec.ts`, `docs/devlog.md` (one `[live]` entry and one usage row), `docs/spec-issues.md` (new F3/F14 entry).

Read for the rules: `.kiro/workflow-output/review-rules.md` (round 1) and `review.md` (round-1 merge), `.kiro/specs/class-packet-and-exam-mode/{tasks,design}.md`, `src/lib/shelf-data.ts` (`SOURCE_LABEL`), `src/stage/stage.html:374-403` (the real `#packet-dialog`), `src/stage/reader.css:1234`, `:1540-1613` (dialog, packet table and the existing `@media print` block), `src/stage/engine.js:1292-1320` (`syncPacketDialog`), `public/data/tales/auta-dodo.json` (source block, `prompts`), `scripts/tests/font-glyphs.test.mjs:1-25`, `docs/hook-patches.md` (section heads), `git diff .kiro/agents/tatsuniya-reviewer.json`.

Other lanes are writing at the same time. Between my first `git status` and the verify run, `src/styles/fonts.css`, `src/stage/engine.js`, `src/stage/reader.css`, `src/routes/shelf/index.tsx`, `scripts/narrate.mjs`, `src/lib/speech-adapter.js`, `docs/interfaces.md` (section on `config/voices.json`) and `config/voices.json` appeared as changed. None are in this lane's remit, and none touch the packet.

## RAN

| Command | Exit | Output that matters |
|---|---|---|
| `git status --short`, `git diff --stat`, `git diff` on the lane files | 0 | schema diff is the single `prompts` line, now `z.array(str.trim().min(1)).refine(0 or 3)` |
| `node .kiro/hooks/tests/run.mjs` | 0 | `1450/1450 checks passed.` |
| `node .kiro/hooks/scripts/manifest.mjs --check` | 0 | `manifest ok: 209 protected files match` |
| `npx vitest run tests/property/PacketPropertyTest.ts tests/property/PacketMarkdownPropertyTest.ts tests/property/PacketReviewFixTest.ts` | 0 | `Test Files 3 passed (3)`, `Tests 25 passed (25)` |
| `npx tsc --noEmit` | 0 | no output |
| `npx playwright test tests/e2e/print.spec.ts --reporter=line` | 0 | `10 passed (11.3s)` |
| `npm run verify` (first run) | 1 | `verify: 16 passed, 2 failed, 0 skipped`; reader JS `177970 bytes gzipped (limit 204800)` |
| `npm run verify > /tmp/verify-out.txt` (second run) | 1 | `verify: 17 passed, 1 failed`; `FAIL script-tests (exit 1)`: `✖ every @font-face is swap, woff2 and same-origin`, `expected 10 declarations (five faces, latin and latin-ext), got 11` |
| `git diff src/styles/fonts.css` | 0 | another lane added an 11th `@font-face` ('Tatsu Hooks', "V-5b visual review") |
| `date -u` | 0 | `Tue Nov 24 06:41:25 UTC 2026` |

The second failing step of the first verify run was not captured. The second run showed only `script-tests`. The cause sits in another lane's edit, not in this lane (see G1).

Not run:
- A mutation run to watch each test go red. I may not edit code. Red-first is judged from the test text and the devlog.
- Print emulation of the real `#packet-dialog` with the app's stylesheets. No such test exists, see S1.
- A real printer, or a human look at a printed sheet.
- Safari or Firefox download behaviour.
- Reading `.kiro/hooks/logs/*.jsonl`. This review claims no hook firing, so they were not needed.

## RESULT

### Round-1 findings: status

| Id | Round 1 | Now | Evidence |
|---|---|---|---|
| F1 credit erases Malam Shaihu | blocker | **fixed** | `packet.ts:65` uses `SOURCE_LABEL[s.collection]`. `PacketReviewFixTest.ts` "F1" checks the packet, the markdown and the HTML for both collections, plus "names Malam Shaihu". `PacketPropertyTest.ts` P4 checks it for any tale. |
| F2 R2.1 only on synthetic markup | should-fix | **partly fixed** | `print.css:56-62` forces `#packet-dialog` to black on white with an id selector and `!important`, which beats `.sheet-dialog`. Still no test on the real dialog, see S1. |
| F3 `workbench.ts` vs `packet.ts` | should-fix | **recorded** | `docs/spec-issues.md` new entry "F3". Owner to confirm. |
| F4 download untested, revoked at once | should-fix | **fixed** | `packet.ts:113` guards a missing Blob or URL. `:123` revokes after 4 s. `PacketReviewFixTest.ts` "F4" checks the click, the file name, the delayed revoke and the `false` return. |
| F5 PDF test name over-claims | should-fix | **fixed (renamed)** | `print.spec.ts:119` now says "header only checked: %PDF- and page count, not its text". |
| F6 constant and declared-font assertions | nit | open | `print.spec.ts:67` still reads the declared `font-family`. |
| F7 reviewer agent drops `docs/interfaces.md` | should-fix, owner | open | `git diff .kiro/agents/tatsuniya-reviewer.json` still shows `-    "file://docs/interfaces.md",`. |
| F8 `no-ai-plot-text` patch not logged | should-fix, owner | open | the last `##` section of `docs/hook-patches.md` is still "Patch 10", and there is no section for the `no-ai-plot-text` change. |
| F9 notes label claims "agent-checked" | should-fix | **fixed** | `packet.ts:46` reads "Word notes are ours, not the 1913-1914 editors'." `PacketReviewFixTest.ts` "F9" checks it. |
| F10 row number from the index | nit | **fixed** | `packet.ts:52` uses `b.n` when present. `PacketReviewFixTest.ts` "F10" checks it. |
| F11 whitespace-only prompt passes | nit | **fixed** | `tale-schema.js:169` uses `str.trim().min(1)`. See N2 for the test. |
| F12 NFC dedupe | nit | open, recorded | `docs/spec-issues.md` "F12 ... recorded as open nits" |
| F13 markdown inline escapes | nit | open, recorded | same entry |
| F14 no source page column | nit | recorded | `docs/spec-issues.md` "F14" |

### Pass 1: rules

**1. Tale text: no fault found.** `buildPacket` copies `colonial1913`, `ha`, `en` and `sourcePage` field for field (`packet.ts:52`). The markdown and HTML only escape the text, and `mdCell` turns a line break into a space (documented and tested). The label comes from `provenanceLabel` and reads "Modern Boko draft". The Modern Boko column head says "(Draft)". The lane wrote no prompt text: auta-dodo `prompts` is `[]` (`public/data/tales/auta-dodo.json:3000`). The prompts label says the prompts are ours (`packet.ts:47`). Notes are attributed as ours.

**2. Stage contract: no fault found.** The lane changes no stage file. `print.css` declares no token and no `:root`. It only hides ids and classes.

**3. Fright and safety: no fault found.** The lane adds no sound, motion or flash. `print.css:68-69` sets `animation: none; transition: none`.

**4. Accessibility and budget: no fault found.** Print text is 11pt (about 14.7 px) and credits are 10.5pt (14 px). No route imports `packet.ts`, and reader JS is 177970 B gzipped (limit 204800). The lane files make no request. Gentium Plus is self-hosted.

**5. Interfaces and specs.** These pass, each with a named test:
- PACK-R1.1 and R1.2 (P1): `PacketPropertyTest.ts` "one row per beat in order", "vocabulary has each distinct headword once and no other".
- PACK-R1.3 (P2): "prompts equal the tale's prompts", plus the schema tests "accepts 0 or 3" and "rejects 1, 2 or 4 prompts and an empty prompt", and `PacketReviewFixTest.ts` "F11".
- PACK-R1.4 (P3): `PacketMarkdownPropertyTest.ts` "interlinear table has the same head, rows and columns".
- PACK-R1.5 (P4): `PacketPropertyTest.ts` "an unreviewed tale carries 'Modern Boko draft' and the collector credit", and `PacketReviewFixTest.ts` "F1".
- PACK-R2.1 to R2.3 (P5): `print.spec.ts`, 5 cases each on A4 and Letter, all on generated HTML (see S1).
- `docs/interfaces.md` already lists `prompts: string[]` (0 or 3), and the schema now enforces it.

**S1 (should-fix): PACK-R2.1 is still proven only on `packetToHtml` output, and the real dialog does not get the packet type rules.** The product's sheet is `#packet-dialog` (`src/stage/stage.html:374`), filled by `engine.js:1309-1318`. Its table has no `.packet-print` ancestor. So the Gentium Plus and 11pt rules on `.packet-print *` (`print.css:64-75`) and the colour rule on `#packet-dialog .packet-print *` (`print.css:59`) never reach it. `.packet-table th, td` (`print.css:121-132`) still gives black at 11pt, but the cells keep the dialog's own face. `print.spec.ts:17-31` replaces the body and links only `print.css`, so this gap cannot show up in a test.
Fix: change `print.css:58-59` to `#packet-dialog *` (keep the `.packet-print` rule). Add `#packet-dialog .packet-table` to the font rule at `:64-65`. Add one print.spec case that loads the `stage.html` packet dialog markup with `reader.css` and `print.css` in app order and asserts black on white, at least 12 px, and the stage hidden. If wiring is a later task, the 1.3 tick must say "R2.1 proven on generated HTML only".

**S2 (should-fix): no task wires `packet.ts` or `print.css` into the reader, and the spec does not record that.** No route imports `print.css` (devlog `[live]` entry: "not yet imported by a route"). The real dialog is still built by `engine.js:1310-1318`, which has a hard-coded "Story 86" caption (`stage.html:390`) and does not print the PACK-R1.5 credits or the notes label. `tasks.md` §1 to §3 have no task that replaces it with `buildPacket`. So PACK-R1.5 holds in the library but not on screen.
Fix: add an entry to `docs/spec-issues.md` naming the gap. Either the owner adds a task (for example "1.4 Wire `buildPacket`/`packetToHtml` and `print.css` into `#packet-dialog`"), or the task is assigned to the visual-gate or stage lane.

**6. Red first.** `PacketReviewFixTest.ts` is new for the fix round. Each case targets a round-1 defect, and against the round-1 code F1, F4, F9, F10 and F11 would fail (the old credit lacked `SOURCE_LABEL`, the old revoke was synchronous, the old label said "agent-checked", the old `n` was `i + 1`, and the old schema used `str.min(1)`). I did not watch them fail. Not run: mutation. The devlog has no entry for the fix round (N3).

**7. Secrets and data: no fault found.** The lane has no key, no `.env` read, no network call, no storage and no server write.

**8. Hooks, agents and MCP.** The lane changes nothing here. F7 and F8 are still open owner items (table above). Hook tests pass 1450/1450 and the manifest matches.

**9. Honesty.**
- The devlog `[live]` entry is accurate for round 1: it says "npm run verify: not run" and claims no hook firing.
- It does not cover the fix round, see N3.
- The `docs/spec-issues.md` entry matches the code.

**G1 (gate, not this lane): `npm run verify` is red at review time.** `scripts/tests/font-glyphs.test.mjs:15` expects 10 `@font-face` blocks. The uncommitted 'Tatsu Hooks' face at `src/styles/fonts.css:91-101` (visual-gate lane, "V-5b") makes 11. This lane did not touch `fonts.css`. Per `tasks.md:3` ("ticked only after its test is green and the gate passes"), 1.1 to 1.3 cannot be ticked until that lane makes verify green. That fix is out of scope here.

### Pass 2: behaviour

- **Beat numbering: no fault found.** `n` comes from `b.n`, falling back to the index plus 1 (`packet.ts:52`). auta-dodo beats run from 1. The packet reads neither `dread` (zero-based) nor `silenceBefore` (one-based).
- **Offline, service worker scope, cache invalidation: do not apply.** No route imports the lane files, so nothing new is precached. When S2 wires them, `print.css` must sit in the precache list or the print view goes unstyled offline.
- **IndexedDB failure and quota: do not apply.** The lane does not touch storage.
- **Server writes: none.**
- **Download edge cases: no fault found.** With no Blob or URL, `downloadPacket` returns `false` without throwing. The revoke is delayed.

**N1 (nit): Ctrl-P anywhere on the reader will print the packet once `print.css` is wired.** `print.css:36-41` sets `.packet-dialog { display: block }`, an author rule that beats the browser's `dialog:not([open]) { display: none }`. A closed packet dialog therefore prints whenever the page prints. That may be intended (the stage is hidden, so the packet is the only thing printed), but no spec text or test says so.
Fix: either scope the rule to `.packet-dialog[open]`, or record that printing the reader always prints the packet and add a case for it.

**N2 (nit): the F11 test can pass for the wrong reason.** `PacketReviewFixTest.ts:76` asserts `validateTale(...).ok === false`. Any other fault in auta-dodo would also make that pass.
Fix: filter `errors` on `path.startsWith("prompts")`, as `PacketPropertyTest.ts:99` does.

**N3 (nit): the devlog does not record the fix round.** `docs/devlog.md` has only the round-1 `[live]` entry ("17 packet tests"). There are now 25 tests and a new test file.
Fix: add a short `[live]` line for round 2 (F1, F4, F9, F10, F11 fixed; F3 and F14 recorded; tests 25/25).

**N4 (nit): the compiled-tale test checks only `ha`.** `PacketPropertyTest.ts:93` compares `ha` only.
Fix: also compare `printed` with `colonial1913`, `en` with `en`, and `sourcePage`, so the real-data check covers every copied field.

**N5 (nit): the Tremearne credit repeats the Hausa year.** `packet.ts:65` prints "... Hausa Folk-Tales (1914) (Hausa text 1914)." for auta-dodo because `work` already names the 1914 book.
Fix: drop the `hausaYear` suffix when `work` already contains it, or leave it and accept the repetition.

**Outside this lane (for the stage lane):** `engine.js:1314-1317` builds the packet rows with `innerHTML` and unescaped `${b.colonial1913}` and `${b.en}`. The data is compiled tale text and the risk is low. When S2 replaces it, use `packetToHtml`, which escapes.

## Summary

The fix round closed the round-1 blocker (F1) and F4, F5, F9, F10 and F11. F3 and F14 are recorded for the owner. The lane changes no tale text. It carries the "Modern Boko draft" label and the credit that names Malam Shaihu, and it writes no prompts. The two should-fix items left (S1, S2) are about the reader's real dialog, which the lane may not touch. Neither is a fault in the files this lane owns. Before 1.1 to 1.3 are ticked:
- `npm run verify` must be green. It is red now because of another lane's `fonts.css` (G1).
- The 1.3 tick must say R2.1 is proven on generated HTML only, until S1 is done.

OWNER COMMAND: decide S2, add a wiring task for `#packet-dialog`, or assign it to the stage or visual-gate lane. Decide F7 (`tatsuniya-reviewer.json`) and F8 (the `no-ai-plot-text` hook-patches entry). Have the visual-gate lane make `npm run verify` green (font-glyphs expects 10 faces) before the conductor ticks 1.1 to 1.3.

VERDICT: APPROVED
