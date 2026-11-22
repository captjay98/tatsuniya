# Hook patches (owner-only)

Owner-only. Every change to a hook, its script, fixtures, tests, or the hook-name checker is recorded here with evidence.

## Patch 1: hook trigger names in `scripts/kiro-ready.mjs` (2026-11-17)

Problem: the `TRIGGERS` allow-list held names that no Kiro CLI hook file uses (`AgentStop`, `FileSave`, `FileCreate`, `FileDelete`, `PreTaskExecution`, `PostTaskExecution`, `SessionEnd`, `PromptSubmit`, `Manual`). The three existing hook JSONs only use `PreToolUse`, so nothing failed, but the checker would have rejected correct hooks.

Evidence (commands run from the owner's projects folder):

1. `kiro-cli --version` printed `kiro-cli 3.4.0`.
2. Names used by hook files that were built and run in earlier projects of the owner's:
   - PostCompact 1, PostFileCreate 3, PostFileSave 2, PostTaskExec 2, PreTaskExec 2, PreToolUse 26, SessionStart 3, Stop 6.
3. `strings` on the installed binary (`~/.local/bin/kiro-cli`), agent-config hook schema: `AgentSpawn`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`, with the schema text "Triggered during agent spawn / per user message submission / before tool execution / after tool execution / when the assistant finishes responding". A `prompt` action is "Unsupported by the CLI runtime (skipped on load)". The matcher is "used for matching tool name of PreToolUse and PostToolUse hook".
4. Live-verified in an earlier project (descriptions in its hook definitions): `Stop` fires; a `SessionStart` agent hook reaches the model; `PostTaskExec` did not fire in headless `/spec run`.

Two hook systems exist, and both name sets are now accepted:
- Agent-config hooks (`hooks` inside an agent JSON): `AgentSpawn`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop` (from the binary).
- Workspace hook files (`.kiro/hooks/*.json`, `"version": "v1"`): `PreToolUse`, `Stop`, `SessionStart`, `PostCompact`, `PreTaskExec`, `PostTaskExec`, `PostFileSave`, `PostFileCreate` (from working reference hooks).

Change: `TRIGGERS` is now `PreToolUse, PostToolUse, Stop, SessionStart, PostCompact, PreTaskExec, PostTaskExec, PostFileSave, PostFileCreate, UserPromptSubmit, AgentSpawn`.

Result: `node scripts/kiro-ready.mjs` gives `PASS 62 FAIL 0 MANUAL 2 PLANNED 7`, `READY` (static mode; `--live` not run, no credits spent).

Not verified: that `PostToolUse` fires from a workspace hook file (only the agent-config schema lists it); that `PostFileSave`/`PostFileCreate` fire in headless CLI (an earlier project's notes say a failing PostFileSave only warns the user). No Tatsuniya hook has been shown firing live; there is no `blocks.jsonl` yet.

## Patch 2: hook layer rebuilt to 10/10 (2026-11-17, owner-requested; hooks were uncommitted and owner-only until now)

After this run the self-protection hook applies: `protect-kiro` blocks agent edits to `.kiro/hooks/**` and `.kiroignore`, and `.kiro/hooks/manifest.lock` records their SHA-256. An intended edit afterwards is made by the owner: `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`.

Existing three rules, kept and fixed (red first: the new runner `tests/run.mjs` and the new fixtures were written and run before the scripts; the first run printed 109 FAIL lines and then crashed on the missing `manifest-lib.mjs`):

| Change | Why | Evidence |
|---|---|---|
| `fright-budget.json`, `silence-check.json`, `reduced-motion-fallback.json`: command is now `cd "$(git rev-parse --show-toplevel)" && node .kiro/hooks/scripts/<rule>.mjs \|\| exit 2` (was `node .kiro/hooks/scripts/<rule>.mjs \|\| exit 2`); each gets a `description` | The old command worked only when Kiro's cwd was the repo root. The reference repos resolve the root with git. The scripts read files relative to cwd, so the `cd` is needed too | `tests/run.mjs`: "runs from the git root" and "command blocks when node cannot be found" (exit 2) for every hook |
| The three scripts read their path scope from the new `scripts/guard-scopes.mjs` instead of an inline regex | One scope table, shared with the gate's tree scan, so a file the gate scans is judged by the rules the write hook applies. Scopes are unchanged | `tests/run.mjs`: the 86-auta-da-dodo live checks and every fixture still pass |
| `scripts/lib.mjs`: `stripTargetHeader` also strips `<!-- @target x -->` and `# @target x`; new `allStrings`, new `guardText` (standard before/after content guard); `resultingFile` ignores the on-disk file when `TATSU_TREE_SCAN=1` | New fixtures need those header forms. `guardText` is what the seven new content guards share. The tree-scan switch makes the gate judge a changed file as new, so an existing problem is reported and not treated as "already there" | `tests/run.mjs` (a11y before/after cases, tree scan in `gate`) |
| `tests/run.mjs` rewritten: one runner, 8 payload shapes per fixture (write, fs_write create, fs_write text, fsWrite, create_file, strReplace, fsAppend, apply_patch), every hook JSON checked for trigger, description, matcher over all 10 write tool names (shell and read names where the guard needs them), `\|\| exit 2` and timeout, process hooks exercised with temp state | The old runner covered 3 hooks and 5 shapes | `node .kiro/hooks/tests/run.mjs`: 1132/1132 |

New rules, each with `fixtures/<rule>/violating` and `compliant` (plus `shell-violating` and `shell-compliant` for the shell guards):

`protect-kiro`, `tick-gate`, `no-secret-read`, `guard-secrets`, `provenance-lock`, `no-ai-plot-text`, `no-external-requests`, `self-hosting`, `bundle-budget`, `a11y-min-target`; process hooks `stop-gate`, `post-task-verify`, `session-log`, `devlog-auto`, `build-state` (SessionStart and PostCompact), `pre-task-reminder`, `red-first-reminder`, `session-rules`. `docs/interfaces.md` section 10 also lists `baby-witch-staging` and `contract-ids`: not built in this run (open).

Patches to `scripts/` made in the same run:

| File | Change | Why |
|---|---|---|
| `scripts/kiro-ready.mjs` | Hook checks accept `agent` actions on non-PreToolUse hooks; a PreToolUse guard must still be a command; matcher check covers all 10 write tool names (read and shell names for `no-secret-read`, write and shell for `protect-kiro`); fixtures honour `@target` and `env.json`; `guard-secrets` skips the "unrelated file" case; `protect-kiro`, `tick-gate`, `no-secret-read` are covered by `tests/run.mjs`; the key-like-string grep skips `fixtures/` (they hold fake keys on purpose) | The old checker rejected reminders as "not a command", only required 3 write tools, and wrote every fixture to `mocks/theater/zz-ready.*` |
| `scripts/kiro-hook-smoke.sh` | A fixture's `@target` line decides where it is written; `no-secret-read`, `no-ai-plot-text`, `bundle-budget` are skipped (shell fixtures, or an environment variable a kiro-cli session does not carry) | Same reason. Not run: it spends credits |
| `.gitignore` | `.kiro/hooks/logs/green.json` and `devlog.state` ignored; `blocks.jsonl` and `sessions.jsonl` stay tracked as evidence | Machine-local state versus evidence |

### Honest limits (read these before trusting the hooks)

1. **Nothing here has been seen firing inside Kiro.** `tests/run.mjs` proves the scripts behave when given a payload; it does not prove Kiro calls them. There is no `.kiro/hooks/logs/blocks.jsonl` and no `sessions.jsonl` yet. A hook fired live only when a block message or a log line shows it.
2. **The shell guard of `protect-kiro` matches command text and can be bypassed**: a command that builds a protected path at run time, an editor outside Kiro, or a form the pattern does not know. Writes through the write tools are checked by path and are not bypassed that way. The backstop is `.kiro/hooks/manifest.lock`, a SHA-256 of every file under `.kiro/hooks` (except `logs/`) and of `.kiroignore`, checked by `stop-gate` and `post-task-verify` at the end of each turn: a changed, added or missing file fails the gate. The manifest cannot stop an edit; it makes one visible, and git history is the second backstop.
3. **`TATSU_OWNER_EDIT=1`** disables `protect-kiro` for a session and is the owner's switch. An agent can set it only inside its own command, not in the hook's environment.
4. **Stop-hook blocking is unverified.** `stop-gate` prints `{"decision":"block","reason":...}` and exits 0, the way an earlier project's did; that the Stop hook fires is verified in earlier projects, that Kiro honours the block is not. Retry cap: 3 blocked attempts per session, the 4th lets the turn end and logs it.
5. **`PostTaskExec` did not fire in headless `/spec run` in the reference repos**, so `stop-gate` runs the same checks. Reminder hooks (`pre-task-reminder`, `red-first-reminder`, `session-rules`) are agent hooks: they are text for the model, not guards.
6. **Workspace root.** Hooks fire only when Kiro's workspace is `tatsuniya/`. Run the build with `tatsuniya` as the workspace folder (hooks never fired in an earlier project when the build ran from the parent folder).
7. **Fast scope.** The gate runs a step only when what changed can affect it (`gate-lib.mjs`). A step that cannot run (no `package.json`, no `dist/`, no `scripts/verify-tales.mjs`) prints SKIP, never PASS. The reader bundle budget is only enforced at write time by banned heavy dependencies and a per-module limit; the measured 200 KB gate is `scripts/bundle-budget.mjs`, which does not exist yet.
8. `no-ai-plot-text` compares `colonial1913` with the corpus transcript word by word; it cannot judge `ha` (re-spelled print) or `en`. Those rest on `provenance-lock`, the tale-auditor agent and a native reviewer.

## Patch 3: `scripts/kiro-ready.mjs` checks, `.kiroignore` and the manifest (2026-11-17, owner-requested `.kiro` pass)

Changes, each made so the static readiness check can judge files added in the steering, agents, skills, MCP and workflow pass. No hook, fixture or hook test was edited.

1. **MCP rows.** The `mcp` check required every server's last argument to look like `@x.y.z`. That fails two correct entries: a hosted server with a `url` (no version exists) and a local binary (`semgrep mcp`). Now a `url` server passes when the URL is `https`, any header value is a `${ENV}` reference and `autoApprove` is empty (it reports "hosted, not pinnable"); a command that is not `npx`, `uvx`, `bunx` or `pipx` is reported `MANUAL` ("its version is the installed one") instead of FAIL; `npx` and `uvx` servers still need a pinned `@x.y.z`. Each row now also says enabled or disabled.
2. **Planned paths.** The `PLANNED` list (paths an implementation task will create, reported as `PLANNED`, not `FAIL`) gained: `public/data/tales`, `public/audio`, `scripts/verify-interfaces.mjs`, `scripts/compile-tales.mjs`, `scripts/check-pins.mjs`, `scripts/check-headers.mjs`, `scripts/smoke-url.mjs`, `scripts/gate.mjs`, `scripts/judge-facts.mjs`, `bin/deploy`, `docs/deploy-log.md`, `docs/review-packs`, `docs/gate-last-run.json` and `docs/kiro-writeup.md`. Each is named by a spec task or a skill and does not exist yet.
3. **`.kiroignore` created.** It is in the manifest's protected list (`EXTRA` in `manifest-lib.mjs`), so creating it made the tree differ from `manifest.lock`. The owner step ran: `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write` (printed `manifest written: 164 files`). `manifest.lock` now has a `.kiroignore` entry. `node .kiro/hooks/tests/run.mjs` after it: `1132/1132 checks passed.`

Evidence: after the change `node scripts/kiro-ready.mjs` prints `playwright`, `context7`, `cloudflare-docs` and `aws-docs` as PASS and `semgrep` as MANUAL. I did not run the old code against the new `mcp.json`; that the old check would have failed the `url` and `semgrep` entries is read from its source (the last argument has no `@x.y.z`), not observed.

## Patch 4: judge-facing docs and CI pass (2026-11-17)

**No hook, hook script, fixture, hook test, `.kiroignore` or `scripts/` file was edited in this pass.** Evidence: the pass wrote only `docs/devlog.md`, `docs/kiro-usage-log.md`, `docs/kiro-usage-tracker.md`, `docs/kiro-writeup.md`, `docs/kiro-parity-checklist.md`, `docs/HANDOVER.md`, this file and `.github/workflows/ci.yml`; `node .kiro/hooks/tests/run.mjs` printed `1132/1132 checks passed.` before and after, so `manifest.lock` did not need rewriting. The only effect on the checker is that three FAIL rows in `node scripts/kiro-ready.mjs` (`docs/kiro-parity-checklist.md`, `docs/kiro-usage-tracker.md`, "30 paths named") named files this pass created.

## Patch 5 (APPLIED 18 Nov 2026): `audio-label` guard for the narration pipeline (2026-11-18)

Owner action. The narration pass edited no hook, script, fixture, test, manifest or `.kiroignore`; this section is the exact patch to apply. Why: `provenance-lock` already blocks a beat whose `audio.src` is outside `audio/<slug>/`, but nothing checks that a beat's `kind` agrees with its file name (CORP-R5.3, CORP-R5.5, CORP-R5.6). A tale JSON that says `kind: "human"` over a `<nn>.spitch.opus` file would show the wrong badge, and a `kind: "spitch"` over a human `<nn>.opus` would label a person's recording as synthetic.

Rule (tale JSON writes only, same scope as `provenance-lock`): for every beat whose `audio` is not null, (1) `kind` is `human` or `spitch`; (2) `kind: "spitch"` needs `src` ending `.spitch.opus`, and `kind: "human"` needs `src` ending `.opus` but not `.spitch.opus`; (3) the file name number equals the beat number, two digits; (4) `src` is `audio/<slug>/<nn>...` of this tale.

Steps:

1. Add one line to `SCOPES` in `.kiro/hooks/scripts/guard-scopes.mjs`: `"audio-label": TALE_JSON,`. The runner and the gate read the guard list from `SCOPES` (`TREE_SCAN_GUARDS`), so nothing else registers it.
2. Create `.kiro/hooks/audio-label.json`: the same shape as `provenance-lock.json` with `"name": "audio-label"`, a description of the rule, `"command": "cd \"$(git rev-parse --show-toplevel)\" && node .kiro/hooks/scripts/audio-label.mjs || exit 2"`, `"timeout": 10`.
3. Create `.kiro/hooks/scripts/audio-label.mjs`:

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

4. Fixtures. Each starts with the line `// @target public/data/tales/18-dodo-magic-door.json`, as the `provenance-lock` fixtures do, then a minimal tale `{ "schemaVersion": 2, "id": "18-dodo-magic-door", "slug": "dodo-magic-door", "review": { "status": "retelling-draft", "by": null, "date": null, "needsNativeReview": true }, "provenanceLabel": "Modern Boko draft", "beats": [ B ] }` where B is one beat `{ "n": 1, "ha": "Ga ta nan.", "colonial1913": "Ga ta nan.", "sourcePage": "HA p. 1 · EN p. 2", "audio": A }` and A is:
   - `fixtures/audio-label/compliant/spitch-ok.json`: `{ "src": "audio/dodo-magic-door/01.spitch.opus", "kind": "spitch", "durationSec": 3 }`
   - `fixtures/audio-label/compliant/human-ok.json`: `{ "src": "audio/dodo-magic-door/01.opus", "kind": "human", "durationSec": 3 }`
   - `fixtures/audio-label/compliant/null-audio.json`: `null`
   - `fixtures/audio-label/violating/spitch-over-human-file.json`: `{ "src": "audio/dodo-magic-door/01.opus", "kind": "spitch", "durationSec": 3 }`
   - `fixtures/audio-label/violating/human-over-spitch-file.json`: `{ "src": "audio/dodo-magic-door/01.spitch.opus", "kind": "human", "durationSec": 3 }`
   - `fixtures/audio-label/violating/wrong-number.json`: `{ "src": "audio/dodo-magic-door/02.spitch.opus", "kind": "spitch", "durationSec": 3 }`
   - `fixtures/audio-label/violating/unknown-kind.json`: `{ "src": "audio/dodo-magic-door/01.spitch.opus", "kind": "synthetic", "durationSec": 3 }`
5. Apply the owner steps from "How an owner edits a protected file": `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`, then `node .kiro/hooks/tests/run.mjs` (expected: every new violating fixture blocks and every compliant fixture allows, for each write tool shape), then update the hook count in `.kiro/README.md`.

Licence note (D10, patch 8 done): this guard has no licence, permission or review-only branch and must never gain one. It also does not check `audio.voice`; the voice map (D17, `config/voices.json`) is checked by `scripts/tests/voice-map.test.mjs`, not by a hook.

Not verified: none of the above has been run. The script follows the pattern of `provenance-lock.mjs` (read on 18 Nov), but it has not been executed against the fixtures.

## Patch 6 (APPLIED 18 Nov 2026): dread-budget replacement of `fright-budget` and `silence-check` (owner decision D5, 2026-11-18)

Owner action (FRIGHT task 0.1). **Nothing under `.kiro/hooks` was edited to write this section.** The scripts, fixtures and registration below were written and run in a scratch copy of the repository under `/tmp` (a copy of the tree with its own `git init`, a fake `.env`, and `.kiro/hooks` as in the repo), never in the repository. Result there, with patches 6, 7 and 8 applied and `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write` run: `1308/1308 checks passed.` (the repo's current runner is 1132 checks; the new fixtures add 176 payload checks: 17 fright-budget and 5 silence-check fixtures x 8 shapes, and a few). Before patch 6 to 8 in the same scratch copy: `1125/1132` (the 7 failures are patch 7's subject).

### What the new rule is

Source: `.kiro/steering/fright-and-safety.md`, FRIGHT-R8 to R10, `docs/interfaces.md` sections 1.1 and 1.5. Per tale, `fright.events[]` of `{ beat, kind, score }` and `fright.budget` of `{ peakThreshold, maxPeaks, maxTotalScore, minRecoverySeconds, maxVibrationPulses }`; ceilings from `config/fright.json` `ceilings` (the file does not exist yet: the script falls back to 4, 3, 18, 8, 2, the D19 starting values in `docs/decisions.md` and the steering).

`fright-budget` blocks (each is one violation id, so an edit is blocked only for a problem it introduces):

| Rule | Check |
|---|---|
| shape | `schemaVersion: 2`; `fright.level` in `gentle`, `night`, `full-dark`, `nightmare` (`nightmare` is the id of the top level, decision D15); `dread[]` one value in [0,1] per beat; `silenceBefore[]` in 1..N; `events` and `budget` both present; no legacy `shock` key beside them |
| events | `beat` in 1..N; `kind` in sound, lamp, text, creature, clip, haptic; `score` an integer 1..5; at most the level's cap (gentle 0, night 3, full-dark 4, nightmare 5: FRIGHT-R9.2) |
| budget | the five numbers present; `maxPeaks`, `maxTotalScore`, `maxVibrationPulses` not above the ceiling; `peakThreshold` and `minRecoverySeconds` not below the ceiling (see open question 1) |
| totals | peaks (score >= `peakThreshold`) <= `maxPeaks`; sum of scores <= `maxTotalScore` |
| pacing | no peak in the first 20 percent of the beats (beat <= 0.2 N); no peak on the last beat; after a peak on beat p no event scoring 2 or more on beats p+1 and p+2 |
| haptics | at most `maxVibrationPulses` `haptic` events, and each is a peak (vibration only on a peak, FRIGHT-R11.1) |
| haSha256 | unchanged from the old rule |

`silence-check` blocks: every peak event's beat must be in `silenceBefore` (held silence before each peak, FRIGHT-R10.3); and the two old pacing rules are kept (a run of more than four beats of dread above 0.7 needs a silence inside it; dread 0.75 or more, or `seven-stones`, needs a non-empty `silenceBefore`).

**Legacy mode (deliberate).** A tale with neither `events` nor `budget` is judged by the old one-shock rule, because the runner's live check (`tests/run.mjs` section 9) feeds the pre-D5 mock `mocks/theater/data/tales/86-auta-da-dodo.json` (`fright.shock`) to both hooks and expects exit 0, and the existing old fixtures (`18-valid-budget.json`, `18-double-shock.json`, `18-relieved-dread.json`, `18-unrelieved-dread.json`) stay and keep passing. A tale with `events` and a `shock` key is blocked. Remove legacy mode (the `legacyShock` function and the `modern` branch) when the mock instance is migrated.

**Not enforced by a hook** (needs time or playback; the compiler, `verify-tales` and the stage carry it, FRIGHT-R8.5 and R8.6): `minRecoverySeconds` as seconds of reading time, the 900 ms silence length, the drop-not-queue rule, the once-per-read-through rule, and `maxIntensity`.

### Questions settled by the owner's delegation (18 Nov 2026)

1. **Direction of two ceilings: decided, D19.** `peakThreshold` and `minRecoverySeconds` are floors in the script (a tale may be stricter, never looser), as written below. A literal "never above" would let a tale make more events count as peaks or shorten recovery, which is the looser direction. `docs/interfaces.md` section 1.1 (the `DreadBudget` comment) now says the same. No script change.
2. **Level id: decided, D15.** The top level's id is `nightmare` (English "Nightmare", Hausa "tsoro"; the Hausa word is pending the Hausa reviewer's glance and does not block). The id is stable; only the label can change. Every former placeholder id in the scripts and fixtures below is already renamed `nightmare`.
3. **Static recovery is 2 beats**; the 8 seconds are checked at build and play time, not here.

### Steps

1. Replace `.kiro/hooks/scripts/fright-budget.mjs` with the file below, and `.kiro/hooks/scripts/silence-check.mjs` with the second file. They use only `guardText`, `SCOPES` and the `lib.mjs` already in the repo; no change to `lib.mjs` or `guard-scopes.mjs`.
2. Registration: `.kiro/hooks/fright-budget.json` and `.kiro/hooks/silence-check.json` keep the same name, trigger (`PreToolUse`), matcher, command and timeout; **only the `description` changes** (the runner needs a description of more than 20 characters). Full new files are below.
3. Fixtures: save `gen-fixtures.mjs` below as `/tmp/gen-fixtures.mjs` and run `node /tmp/gen-fixtures.mjs .kiro/hooks/fixtures`. It adds 4 compliant and 13 violating fixtures to `fixtures/fright-budget/` and 2 compliant and 3 violating to `fixtures/silence-check/`, each starting `// @target public/data/tales/18-dodo-magic-door.json`, each violating one rule only, with a correct `haSha256` (except the one that tests the mismatch). The four old fixtures are left in place. Do not delete anything.
4. `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`, then `node .kiro/hooks/tests/run.mjs`, then update the hook count and fixture counts in `.kiro/README.md`, and tick FRIGHT task 0.1 only with the runner output recorded here.

Fixtures written by the generator (violating, each blocked in all 8 payload shapes by the runner):

| File | Single violation |
|---|---|
| `fright-budget/violating/18-too-many-peaks.json` | 2 peaks, `maxPeaks` 1 |
| `18-over-total-score.json` | scores add to 11, `maxTotalScore` 8 |
| `18-no-recovery.json` | a score-3 event on beat 7, two beats after the peak on 5 |
| `18-peak-in-quiet-start.json` | peak on beat 2 of 10 |
| `18-peak-on-last-beat.json` | peak on beat 10 of 10 |
| `18-budget-above-ceiling.json` | `maxPeaks` 4 against ceiling 3 |
| `18-score-out-of-range.json` | score 6 |
| `18-score-over-level-cap.json` | score 4 at level `night` (cap 3) |
| `18-legacy-shock-with-events.json` | a `shock` key beside `events` |
| `18-events-without-budget.json` | `events` with no `budget` |
| `18-vibration-over-budget.json` | 3 haptic peaks, `maxVibrationPulses` 2 |
| `18-haptic-not-a-peak.json` | haptic event of score 3 |
| `18-sha-mismatch.json` | `haSha256` all zeros |
| `silence-check/violating/18-peak-without-silence.json` | peak on 5, `silenceBefore` empty (dread kept under 0.75 so only this rule fires) |
| `18-silence-on-wrong-beat.json` | peak on 5, silence on 4 |
| `18-one-peak-left-unsilenced.json` | peaks on 5 and 8, silence on 5 only |

Compliant: `fright-budget/compliant/18-dread-budget-monster.json` (3 peaks incl. one haptic, total 14), `18-dread-budget-one-peak.json`, `18-gentle-no-events.json`, `18-nightmare-top-level.json`; `silence-check/compliant/18-silence-before-each-peak.json`, `18-gentle-quiet.json`.

One generated fixture in full (all share this shape; `events`, `budget`, `silenceBefore` and `dread` differ):

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

#### `.kiro/hooks/scripts/fright-budget.mjs` (full content)

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

#### `.kiro/hooks/scripts/silence-check.mjs` (full content)

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

#### `.kiro/hooks/fright-budget.json` (full content)

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

#### `.kiro/hooks/silence-check.json` (full content)

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

#### `gen-fixtures.mjs` (full content; writes the fixtures above)

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

Verification done (scratch copy only): the fright and silence fixtures block (exit 2, with the `[hook] blocked` line) and allow (exit 0) in all 8 payload shapes; the live mock `86-auta-da-dodo.json` passes both hooks; the old fixtures still pass; the runner's "fixes a violation" edit still passes; the manifest check passes after `--write`. Not verified: that Kiro fires these hooks (see "Honest limits"), and `config/fright.json` ceilings (the file does not exist; defaults used).

## Patch 7 (APPLIED 18 Nov 2026; owner-only): `guard-secrets` NOT READY diagnosis and fix (2026-11-18)

### Symptom, reproduced

`node scripts/kiro-ready.mjs` (static mode; the command is in `docs/HANDOVER.md` and `scripts/kiro-ready.mjs`) prints, in the `hooks` group, `FAIL tests/run.mjs` with `FAIL guard-secrets violating env-file.txt` in six payload shapes (write (CLI), fs_write create, fs_write (IDE text), fsWrite, create_file, fsAppend; `strReplace` and `apply_patch` still pass), and the check is NOT READY. Running the runner in the scratch copy with a `.env` present reproduces exactly those 6 failures; with no `.env` present the fixture passes.

### Root cause 1 (the fixture failure): a real `.env` now exists on disk

`guard-secrets.mjs` calls `guardText`, which blocks only violations a write **introduces** (`blockOnNew(before, after)`). The path rule "writes a real .env file" is a violation id (`env-file`) that depends only on the target path, so it is present in the file's current state and in the new state alike. The owner created a real `.env` (with `SPITCH_API_KEY`) on 18 Nov 01:49; since then the "before" state of `.env` already has the `env-file` violation and the write is waved through as "already there". The fixture `violating/env-file.txt` targets `.env`, so it exits 0.

This is not only a test artefact. **While a real `.env` exists, an agent's `write` that overwrites it is allowed by the hook.** (Content secrets are still caught, and `no-secret-read` and `.kiroignore` still stop an agent reading it; but the overwrite rule is the one the fixture asserts.) Reproduced in scratch: same payload, no `.env` -> exit 2; `.env` present -> exit 0; with `TATSU_TREE_SCAN=1` (before ignored) -> exit 2. The real `.env` was not opened or printed to diagnose this; the scratch copy used a fake value.

Fix: the path rules are decided by path alone and must always apply; only content patterns use the before/after comparison. New `.kiro/hooks/scripts/guard-secrets.mjs` (full content; it needs nothing new from `lib.mjs`):

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

Result in scratch: all 6 `env-file.txt` failures gone; the other `guard-secrets` fixtures, the block-log test and the fail-closed tests unchanged. No fixture or test change is needed for this fix, and the fixtures are not edited.

### Root cause 2 (a second failure behind the first): a key-shaped literal in a shipped test

The runner's section 9 scans `scripts/` with `guard-secrets`. It reports `guard-secrets finds no secret in 109 shipped .kiro/docs/scripts files -> scripts/tests/narrate.test.mjs` (the `kiro-ready` line is cut off after the first three failures, so this second failure is not visible in its output; in the scratch run it is the 7th). Cause: line 15 of the new `scripts/tests/narrate.test.mjs` is a fake key in the form of an OpenAI-style `sk-` string, which the "secret-style API key (sk-...)" pattern matches. It is a test constant, not a secret. Fix (a test file, owner-only like every test): build the constant at run time so no key-shaped literal is in the file. Included in the diff of patch 8 below (`const KEY = ["sk", "x".repeat(24)].join("-");`); the 22 narrate tests pass with it.

Both fixes are needed for `kiro-ready` to stop saying NOT READY on the hooks group. After both, scratch: `1308/1308` with patches 6 to 8 (expected, not run separately: 1132/1132 with only patch 7 and the KEY line).

## Patch 8 (APPLIED 18 Nov 2026, in the working tree): remaining references to the removed Spitch licence gate (2026-11-18)

**Status: applied in the working tree (18 Nov 2026), verified by the final check.** Neither file is a hook, so no manifest rewrite is needed. The diffs below stay as the record of the change; do not apply them a second time. Proof check: `grep -n "readLicenceStatus\|NOT OBTAINED\|narration-review" scripts/narrate.mjs scripts/tests/narrate.test.mjs` prints nothing, and `node --test scripts/tests/narrate.test.mjs` passes. When the decisions step wrote this section (18 Nov 2026), the grep still printed the old lines (`scripts/narrate.mjs` 159 to 269, dated 02:31), so run the check before relying on it. **Consequence for patch 5:** its `audio-label` guard, and any later guard, fixture or checker, must not reintroduce a licence, permission or review-only check on Spitch output. It checks only that `kind` agrees with the file name, the beat number and the tale folder.

Grep on 18 Nov (`spitch-permission`, `licence gate`, `NOT OBTAINED`, `review-only`, `docs/licences`, `narration-review`) over `.kiro/hooks`, `scripts`, `.kiroignore`, `.github`, `.kiro/agents`, `.kiro/settings`, `contract`, `.gitignore`:

- **Hooks, hook scripts, fixtures, hook tests, `.kiroignore`, `.github`, `contract`, `.gitignore`: no reference.** Nothing to patch there.
- `.kiro/agents/narration-pipeline.json` prompt: already says "no licence gate exists (removed 17 Nov 2026 by owner decision)"; a statement, no dependency. No change.
- **`scripts/narrate.mjs` (a real contradiction):** it reads `docs/licences/spitch-permission.md` (`readLicenceStatus`), and with the file deleted the status is always `NOT OBTAINED`, so every real-provider run writes to `build/narration-review/<slug>/`, prints a `NOTICE: ... NOT OBTAINED` line and writes `licence: "NOT OBTAINED"` and `reviewOnly` into `manifest.json`. That is the opposite of decision D10 (real output belongs in `public/audio/<slug>/`). Tracked as task 4.11 of `corpus-and-tale-pipeline` and TATSU-SI-54; the narration step was told not to change `scripts/narrate.mjs` behaviour, so the change is a patch for the owner.
- **`scripts/tests/narrate.test.mjs`:** imports `readLicenceStatus`, writes `docs/licences/spitch-permission.md` into a temp root (lines 29 to 36) and has three tests of the gate (lines 236 to 271). The patch replaces the three with one test of the new behaviour.

Patch, as applied (unified diffs against the files as of 18 Nov; the one removed `KEY` line is redacted here so this document passes `guard-secrets`, so apply that hunk by hand; tested in scratch: `node --test scripts/tests/narrate.test.mjs` -> 20 pass, 0 fail; the count goes from 22 to 20 because three gate tests become one). `scripts/narrate.mjs`:

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

`scripts/tests/narrate.test.mjs` (includes the `KEY` fix of patch 7):

> Code block removed on 20 Nov 2026 to keep this file short. It is installed under `.kiro/hooks/` and is in git history (baseline commit `1d9e84d`).

Patch 8 is already applied (18 Nov 2026, orchestrator); the diffs above are history, not steps. The two files are not under the hook folder, so no manifest rewrite was needed for them; the manifest rewrite applies to patches 5, 6 and 7 only. After patches 6 and 7, `node scripts/kiro-ready.mjs` should report the `hooks` group passing; the remaining `references` FAIL rows are a separate matter.

## Index of owner-only changes

| Patch | Date | What | Files |
|---|---|---|---|
| 1 | 2026-11-17 | Hook trigger names in the readiness checker | `scripts/kiro-ready.mjs` |
| 2 | 2026-11-17 | Hook layer rebuilt: runner, 13 guards, process hooks, manifest; the 3 old rules fixed | `.kiro/hooks/**`, `scripts/kiro-ready.mjs`, `scripts/kiro-hook-smoke.sh`, `.gitignore` |
| 3 | 2026-11-17 | MCP rows, planned paths, `.kiroignore`, manifest rewrite | `scripts/kiro-ready.mjs`, `.kiroignore`, `.kiro/hooks/manifest.lock` |
| 4 | 2026-11-17 | No hook change; docs and CI only | see above |
| 5 | 2026-11-18 | PROPOSED, not applied: `audio-label` guard (audio kind agrees with file name) | `.kiro/hooks/audio-label.json`, `.kiro/hooks/scripts/audio-label.mjs`, `.kiro/hooks/scripts/guard-scopes.mjs`, fixtures, manifest |
| 6 | 2026-11-18 | PROPOSED, not applied: dread-budget replacement of `fright-budget` and `silence-check` (D5): scripts, 22 new fixtures (generator), registration descriptions | `.kiro/hooks/scripts/fright-budget.mjs`, `.kiro/hooks/scripts/silence-check.mjs`, `.kiro/hooks/fright-budget.json`, `.kiro/hooks/silence-check.json`, `.kiro/hooks/fixtures/{fright-budget,silence-check}/**`, manifest |
| 7 | 2026-11-18 | PROPOSED, not applied: `guard-secrets` path rules always enforced (a real `.env` on disk made the env-file fixture pass), and the `sk-` literal in `narrate.test.mjs` | `.kiro/hooks/scripts/guard-secrets.mjs`, `scripts/tests/narrate.test.mjs`, manifest |
| 8 | 2026-11-18 | **DONE 18 Nov 2026** (applied by the orchestrator, not an owner action): remove the licence-gate read from `narrate.mjs` and its tests (D10) | `scripts/narrate.mjs`, `scripts/tests/narrate.test.mjs` |
| 9 | 2026-11-20 | **APPLIED 20 Nov 2026** (owner, commit `02229fb`): `no-secret-read` stops matching prose (see the last section) | `.kiro/hooks/scripts/no-secret-read.mjs`, 11 new fixtures, `manifest.lock` |

## Open hook work (not built; owner decision)

1. `baby-witch-staging` and `contract-ids`, listed in `docs/interfaces.md` section 10. Neither has a script, fixture or test.
2. `scripts/bundle-budget.mjs` (the measured 200 KB reader JS gate) does not exist; the write-time `bundle-budget` hook only bans heavy dependencies.
3. `PostToolUse` was not used; whether a workspace hook file can use it is unverified (patch 1).
4. Live behaviour of every hook, `stop-gate`'s `decision: block` and `PostTaskExec` is unverified inside Kiro.

## How an owner edits a protected file after this run

1. Edit the file yourself, outside an agent session or with `TATSU_OWNER_EDIT=1` set for your own shell.
2. `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write`
3. `node .kiro/hooks/tests/run.mjs`, then add a patch section here.

An agent that edits a protected file is blocked by `protect-kiro` on the write tools; through the shell it may not be, and the next `stop-gate` or `post-task-verify` run fails on the manifest instead.

## Note: files that mention the removed Spitch licence gate (owner decision D10, 17 Nov 2026)

No hook, hook script, fixture or hook test names `docs/licences/spitch-permission*.md` (checked by grep on 17 Nov 2026). The two non-hook code files that did, `scripts/narrate.mjs` and `scripts/tests/narrate.test.mjs`, were changed by patch 8 (done 18 Nov 2026). Task 4.11 of `corpus-and-tale-pipeline` and TATSU-SI-54 track the verification. The files `docs/licences/spitch-permission.md` and `docs/licences/spitch-permission-request.md` were deleted.

## Patches 5, 6 and 7 APPLIED by the owner (18 Nov 2026)

The owner ran `TATSU_OWNER_EDIT=1 bash scripts/owner-apply-patches.sh --apply` in his own terminal in `~/projects/tatsuniya`. Output as pasted by the owner: 39 files copied (31 new, 7 changed, 1 unchanged, 0 stale); `manifest written: 195 files`; `1382/1382 checks passed. All hook checks passed.`; `kiro-ready`: `PASS 168 FAIL 0 MANUAL 3 PLANNED 12`, `READY`; `RESULT: PASS (patches 5 6 7 applied)`. The orchestrator re-ran `node scripts/kiro-ready.mjs` afterwards: same `PASS 168 FAIL 0`, `READY`. Effect: the dread-budget `fright-budget` and `silence-check` are live, `guard-secrets` enforces path rules always, `audio-label` is added; 23 hooks in 22 files, 14 fixture rule directories. Not verified: that any of these hooks fires inside a live Kiro session (no `blocks.jsonl` or `sessions.jsonl` yet).

---

## D22 check: no hook rule depends on the number of tales (18 Nov 2026)

Owner decision D22 (seven launch tales, three stretch) was checked against every hook script, registration and fixture by searching for "ten tales", "all ten", "ten locked", "10 tales", `candidates.json` and the three stretch ids. There were no hits. No patch is proposed and the owner-apply bundle (`docs/owner-patches/`, patches 5, 6 and 7) is unchanged; it has no slot for a patch 9 and none is needed. The catalogue equality is enforced by `scripts/tests/catalogue.test.mjs`.


---

## Patch 9, APPLIED 20 Nov 2026 (owner): `no-secret-read` stops blocking prose

**Evidence for the change.** `.kiro/hooks/logs/blocks.jsonl` had three `no-secret-read` blocks on 20 Nov 2026 for shell commands that only contained the words ".env files" inside a script or a diagnostic. Nothing was read.

**Change as built.** The quoted words of an `echo` or `printf` statement (single quotes, or double quotes without `$` or a backtick) and the body of a quoted-delimiter heredoc written by `cat >` or `tee` are not matched, unless a line of the heredoc body starts a reader command and names a secret path. Heredocs fed to an interpreter, `bash -c "..."`, `echo "$(cat ...)"` and every earlier violating fixture are still blocked. Honest limit: it stays a text check; a script written by `cat > run.sh <<'E'` and run later is not caught unless its body names a reader and a secret path on one line. Eleven fixtures were added (seven violating, four compliant).

**Result.** The first apply on 20 Nov 2026 failed and rolled back: `1315/1450 checks passed. 135 hook check(s) failed.` The apply script had run the hook runner with `TATSU_OWNER_EDIT=1` still exported, which makes `protect-kiro` let every protected write through (134 of its must-block fixtures failed, plus 1 manifest check). Reproduced in a sandbox copy of the repo with the real hooks untouched; with the switch unset the same tree passed `1450/1450`. The apply script was fixed (the switch is kept only for `manifest.mjs --write`), the owner applied it again, and the checkpoint commit `02229fb` holds the result. Verified afterwards by the assistant, not pasted by the owner: the installed script equals the bundle, `manifest ok: 209 protected files match`, the hook runner printed `1450/1450 checks passed.`, and `git status` was clean. The owner's raw apply output is not recorded here.

**Bundle.** The patch files, the apply script and their tests were removed from the working tree on 20 Nov 2026 (cleanup). They are in git history: `git show 02229fb:docs/owner-patches/patch-9/README.md`.

---

## Changes to owner-only files made outside this record (reported 21 Nov 2026)

Reported by the Antigravity session (a tool without Kiro hooks) in answer to review questions; git cannot confirm the first item, because these files first appear in the baseline commit `1d9e84d`.

1. **19 Nov 2026, about 01:41 to 01:42 (reported).** `.kiro/hooks/scripts/audio-label.mjs`, `.kiro/hooks/scripts/no-external-requests.mjs`, three fixtures under `.kiro/hooks/fixtures/audio-label/`, and `manifest.lock` regenerated with `TATSU_OWNER_EDIT=1`, said to be with the owner's approval (reason: D26, audio kind `synthetic` with `spitch` kept as a legacy alias). This file has no patch section for it. The files on disk are consistent: on 21 Nov the hook runner printed `1450/1450 checks passed.` and `manifest.mjs --check` said `manifest ok: 209 protected files match`. **Owner: confirm this change and say whether to add a patch entry describing it.**
2. **21 Nov 2026 (reported).** The same session ran `TATSU_OWNER_EDIT=1 node .kiro/hooks/scripts/manifest.mjs --write` after editing files under `powers/` and `scripts/tests/`, which are not protected, so it was not needed. `manifest.lock` did not change.

**Rule, restated.** An agent in any tool never sets `TATSU_OWNER_EDIT` and never refreshes the manifest. If a protected file has to change, the change is written out in this file and the owner applies it by hand (patch 9 was applied that way).

**Owner follow-up, relayed in chat on 22 Nov 2026.** The owner has told the Antigravity session never to set `TATSU_OWNER_EDIT=1` and never to refresh `manifest.lock`. Item 1 above (the 19 Nov hook edits) is still unconfirmed by the owner.

---

## Patch 10, APPLIED 22 Nov 2026 (owner): `bundle-budget` scans all `dependencies` blocks

Once a real `package.json` existed in S1, `fsAppend` concatenated the violating `gsap` fixture onto the clean `package.json`, and single `.match()` only inspected the first block (`1449/1450`). Replaced with global `.matchAll(.../gs)` by the owner (Jamal) in his own shell on 22 Nov 2026 using the Antigravity-prepared command, and `manifest.lock` refreshed (`209` protected files match); `hook-tests` 1450/1450, `npm run verify` 9 passed, 0 failed, 3 skipped (`verify-interfaces`, `verify-tales`, `bundle-budget`).

**Owner confirmation (22 Nov 2026):** Owner confirms applying Patch 10 and refreshing `manifest.lock` in his own shell, and confirms keeping the 19 Nov hook edits in item 1 (`audio-label.mjs`, `no-external-requests.mjs`, fixtures, `manifest.lock`).
