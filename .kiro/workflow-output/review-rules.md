# Review round 2: tatsuniya 1.6, 1.7, 1.8, 2.1, 2.3 (agent-checked)

Reviewer: tatsuniya-reviewer, workflow `wf_839d67c1bf1f43c0`. Date: `date -u` printed `Wed Nov 25 15:56:28 UTC 2026`. This replaces my round-1 file and re-checks every round-1 finding against the fixes. PR-6 was in force because a plate-render lane was live, so I did not run `npm run build`, `npm run verify`, e2e or the real `node scripts/gate.mjs`. I edited no code, hook, test, spec or steering file.

## INPUTS
- Brief: re-review the uncommitted diff and new files for tatsuniya 1.6, 1.7, 1.8, 2.1 and 2.3, in two passes (rules, then behaviour).
- Task text and requirements read:
  - `.kiro/specs/tatsuniya/tasks.md:29-55` (1.6 to 2.3 are all `[ ]`).
  - `requirements.md` R3.3, R4.1-R4.5 (lines 52, 60-64) and R5.1-R5.4 (lines 70-73).
  - `.kiro/steering/lessons-learned.md`.
- Files in scope:
  - `scripts/gate.mjs`, `scripts/lib/contract-check.mjs`
  - `scripts/tests/gate.test.mjs`, `scripts/tests/contract.test.mjs`, `scripts/tests/pins.test.mjs`
  - `tests/unit/StageContractTest.ts`
  - the diffs of `scripts/tests/interfaces-drift.test.mjs`, `scripts/tests/cli-block-pin.test.mjs` and `docs/interfaces.md:700`
  - `docs/spec-issues.md:979-983` and `:1097-1098`
  - the `docs/devlog.md` `[live]` entries for this workflow
  - `docs/drafts/owner-patch-hook-runner-1.7-1.8.md`
- Hook files I read with the read tool, never edited:
  - `.kiro/hooks/scripts/no-external-requests.mjs` (working tree, and `HEAD` through `git show`)
  - `gate-lib.mjs`, `lib.mjs:70-117`, `manifest-lib.mjs`
  - `manifest.lock`
  - `docs/hook-patches.md` (tail)
  - `docs/RUN-LEDGER.json:1495`
- Out of scope: the other lanes' changes (tale JSON, plates, audio, marketing, briefs, align maps).

## RAN
| Command | Exit | Output that matters |
|---|---|---|
| `git status --short`, `git diff --stat`, `git diff` on the in-scope files | 0 | 76 tracked files changed. The five task files are untracked. `tasks.md` has one change only: 1.2 goes from `[x]` to `[ ]`. |
| `ls -la … ; grep … .kiro/hooks/scripts/…` (read-only) | blocked | `protect-kiro` blocked it: `blocks.jsonl` line 145, `2026-11-25T15:57:02.215Z`, tool `execute_bash`. The command only read files. I re-ran the reads with the read and grep tools and did not reword the command. |
| `git show HEAD:.kiro/hooks/scripts/no-external-requests.mjs \| head -14` | 0 | At HEAD, `guardText` and `SCOPES` are imported twice, a SyntaxError. The working tree removes the duplicates. |
| `node .kiro/hooks/tests/run.mjs` | 0 | `1450/1450 checks passed.` This proves the scripts, not that Kiro fires them. |
| `node .kiro/hooks/scripts/manifest.mjs --check` | 0 | `manifest ok: 209 protected files match` |
| `node --test` on gate, contract, pins, check-pins, interfaces-drift and cli-block-pin tests | 0 | `tests 70, pass 70, fail 0, skipped 0, todo 0` |
| `npx vitest run tests/unit/StageContractTest.ts` | 0 | `6 passed (6)` |
| `npx tsc --noEmit` | 0 | no output |
| `node scripts/check-pins.mjs` | 0 | `all pins exact, lock present, pin record fresh` |
| `node scripts/traceability.mjs --check` | 0 | `traceability.md is current` |
| `node scripts/verify-interfaces.mjs` | 0 | `29 blocks, 0 problem(s)` |
| `node scripts/gate.mjs --steps package.json --out /tmp/gate-probe-r2.json` | 2 | `bad steps file: expected an array…`. No result file was written. B-3 is fixed. |
| `node scripts/gate.mjs --steps` and `--steps /nonexistent.json` | 2, 2 | usage line; `cannot read steps: ENOENT` |
| `node scripts/gate.mjs --steps /tmp/gate-empty.json --out /tmp/gate-empty-out.json` (file contains `[]`) | **0** | `gate: 0 passed, 0 failed`; the result file says `"results": []` (see S-8) |
| `git check-ignore -v docs/gate-last-run.json` | 1 | not ignored, and the file does not exist yet |
| grep for the six tokens across `src/**` and `public/**` (css, ts, tsx, html, js) | – | declared only in `src/styles/tokens.css:7-22` |
| `rm -f /tmp/gate-empty*` | denied | refused by the agent profile. I removed both temp files with the delete tool. |

