# Review: corpus-and-tale-pipeline 6.1, 6.2, 6.3, 6.4, 8.2 (agent-checked, tatsuniya-reviewer)

Date: 2026-11-25 20:57 UTC (`date -u`). Non-building lane (PR-6): no `npm run build`, `npm run verify` or Playwright run.

## INPUTS
- Task text: `.kiro/specs/corpus-and-tale-pipeline/tasks.md:135-149, 179-182`; requirements `requirements.md:52-57` (CORP-R3), `:125-136` (CORP-R10), `:161-168` (CORP-R13); properties `design.md:53-59` (P17, P18, P19, P23).
- New: `scripts/lib/animation-assets.mjs`, `scripts/lib/art-briefs.mjs`, `scripts/tests/{animation-assets,art-briefs,baby-witch-assets,dread-declared}.test.mjs`, `tests/property/{AnimationAssetsPropertyTest,SpeakerDisplayPropertyTest}.ts`.
- Modified: `scripts/lib/verify-tales.mjs` (+6), `scripts/lib/pack-budget.mjs` (+2), brief stubs in `scripts/tests/{verify-tales,pack-budget,dread-budget-verify}.test.mjs`.
- Context read: `src/lib/tale-schema.js:38-96`, `src/stage/effects.js:1-21`, `src/stage/flash.js:5`, `docs/interfaces.md:81-116`, `docs/spec-issues.md:1103-1105`, `scripts/tests/agent-checked.test.mjs:81-124`, `art/briefs/*.md` (grep), `docs/hook-patches.md` (grep, tail), `.kiro/steering/lessons-learned.md`.
- Out of task scope but in the working tree: `.kiro/hooks/scripts/no-external-requests.mjs`, `.kiro/hooks/manifest.lock` (finding O-1). The audio, marketing and spec-tick diffs belong to other lanes and were not reviewed here.

## RAN
| Command | Exit | Output that matters |
|---|---|---|
| `node --test scripts/tests/{animation-assets,art-briefs,baby-witch-assets,dread-declared,verify-tales,pack-budget,dread-budget-verify,packs-json}.test.mjs` | 0 | tests 102, pass 102, fail 0, skipped 0 |
| `npx vitest run tests/unit/TaleSchemaTest.ts tests/property/SpeakerDisplayPropertyTest.ts tests/property/AnimationAssetsPropertyTest.ts` | 0 | 3 files, 17 tests passed |
| `node --test scripts/tests/{agent-checked,baby-witch-staging,no-hardcoded-limits,no-external-requests,make-packs}.test.mjs` | 0 | tests 79, pass 79, fail 0, skipped 0 |
| `node scripts/verify-tales.mjs` (reads data, builds nothing) | 0 | `8 tale file(s) checked, 0 fault(s), 1 warning(s)` (warning: dodo-magic-door has 1 scene); viewport skipped |
| `npx tsc --noEmit` (TE-9) | 0 | no output |
| `node .kiro/hooks/tests/run.mjs` | 0 | `1450/1450 checks passed.` |
| `node .kiro/hooks/scripts/manifest.mjs --check` | 0 | `manifest ok: 209 protected files match` |
| `git status --short`, `git diff` on in-scope files, `git log -1` on the hook file | 0 | hook file last committed 21f3832 (24 Nov 20:31Z); working copy mtime 24 Nov 21:44 local |
| a `node -e` survey of real tale fields | denied | agent-profile rule `node -e*`; replaced with grep |

Not run: `npm run build`, `npm run verify`, Playwright, `--viewport` hotspot check (PR-6, another lane owns them); the full `node --test ./scripts/tests/*.test.mjs` glob (some tests read `dist/`, TE-7); post-task-verify (task-auditor, at tick time). Red-first runs (TE-1) were not re-run by me: I cannot see the pre-implementation state; the devlog claims ERR_MODULE_NOT_FOUND and `dread-declared` 3 of 8 failing.

## RESULT, pass 1: rules

Tale text, stage contract, fright and safety, accessibility and budget, secrets: no finding. No file under `public/data/tales/`, `corpus/`, `contract/` or `src/styles` is in the diff; no tale text changed. No key, token or `.env` reference in the new files. The baby-witch check (`animation-assets.mjs:87-96`) faults an atlas or clip on every scene of `baby-witch-town`, stricter than FRIGHT-R6.1 and logged (`spec-issues.md:1103`). The flash limit is imported from `src/stage/flash.js:5` (exclusive 3), not held twice. Real tales: verify-tales 0 faults with the new `[animation]` and `[provenance]` checks wired; no real tale carries an atlas, clip or effect (grep of `public/data/tales/*.json`), so the 6.2/6.3 checks run only on fixtures today. That is not a fault, but it means none of them has yet been seen judging a shipped asset.

