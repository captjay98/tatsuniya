# Merged review: spec tasks 1.6, 1.7, 1.8, 2.1, 2.3 (round 2)

Sources: rules and behaviour review (CHANGES REQUESTED) and task audit (DONE). Duplicates merged, highest severity kept. Where the two disagree on a task, the review's blocker wins.

Not run by either reviewer: `npm run build`, `npm run verify`, e2e, the real `node scripts/gate.mjs` end to end (PR-6, a plate-render lane was running), and `post-task-verify`. Nothing was ticked, committed or edited.

## Evidence both reviewers agree on
- `node .kiro/hooks/tests/run.mjs`: 1450/1450 checks passed (proves the scripts, not that Kiro fires them).
- `node --test` on gate, contract, pins, check-pins, interfaces-drift, cli-block-pin: 70 passed, 0 failed, 0 skipped.
- `npx vitest run tests/unit/StageContractTest.ts`: 6 passed. `npx tsc --noEmit`: exit 0.
- `manifest.mjs --check`: ok, 209 protected files. check-pins, traceability --check, verify-interfaces: all green.

## Blockers (owner items, hooks are owner-only)
- **B-4 (blocks 1.8):** `no-external-requests.mjs:9` imports `scripts/lib/external-requests.mjs`, which is not in the hash manifest. An agent could loosen the hook through an unprotected file and the stop gate would not see it (TATSU-R4.5; open at `spec-issues.md:981`). Fix: protect it in `manifest-lib.mjs` `protectedFiles` or move it under `.kiro/hooks/scripts/`; rewrite the manifest; record in `hook-patches.md`; add a runner case where a changed file fails `verifyManifest`.
- **B-1 (blocks 1.7) and B-2 (blocks 1.8):** hook-runner fixes staged in `docs/drafts/owner-patch-hook-runner-1.7-1.8.md`, not applied. B-2 must change per S-9. The draft's B-1 shapes use `oldStr`/`newStr`; whether they match `edit_file`'s real input shape is unchecked.

## Should-fix (engineer, test first)
- **S-7 (R3.3, P5, task 1.6):** `reader-phone.css` is read by neither `contract.test.mjs:18` (only `src/styles/*.css`) nor `StageContractTest.ts:56-61` (only `reader.css`). Read every `src/**/*.css` except `tokens.css`; add a mutation case for `reader-phone.css`.
- **S-8 (TE-5, honesty, task 2.1):** `gate.mjs` can write a false green record. `--steps` without `--out` writes stub results to the real `docs/gate-last-run.json` (`gate.mjs:49`, `:52-55`), and an empty `[]` steps list exits 0 (`:54`). Reject an empty list with exit 2; require `--out` with `--steps`.
- **S-9 (owner draft):** the stop-gate case can pass for the wrong reason: the temp tree is not a git repo and runs every step, so `failed.length > 0` always holds, and there is no unchanged control. Fix: `git init` the temp tree, run only the manifest step via `plan(...)` and `runStep`, assert PASS before the edit and a FAIL naming `a.mjs` after it.
- **S-3 (owner):** a hook script and `manifest.lock` changed with no entry in `docs/hook-patches.md`.

## Nits
- N-1, N-2, N-4, N-5: open, unchanged from round 1.
- N-6: `gate.mjs:33` `spawnSync` has no timeout; a failed result-file write at `:43` throws and exits 1 (should exit 2).
- N-7 (unverified): `docs/gate-last-run.json` is not git-ignored; writing it may change the tick-gate fingerprint and void a green `post-task-verify`.
- N-8: `spec-issues.md:1098` still says the interfaces row reads `0 / 1`; it reads `0 / 1 / 2`.

## Round-1 findings now closed
B-3 (bad steps file exits 2), S-1, S-2, S-4, S-5, and S-6 for `src/styles` (remaining gap is S-7).

## Tasks
| Task | Review | Task audit | Merged |
|---|---|---|---|
| 1.6 | met apart from S-7 | DONE | works; S-7 fix needed |
| 1.7 | not met (B-1) | DONE | NOT DONE, blocked on B-1 |
| 1.8 | tick half proven, stop-gate half not (B-2, B-4) | DONE | NOT DONE, blocked on B-2, B-4 |
| 2.1 | met apart from S-8 | DONE | works; S-8 fix needed |
| 2.3 | met | DONE | DONE |
| 2.2 | – | not done (`docs/ci-run.md` missing) | not done |

## Owner command
1. Apply `docs/drafts/owner-patch-hook-runner-1.7-1.8.md`: B-1 as written, B-2 changed per S-9.
2. Protect `scripts/lib/external-requests.mjs` in the manifest (B-4).
3. Run `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`, then `node .kiro/hooks/tests/run.mjs`.
4. Record S-3 and these patches in `docs/hook-patches.md`.

Then the engineer fixes S-7 and S-8 test-first. When the plate lane is idle, `post-task-verify` runs green with no writes in between, and the task-auditor ticks.

LESSONS CHECKED: TE-1, TE-3, TE-5, TE-6, TE-7, TE-9, SP-1, SP-4, PR-1, PR-2, PR-3, PR-4, PR-5, PR-6, PR-10, PR-12.

VERDICT: CHANGES REQUESTED