Not run:
- `npm run build`, `npm run verify` and e2e: PR-6.
- The real `node scripts/gate.mjs`: PR-6 and TE-7, because it runs `bundle-budget` on a `dist/` that another lane may be rebuilding.
- `kiro-ready` and `bundle-budget` on their own: same reason.
- `post-task-verify`: it would run the full gate.

## RESULT

### Round-1 findings, re-checked
| id | Status | Evidence |
|---|---|---|
| B-3 `gate.mjs` exits 1 on a malformed steps file | **fixed** | `scripts/gate.mjs:54-55` validates the shape and returns 2. The test is `gate.test.mjs` "review B-3" (5 bad bodies, exit 2, no result file). The devlog records the red run (`TypeError: commands is not iterable`), and that matches what I saw in round 1. |
| S-1 stale `iface:cli` row | **fixed** | `docs/interfaces.md:700` reads `exists … 0 / 1 / 2`. It is pinned at `cli-block-pin.test.mjs:90`. |
| S-2 test title claims more than it asserts | **fixed** | `cli-block-pin.test.mjs:91-93` spawns `gate.mjs --bogus` and asserts 2 and the usage line. |
| S-5 two command lists can drift | **fixed** | `gate.test.mjs` "review S-5" imports `STEPS` from `verify.mjs` and requires every gate command in it. |
| S-6 a token declared outside `tokens.css` is not caught | **fixed for `src/styles/*.css`**, one gap left | See S-7. The mutation test is `contract.test.mjs` "review S-6". |
| S-4 1.2 un-ticked with no record | **closed** | My round-1 grep missed it: `docs/RUN-LEDGER.json:1495` records "1.2 unticked: tests/catalo…", explained at `docs/spec-issues.md:979-982`. |
| B-1 fixtures never sent as `str_replace`, `fs_append`, `edit_file` | **open (owner)** | Staged in `docs/drafts/owner-patch-hook-runner-1.7-1.8.md`, not applied (`manifest ok`, runner unchanged). 1.7 cannot be ticked. |
| B-2 no end-to-end stop-gate test on a changed protected file | **open (owner)** | Staged in the same draft, not applied. 1.8 cannot be ticked. |
| S-3 hook script and `manifest.lock` changed with no `hook-patches.md` entry | **open (owner)** | `git diff --stat docs/hook-patches.md` is empty. The tail of `hook-patches.md` has no 24 or 25 Nov entry. |
| N-1 ids inside HTML comments are counted | open, nit | `scripts/lib/contract-check.mjs:19` is unchanged |
| N-2 pins section matched by substring | open, nit | `scripts/tests/pins.test.mjs:50` is unchanged |
| N-4 the gate assumes a fresh `dist/` | open, nit | `scripts/gate.mjs:1-5` does not mention it |
| N-5 `docs/drafts/_tmproot/` leftover | open, nit (other lane) | still untracked, dated 03:24 today |

### Pass 1: rules

**B-4 (blocker for ticking 1.8, owner item): the logic of `no-external-requests` lives outside the hash manifest.**
- Where: `.kiro/hooks/scripts/no-external-requests.mjs:9` imports `findExternalRequests` from `scripts/lib/external-requests.mjs`. `manifest.lock` lists no `scripts/` path (grep for `"scripts/`: no match).
- Why it matters: an agent can loosen this hook by editing an unprotected file, and the stop gate's manifest check, which is what 1.8 must prove, would not see it. This breaks TATSU-R4.5 ("protect … their scripts … back the shell-text guard with a hash manifest checked at the stop gate"). It is already logged as open at `docs/spec-issues.md:981`, but nothing has been done.
- Fix (owner): add `scripts/lib/external-requests.mjs` to the protected set in `manifest-lib.mjs` `protectedFiles` (or move the module under `.kiro/hooks/scripts/`), then run `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write` in your own shell, and record it in `docs/hook-patches.md`. Add a runner case: a changed `external-requests.mjs` fails `verifyManifest`.

**S-7 (should-fix, TATSU-R3.3 / P5): the token check skips `src/stage/reader-phone.css`.**
- Where: `scripts/tests/contract.test.mjs:18` reads only `src/styles/*.css`. `tests/unit/StageContractTest.ts:56-61` reads only `src/stage/reader.css`. `src/stage/reader-phone.css` is in neither, so a second `--lamp:` there passes both tests. Today the tree is clean (grep above).
- Fix: build `otherCss` from every tracked `src/**/*.css` except `tokens.css` (walk `src/`), and add a mutation case for `reader-phone.css`.

**S-8 (should-fix, TE-5 and honesty): `gate.mjs` can write a false green record.**
- Where:
  - `scripts/gate.mjs:49` with `:52-55`: `--steps` without `--out` writes the stub results to the real `docs/gate-last-run.json`.
  - `scripts/gate.mjs:54`: an empty `[]` list passes with exit 0 and `"results": []`. I ran this, into /tmp.
- Why it matters: `docs/gate-last-run.json` is the result file that is meant to prove a gate run (interfaces section 8). With either path, a stub run, or a run of no commands at all, produces a green record.
- Fix, red first in `gate.test.mjs`:
  - require `c.length > 0` in the shape check (exit 2);
  - make `--steps` require `--out` (exit 2 with usage), or refuse an `outFile` equal to `LAST_RUN` when `--steps` is set.