Per task:
- 6.1 PASS (pinned). `tale-schema.js:44` `speaker: str.optional()`, `:72-95` atlas, effect, clip, layers strict objects; `TaleSchemaTest.ts` 12 passed; `SpeakerDisplayPropertyTest.ts:15-25` (100 runs: text, parity, hash and errors unchanged by any speaker). The devlog says plainly that this was already true and went green on first run.
- 6.2 PASS with findings S-2, S-3. `animation-assets.test.mjs` covers frames 7/25/0/8.5 fail and 8/24 pass, stillFrame missing, out of range or negative, missing atlas/clip/poster files, no poster, `maskedByLamp`, `clipMaxSeconds` read from the pack argument (limit 3 and 6), non-webm, audio declared or found in the file (A_OPUS, A_VORBIS), clip beat outside its scene, unknown effect ref, a second interactive moment, a missing skip label.
- 6.3 PASS with nit N-2. `baby-witch-assets.test.mjs` (rates 3, 3.1, 10, -1, "1", NaN, null fail; 2.9 passes; the limit imported).
- 6.4 PASS. `dread-declared.test.mjs`: events and budget missing are rejected, shock is rejected in strict mode and accepted in mock, every real tale is checked (`files.length >= 7`), and the kinds clip, sprite and shader are lazy in `packs.json` (`make-packs.mjs:8`).
- 8.2 PARTIAL: see S-1 and S-4.

### Should-fix

S-1 (owner item, PR-12): `scripts/lib/art-briefs.mjs:40-52`. The owner's review result is not required anywhere. Task 8.2 and CORP-R13.4 say "SHALL require the owner's review result before a scene counts as done". `briefReviewState` is exported but has no caller outside its own test (grep of `scripts`, `src`, `tests`), and `scripts/check-tale-done.mjs` (CORP-R12.3, the natural consumer) does not exist. The engineer logged this openly (`spec-issues.md:1105`: making it a verify fault would fail all seven tales, since no brief has an `Owner review:` line). Fix: the owner rules either (a) 8.2 ticks with the state function only and the requirement moves to check-tale-done (CORP 12.x), or (b) the brief template gains `Owner review:` lines and verify faults on "none". Until then 8.2 must not be ticked.

S-2: `scripts/lib/animation-assets.mjs:47-52` against `src/stage/effects.js:16`. Verify and the engine disagree on effect refs. Verify accepts `{ kind: "embers", ref: "shaders/mist.js" }` when the file exists, and `pack-budget.mjs:38` packs it as `shader`. But `effectValid` rejects any ref that is not the built-in kind, so a verify-green tale would have its effect silently dropped by the reader. Logged as a choice in `spec-issues.md:1104`, but the two sides are not reconciled. Smallest fix: have `checkAnimationAssets` call `effectValid` from `src/stage/effects.js` (one rule, as with `MAX_FLASHES_PER_SEC`). Keep the `/`-path branch in pack-budget only once the engine loads file refs, and record the ref convention in `docs/interfaces.md:114`.

S-3 (TE-6): `scripts/tests/animation-assets.test.mjs:132-136` and `scripts/tests/art-briefs.test.mjs:91-94` prove the verify-tales wiring with a regex on source text. The first one's name ("a bad atlas shows as [animation]") claims behaviour it never runs. A commented-out call would still match. Fix: build a temp root (the `makeRoot` helper in `verify-tales.test.mjs:71`), spawn `scripts/verify-tales.mjs --root`, and assert exit 1 with a `[animation]` line for a 7-frame atlas and a `[provenance]` line for a missing brief.

S-4: `docs/interfaces.md` (sections 1.1 and 16). The new brief grammar (`Hand-made:`, `Plate flag:`, `Owner review:`, read by `art-briefs.mjs:2-5, 14`) is a boundary that exists only in code, a test comment and `spec-issues.md:1105`. No brief in `art/briefs/` uses it (grep found 0 lines), and the `plate-brief-art-direction` skill does not teach it. So the "flagged plate fails" rule cannot fire on any real brief: `auta-dodo.md`'s PL-7 "flag it for the Hausa reader" prose is, correctly, not a flag. Fix (owner, docs lane): add the three line formats to `docs/interfaces.md` and the brief template in the plate-brief skill, in the same commit as this check (interfaces rule).

S-5: `scripts/tests/agent-checked.test.mjs:116-124` (not in the diff, made weaker by it). "verify-tales passes the compiled agent-checked tale" never asserts `v.status`. Its temp root (`compileWith`, `:81`) writes no `art/briefs/test-tale.md`, unlike the three helpers patched in this change. Unconfirmed by run: if the compiled scene carries a `brief` path, verify now exits 1 with a `[provenance]` fault and the test still passes. Fix: assert `v.status === 0` and write the brief stub as the other helpers do. `scripts/tests/` is not a hook test, so the engineer can make this edit.

### Nits
- N-1: `animation-assets.mjs:70-78`. Two cases pass unchecked: `fright.interactive: "seven-stones"` with no interactive beat, and a beat whose `interactive` value differs from `fright.interactive`. Fix: fault when `fi && !inter.length`.
- N-2: `animation-assets.mjs:110-115` and `baby-witch-assets.test.mjs:41-44`. `flashes` on an atlas or an effect is a shape the strict schema rejects (`tale-schema.js:72-75`; `docs/interfaces.md:112-115` allows `flashes` only on `Clip`), so this branch and its test exercise an impossible tale. Either drop the branch or widen the interface (owner).
- N-3: `animation-assets.mjs:17-27`. The audio-track check scans only the first 64 KB. That is fine for a normal WebM (Tracks sits early), but a file with a large SeekHead or Cues before Tracks would pass. Note the limit in the message, or parse the EBML Tracks element.
- N-4: `tests/property/AnimationAssetsPropertyTest.ts:10`. The temp root is never removed. Add `afterAll(() => fs.rmSync(root, { recursive: true, force: true }))`.
- N-5: `animation-assets.mjs:1-3` says "No limit is held here", but the frame bounds 8 and 24 (`:44`) are literals. They are a schema rule (CORP-R10.2), not config, so fine. Reword the comment.

### Owner items outside the five tasks
- O-1 (should-fix, owner): `.kiro/hooks/scripts/no-external-requests.mjs:1-9` and `.kiro/hooks/manifest.lock:193` are modified and uncommitted. The two imports moved below the doc comment, and the manifest hash was refreshed to match. Behaviour is unchanged (hook tests 1450/1450, manifest check ok), but refreshing `manifest.lock` needs `TATSU_OWNER_EDIT`, which agents never set (`hook-patches.md`, "Rule, restated"). No entry in `docs/hook-patches.md` records this 24 Nov edit. Fix: the owner confirms and records it in `docs/hook-patches.md`, or restores the committed file and lock. Not a loosening.
- O-2 (info): verify warns that `dodo-magic-door` has 1 scene. Several full-dark tales (`dodo-magic-door`, `water-of-ladi`) carry `fright.events: []`. Not in these tasks; noted for the fright lane.

## RESULT, pass 2: behaviour
- Beat numbering: the clip beat lookup uses `n ?? index + 1` (`animation-assets.mjs:65`), so it is one-based and matches `Clip.beat` (`tale-schema.js:78` `int.min(1)`). The test checks beat 3 (another scene) and 9 (absent). Interactive fault paths use the zero-based array index (`beats.${i}`), consistent with the other verify paths. The dread and silenceBefore bases are unchanged by this diff.
- Path safety: `stat` rejects `..` (`animation-assets.mjs:12`), and `read` rejects absolute paths and `..` (`art-briefs.mjs:11`), tested at `art-briefs.test.mjs:54-57`. An absolute `rel` in `stat` is joined under `public/`, so it stays inside the root.
- Brief path: it must equal `art/briefs/<slug>.md` exactly (SP-3 path followed), which rejects `docs/art/` (tested `:47-52`). An empty brief fails (tested).
- Offline and cache, service worker, IndexedDB, server writes: none are touched by these tasks. Pack kinds feed `packs.json` (`lazy: true` for clip, sprite and shader, tested), and `make-packs` was not changed. No server write.
- Tests that prove nothing: S-3 and S-5 above. Every other test has a mutation that fails and a control that passes.

## Stop gate note (2026-11-25, after the review)
The stop gate failed on `tests/unit/PortedIdsTest.ts` (4 failed, 51 passed): `--edge: expected <built CSS> to match /--edge\s*:/` for shelf.css, settings.css and others. Cause: `dist/client/assets/index-C9Fn-WlJ.css` was built 21:36 local, and the D41 UI lane then added `--edge: 2px` to `src/styles/tokens.css:20` and used it in shelf, settings, public-pages and marketing CSS (modified 21:57 to 22:04, uncommitted). The built `dist/` is older than that lane's in-flight style edits (PR-5, TE-7). This review wrote only this file. I did not run `npm run build` or `npm run verify`: this is the non-building lane (PR-6), and the brief forbids it. The building lane rebuilds `dist/` and re-runs verify.

## LESSONS CHECKED
SP-1 (spec-issues entries 1103-1105 present), SP-3 (brief path), TE-1 (red-first claimed, not re-run: see RAN), TE-5 (0 skipped in all runs), TE-6 (S-3), TE-7 and PR-6 (no dist-reading, build or verify run), TE-8 (no compile in this change), TE-9 (tsc run, exit 0), PR-2 (no secret read; `node -e` denial accepted, not reworded), PR-4 and PR-10 (new files and wiring confirmed on disk by read and grep; the "seven tales 0 faults" claim confirmed by the verify-tales run), PR-12 (S-1 and O-1 classed as owner items), PL-7 (prose flag not machine-read).

VERDICT: CHANGES REQUESTED. OWNER COMMAND: rule on S-1 (does 8.2 tick with `briefReviewState` only, or must briefs carry `Owner review:` lines that verify enforces?) and on O-1 (record or restore the 24 Nov `no-external-requests.mjs` and `manifest.lock` edit in `docs/hook-patches.md`). The engineer fixes S-2, S-3 and S-5, and the docs lane fixes S-4, before 6.2 and 8.2 are ticked; 6.1, 6.3 and 6.4 may tick once post-task-verify is green.