**Task by task:**
- 1.6 (TATSU-R3.3, P5): met, apart from S-7. The mutation tests can fail. No id or token changed (the "real tree passes" test).
- 2.1 (R5.1, R5.2): met, apart from S-8.
  - It runs exactly the seven R5.1 commands with `process.execPath` from the repo root (`gate.test.mjs` first test).
  - A failure does not stop the later commands.
  - A command that cannot start counts as failed (`exit: null`).
  - The IFACE 11.1 pin now imports `GATE_COMMANDS` and runs the gate on a mutated temp tree, expecting `FAIL … (exit 1)` and naming the `cli` block (`interfaces-drift.test.mjs`, last test). That test can fail.
- 2.3 (R5.3): met. `pins.test.mjs` checks the real `package.json` and the record date. Red first was not possible because `check-pins.mjs` predates the task, and the devlog says so.
- 1.7 (R4.2, R4.3, P7): not met (B-1).
- 1.8 (R4.4, R4.5, P8): not met.
  - Tick half: proven by the runner.
  - Stop-gate half: B-2 and B-4 are open.

**Tatsuniya rules** (stated per area; none needs a change):
- Tale text, fright, audio and plates: these tasks touch none of them.
- Stage contract: unchanged.
- Accessibility and budget: no UI change.
- Secrets: none in the new files. No `.env` file was read.
- Agents and MCP: unchanged.
- Hooks: none edited by this job. The diffs to the hook and `manifest.lock` predate it (S-3).

### Pass 2: behaviour
**Hook draft issues** (the owner adjusts these while applying, because the runner is protected):
- **S-9 (should-fix, on the draft): the B-2 case can pass for the wrong reason.**
  - Where: `docs/drafts/owner-patch-hook-runner-1.7-1.8.md`, B-2 block. It calls `gateLib.runGate(tmp, {})` on a temp tree that is not a git repo. `runGate` calls `changedFiles` (`tree-lib.mjs:13`, git) and then every planned step, so `r.failed.length > 0` holds no matter what. Only the `includes("a.mjs")` clause carries the proof, and there is no unchanged control.
  - Fix: `git init` the temp tree. Run only the manifest step (`plan([], { root: tmp, full: true }).find((s) => s.id === "manifest")` then `runStep`). Assert that it is PASS before the edit and FAIL naming `a.mjs` after.
- **B-1 draft shapes**: they use `oldStr` and `newStr`, keys that `lib.mjs` `resultingFile` resolves through `OLD_KEYS` and `NEW_KEYS`. I did not check that `edit_file`'s real input shape matches, so that part is unverified.

**Gate edge cases**:
- **N-6 (nit):**
  - No timeout: `scripts/gate.mjs:33` calls `spawnSync` with none, so one hanging command hangs the gate. Fix: add a timeout (for example 15 min) and treat it as FAIL.
  - Write failure: a failed result-file write at `:43` throws and exits 1. Fix: catch it and exit 2.
- **N-7 (nit, unverified):** `docs/gate-last-run.json` is not git-ignored. Writing it changes the changed-file set that `tree-lib.mjs` `fingerprint` hashes, so running `gate.mjs` after `post-task-verify` may void the green fingerprint the tick gate needs. Check this before CI or the task-auditor relies on both.

**Docs**:
- **N-8 (nit):** `docs/spec-issues.md:1098` still says "the block row says `0 / 1`, a wording gap only". The row now says `0 / 1 / 2`, so update the entry.

**Not applicable:** beat numbering, `dread`, `silenceBefore`, offline, the service worker, IndexedDB and server writes. These files touch none of them, and I checked nothing there.

**Tests that prove nothing:** none found this round. The S-8 empty-list path is a code gap, not a vacuous test.

### Summary
- 1.6, 2.1 and 2.3 are correct and tested. The task-auditor can tick them after a re-check of S-7 and S-8, which are small engineer fixes, red first.
- 1.7 and 1.8 stay unticked until the owner applies B-1, B-2 (with S-9) and B-4.
- S-3 is the owner's record to write.
- The batch as a whole is not approved.

LESSONS CHECKED: TE-1, TE-3, TE-5, TE-6, TE-7, TE-9, SP-1, SP-4, PR-1, PR-2, PR-4, PR-5, PR-6, PR-10, PR-12.

OWNER COMMAND: in your own shell, (1) apply `docs/drafts/owner-patch-hook-runner-1.7-1.8.md` (B-1; B-2 changed per S-9), (2) protect `scripts/lib/external-requests.mjs` in the manifest (B-4), (3) run `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write` and `node .kiro/hooks/tests/run.mjs`, and (4) record S-3 and these patches in `docs/hook-patches.md`. The engineer fixes S-7 and S-8 test-first. When the plate lane is idle, run `node .kiro/hooks/scripts/post-task-verify.mjs`, then the task-auditor ticks.

VERDICT: CHANGES REQUESTED
