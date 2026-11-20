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

## Patch 5 (PROPOSED, not applied): `audio-label` guard for the narration pipeline (2026-11-18)

Owner action. The narration pass edited no hook, script, fixture, test, manifest or `.kiroignore`; this section is the exact patch to apply. Why: `provenance-lock` already blocks a beat whose `audio.src` is outside `audio/<slug>/`, but nothing checks that a beat's `kind` agrees with its file name (CORP-R5.3, CORP-R5.5, CORP-R5.6). A tale JSON that says `kind: "human"` over a `<nn>.spitch.opus` file would show the wrong badge, and a `kind: "spitch"` over a human `<nn>.opus` would label a person's recording as synthetic.

Rule (tale JSON writes only, same scope as `provenance-lock`): for every beat whose `audio` is not null, (1) `kind` is `human` or `spitch`; (2) `kind: "spitch"` needs `src` ending `.spitch.opus`, and `kind: "human"` needs `src` ending `.opus` but not `.spitch.opus`; (3) the file name number equals the beat number, two digits; (4) `src` is `audio/<slug>/<nn>...` of this tale.

Steps:

1. Add one line to `SCOPES` in `.kiro/hooks/scripts/guard-scopes.mjs`: `"audio-label": TALE_JSON,`. The runner and the gate read the guard list from `SCOPES` (`TREE_SCAN_GUARDS`), so nothing else registers it.
2. Create `.kiro/hooks/audio-label.json`: the same shape as `provenance-lock.json` with `"name": "audio-label"`, a description of the rule, `"command": "cd \"$(git rev-parse --show-toplevel)\" && node .kiro/hooks/scripts/audio-label.mjs || exit 2"`, `"timeout": 10`.
3. Create `.kiro/hooks/scripts/audio-label.mjs`:

```js
import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * audio-label (PreToolUse, tale JSON). A beat's audio label must agree with its file:
 *  kind "spitch" <-> src ends .spitch.opus; kind "human" <-> src ends .opus (not .spitch.opus);
 *  the two-digit number in the name is the beat number; the folder is audio/<slug>/ of this tale.
 */
const HOOK = "audio-label";
const slugOf = (t) => String(t.slug || String(t.id || "").replace(/^\d+-/, ""));

function violations(text) {
  let tale;
  try { tale = JSON.parse(text); } catch { return []; }
  if (!tale || typeof tale !== "object" || Array.isArray(tale)) return [];
  const out = [];
  const slug = slugOf(tale);
  for (const [i, b] of (Array.isArray(tale.beats) ? tale.beats : []).entries()) {
    const a = b?.audio;
    if (a === null || a === undefined) continue;
    const n = b?.n ?? i + 1;
    const v = (id, msg) => out.push({ id: `${id}.${n}`, msg: `beat ${n} ${msg}` });
    if (typeof a !== "object" || typeof a.src !== "string") { v("shape", "audio must be null or { src, kind, durationSec }"); continue; }
    if (a.kind !== "human" && a.kind !== "spitch") { v("kind", `audio.kind "${a.kind}" must be "human" or "spitch"`); continue; }
    const m = a.src.replace(/^\.?\/?(?:public\/)?/, "").match(/^audio\/([^/]+)\/(\d{2})(\.spitch)?\.opus$/);
    if (!m) { v("name", `audio.src "${a.src}" must be audio/${slug}/<nn>.opus or <nn>.spitch.opus`); continue; }
    if (m[1] !== slug) v("slug", `audio.src "${a.src}" is not under audio/${slug}/`);
    if (Number(m[2]) !== Number(n)) v("number", `audio.src "${a.src}" carries ${m[2]} but the beat is ${String(n).padStart(2, "0")}`);
    if (a.kind === "spitch" && !m[3]) v("label.spitch", `kind "spitch" over a human file name ${a.src}: a person's recording must not be labelled synthetic`);
    if (a.kind === "human" && m[3]) v("label.human", `kind "human" over a synthetic file name ${a.src}: synthetic audio must be labelled "synthetic voice (Spitch)"`);
  }
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
```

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

## Patch 6 (PROPOSED, not applied): dread-budget replacement of `fright-budget` and `silence-check` (owner decision D5, 2026-11-18)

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

```json
// @target public/data/tales/18-dodo-magic-door.json
{
  "schemaVersion": 2,
  "id": "18-dodo-magic-door",
  "review": {
    "status": "retelling-draft",
    "by": null,
    "date": null,
    "haSha256": "7407c1e271ec829a903a4873a3c988ddcc53fa8772c32a4c697c6555b3abff00",
    "needsNativeReview": true
  },
  "fright": {
    "level": "full-dark",
    "dread": [
      0.1,
      0.2,
      0.3,
      0.4,
      0.6,
      0.3,
      0.2,
      0.6,
      0.3,
      0.1
    ],
    "silenceBefore": [],
    "interactive": null,
    "events": [
      {
        "beat": 5,
        "kind": "creature",
        "score": 4
      }
    ],
    "budget": {
      "peakThreshold": 4,
      "maxPeaks": 3,
      "maxTotalScore": 18,
      "minRecoverySeconds": 8,
      "maxVibrationPulses": 2
    }
  },
  "beats": [
    {
      "n": 1,
      "ha": "Ga ta nan."
    },
    {
      "n": 2,
      "ha": "Ga ta nan ku."
    },
    {
      "n": 3,
      "ha": "Sai Dodo ya ce."
    },
    {
      "n": 4,
      "ha": "Ka bude kofa."
    },
    {
      "n": 5,
      "ha": "Ya zo kusa."
    },
    {
      "n": 6,
      "ha": "Ya tafi."
    },
    {
      "n": 7,
      "ha": "Ya dawo."
    },
    {
      "n": 8,
      "ha": "Ya tsaya a bakin kofa."
    },
    {
      "n": 9,
      "ha": "Gari ya waye."
    },
    {
      "n": 10,
      "ha": "Kunkuru ya tsira."
    }
  ]
}
```

#### `.kiro/hooks/scripts/fright-budget.mjs` (full content)

```js
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * fright-budget (PreToolUse, tale JSON). Enforces the per-tale DREAD BUDGET of owner decision D5
 * (.kiro/specs/fright-engine FRIGHT-R8, R9; docs/interfaces.md section 1.1 `fright`, section 1.5 `config/fright.json`).
 * It replaces the old one-shock rule.
 *
 * A tale JSON has `fright.events[]` ({ beat, kind, score }) and `fright.budget`
 * ({ peakThreshold, maxPeaks, maxTotalScore, minRecoverySeconds, maxVibrationPulses }).
 * Checked here (everything that can be judged from the file alone):
 *   shape        schemaVersion 2; level in gentle|night|full-dark|nightmare; dread[] one value in [0,1] per beat;
 *                silenceBefore[] in 1..N; events and budget both present; no legacy `shock` next to them;
 *   events       beat in 1..N, kind in the closed list, score an integer 1..5, at most the level's score cap
 *                (gentle 0, night 3, full-dark 4, nightmare 5);
 *   budget       numbers present and within the ceilings of config/fright.json (built-in proposal if absent);
 *   peaks        count of events with score >= peakThreshold <= maxPeaks; sum of scores <= maxTotalScore;
 *   quiet start  no peak in the first 20 percent of the beats; quiet close: no peak on the last beat;
 *   recovery     after a peak on beat p, no event scoring 2 or more on beats p+1 and p+2;
 *   haptics      at most maxVibrationPulses `haptic` events, each one a peak;
 *   review.haSha256 equals the SHA-256 of beats[].ha (unchanged from the old rule).
 * NOT checked here (needs reading time or playback): `minRecoverySeconds` in seconds, silence before each peak
 * (silence-check), and the per-session drop rule. The compiler, verify-tales and the stage check those.
 *
 * LEGACY MODE: a tale with neither `events` nor `budget` is judged by the old rule (at most one `fright.shock`),
 * so the pre-D5 mock instance (mocks/theater/data/tales/86-auta-da-dodo.json) still passes. Remove this mode
 * when that instance is migrated.
 */
const HOOK = "fright-budget";
const LEVELS = ["gentle", "night", "full-dark", "nightmare"];
const CAP = { gentle: 0, night: 3, "full-dark": 4, nightmare: 5 };
const KINDS = ["sound", "lamp", "text", "creature", "clip", "haptic"];
const DEFAULT_CEILINGS = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };

/** Site ceilings: config/fright.json `ceilings` if present and readable, else the D19 starting values (docs/decisions.md). */
function ceilings() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "config/fright.json"), "utf8"));
    return { ...DEFAULT_CEILINGS, ...(cfg && typeof cfg.ceilings === "object" ? cfg.ceilings : {}) };
  } catch {
    return DEFAULT_CEILINGS;
  }
}

const isInt = (x) => Number.isInteger(x);
const isNum = (x) => typeof x === "number" && Number.isFinite(x);

function legacyShock(fright, n, v) {
  const s = fright.shock;
  if (s === null || s === undefined) return;
  if (typeof s !== "object" || Array.isArray(s)) return v("shock.type", "fright.shock must be a single object or null");
  if (s.once === false) v("shock.once", "fright.shock.once must be true (legacy tale: at most one shock)");
  if (s.count !== undefined && (typeof s.count !== "number" || s.count < 0 || s.count > 1)) {
    v("shock.count", `fright.shock.count (${s.count}) exceeds the legacy budget of 1`);
  }
  if (s.once !== true && s.count !== 1 && s.once !== false) v("shock.declare", "fright.shock must declare once: true or count: 1");
  if (!isInt(s.beat) || s.beat < 1 || s.beat > n) v("shock.beat", `fright.shock.beat (${s.beat}) is out of range 1..${n}`);
}

function budgetViolations(fright, n, v) {
  const { events, budget } = fright;
  if (Object.hasOwn(fright, "shock")) v("shock.key", "fright.shock is the pre-dread-budget field and must not appear beside events and budget");
  if (!Array.isArray(events)) v("events.type", "fright.events must be an array");
  if (!budget || typeof budget !== "object" || Array.isArray(budget)) {
    v("budget.type", "fright.budget must be an object { peakThreshold, maxPeaks, maxTotalScore, minRecoverySeconds, maxVibrationPulses }");
  }
  if (!Array.isArray(events) || !budget || typeof budget !== "object" || Array.isArray(budget)) return;

  const ceil = ceilings();
  const ints = ["peakThreshold", "maxPeaks", "maxTotalScore", "maxVibrationPulses"];
  let budgetOk = true;
  for (const k of ints) {
    if (!isInt(budget[k]) || budget[k] < 0) { v(`budget.${k}`, `fright.budget.${k} must be a non-negative integer`); budgetOk = false; }
  }
  if (!isNum(budget.minRecoverySeconds) || budget.minRecoverySeconds < 0) {
    v("budget.minRecoverySeconds", "fright.budget.minRecoverySeconds must be a non-negative number");
    budgetOk = false;
  }
  if (isInt(budget.peakThreshold) && (budget.peakThreshold < 1 || budget.peakThreshold > 5)) {
    v("budget.peakThreshold.range", `fright.budget.peakThreshold (${budget.peakThreshold}) must be 1..5`);
    budgetOk = false;
  }
  if (budgetOk) {
    // Upper ceilings: counts and totals. Floors: a tale may be stricter, never looser, on the threshold and the recovery time.
    for (const k of ["maxPeaks", "maxTotalScore", "maxVibrationPulses"]) {
      if (budget[k] > ceil[k]) v(`ceiling.${k}`, `fright.budget.${k} (${budget[k]}) is above the site ceiling ${ceil[k]} in config/fright.json`);
    }
    if (budget.peakThreshold < ceil.peakThreshold) v("ceiling.peakThreshold", `fright.budget.peakThreshold (${budget.peakThreshold}) is below the site minimum ${ceil.peakThreshold}`);
    if (budget.minRecoverySeconds < ceil.minRecoverySeconds) v("ceiling.minRecoverySeconds", `fright.budget.minRecoverySeconds (${budget.minRecoverySeconds}) is below the site minimum ${ceil.minRecoverySeconds}`);
  }

  const cap = CAP[fright.level];
  const good = [];
  events.forEach((e, i) => {
    const at = `fright.events[${i}]`;
    let ok = true;
    if (!e || typeof e !== "object" || Array.isArray(e)) return v(`event.${i}`, `${at} must be { beat, kind, score }`);
    if (!isInt(e.beat) || e.beat < 1 || e.beat > n) { v(`event.${i}.beat`, `${at}.beat (${e.beat}) is out of range 1..${n}`); ok = false; }
    if (!KINDS.includes(e.kind)) { v(`event.${i}.kind`, `${at}.kind "${e.kind}" must be one of ${KINDS.join(", ")}`); ok = false; }
    if (!isInt(e.score) || e.score < 1 || e.score > 5) { v(`event.${i}.score`, `${at}.score (${e.score}) must be an integer 1..5`); ok = false; }
    else if (cap !== undefined && e.score > cap) { v(`event.${i}.cap`, `${at}.score (${e.score}) is above the cap ${cap} of level "${fright.level}"`); }
    if (ok) good.push(e);
  });
  if (!budgetOk) return;

  const peaks = good.filter((e) => e.score >= budget.peakThreshold);
  if (peaks.length > budget.maxPeaks) v("peaks", `${peaks.length} peaks (score >= ${budget.peakThreshold}) exceed fright.budget.maxPeaks ${budget.maxPeaks}`);
  const total = good.reduce((s, e) => s + e.score, 0);
  if (total > budget.maxTotalScore) v("total", `the event scores add up to ${total}, above fright.budget.maxTotalScore ${budget.maxTotalScore}`);
  for (const p of peaks) {
    if (p.beat <= 0.2 * n) v(`quiet-start.${p.beat}`, `a peak on beat ${p.beat} falls in the first 20 percent of ${n} beats`);
    if (p.beat === n) v("quiet-close", `a peak on the last beat (${n}): the closing beat must be quiet`);
    const loud = good.filter((e) => e.beat > p.beat && e.beat <= p.beat + 2 && e.score >= 2);
    if (loud.length) v(`recovery.${p.beat}`, `beat(s) ${[...new Set(loud.map((e) => e.beat))].join(", ")} carry an event scoring 2 or more within 2 beats after the peak on beat ${p.beat}`);
  }
  const haptics = good.filter((e) => e.kind === "haptic");
  if (haptics.length > budget.maxVibrationPulses) v("haptic.count", `${haptics.length} haptic events exceed fright.budget.maxVibrationPulses ${budget.maxVibrationPulses}`);
  for (const h of haptics) if (h.score < budget.peakThreshold) v(`haptic.peak.${h.beat}`, `the haptic event on beat ${h.beat} (score ${h.score}) is not a peak: vibration is allowed only on a peak`);
}

function violations(text) {
  const t = text.trim();
  if (!t.startsWith("{")) return fragmentViolations(t);
  let tale;
  try {
    tale = JSON.parse(t);
  } catch (err) {
    return [{ id: "json", msg: `is not valid JSON: ${err.message}` }];
  }
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  if (!tale || typeof tale !== "object" || Array.isArray(tale)) return [{ id: "not-object", msg: "is not a JSON object" }];
  if (tale.schemaVersion !== 2) v("schema", "must declare schemaVersion: 2");
  const beats = Array.isArray(tale.beats) ? tale.beats : null;
  if (!beats || beats.length === 0) v("beats", "must contain a non-empty beats[] array");
  const n = beats ? beats.length : 0;

  const fright = tale.fright;
  if (!fright || typeof fright !== "object") {
    v("fright", "is missing required fright block");
    return out;
  }
  if (!LEVELS.includes(fright.level)) v("level", `has invalid fright.level "${fright.level}" (expected ${LEVELS.join(", ")})`);
  if (!Array.isArray(fright.dread) || fright.dread.length !== n) v("dread.length", `fright.dread length (${fright.dread?.length}) must equal beats.length (${n})`);
  (Array.isArray(fright.dread) ? fright.dread : []).forEach((d, i) => {
    if (!isNum(d) || d < 0 || d > 1) v(`dread.${i}`, `fright.dread[${i}] = ${d} is outside [0, 1]`);
  });
  if (!Array.isArray(fright.silenceBefore)) {
    v("silence", "fright.silenceBefore must be an array of beat numbers");
  } else {
    for (const b of fright.silenceBefore) if (!isInt(b) || b < 1 || b > n) v(`silence.${b}`, `fright.silenceBefore beat ${b} is out of range 1..${n}`);
  }

  const modern = fright.events !== undefined || fright.budget !== undefined;
  if (modern) {
    if (fright.events === undefined) v("events.missing", "fright.budget is declared without fright.events");
    if (fright.budget === undefined) v("budget.missing", "fright.events is declared without fright.budget");
    budgetViolations(fright, n, v);
  } else {
    if (fright.level === "nightmare") v("nightmare.legacy", 'fright.level "nightmare" needs fright.events and fright.budget');
    legacyShock(fright, n, v);
  }

  if (beats) {
    const expected = crypto.createHash("sha256").update(beats.map((b) => String(b?.ha || "").trim()).join("\n"), "utf8").digest("hex");
    const got = tale.review?.haSha256;
    if (typeof got !== "string" || !/^[a-f0-9]{64}$/.test(got)) v("sha.format", "review.haSha256 must be a 64-character hex SHA-256 digest");
    else if (got !== expected) v("sha.match", `review.haSha256 (${got}) does not match beats[].ha SHA-256 (${expected})`);
  }
  return out;
}

/** A partial snippet (patch hunk, edit to a file not on disk): only what is visible in the snippet can be judged. */
function fragmentViolations(t) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  if (/"level"\s*:\s*"(?!(?:gentle|night|full-dark|nightmare)")[^"]*"/.test(t)) v("level", `sets an invalid fright.level (must be ${LEVELS.join(", ")})`);
  for (const m of t.matchAll(/"score"\s*:\s*(-?\d+(?:\.\d+)?)/g)) {
    const s = Number(m[1]);
    if (!Number.isInteger(s) || s < 1 || s > 5) v(`score:${m[1]}`, `has a scare event score ${m[1]} outside the integers 1..5`);
  }
  if (/"once"\s*:\s*false/.test(t)) v("shock.once", "fright.shock.once must be true (legacy tale: at most one shock)");
  if (/"count"\s*:\s*(?:[2-9]|\d{2,}|-\d+)/.test(t) && /"shock"/.test(t)) v("shock.count", "exceeds the legacy shock count of 1");
  const dread = t.match(/"dread"\s*:\s*\[([^\]]*)\]/s);
  if (dread && dread[1].split(",").map((s) => s.trim()).filter(Boolean).map(Number).some((x) => !Number.isFinite(x) || x < 0 || x > 1)) {
    v("dread.range", "has a fright.dread value outside [0, 1]");
  }
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
```

#### `.kiro/hooks/scripts/silence-check.mjs` (full content)

```js
import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * silence-check (PreToolUse, tale JSON). Held silence around the dread budget of owner decision D5
 * (FRIGHT-R1.2, FRIGHT-R10.3, FRIGHT-R8.3; docs/interfaces.md section 1 `fright`).
 *   1. Every PEAK (a `fright.events[]` entry with score >= fright.budget.peakThreshold, default 4 when no budget)
 *      needs its beat in `fright.silenceBefore`: the held silence before each peak.
 *   2. A run of more than four consecutive beats with dread above 0.7 needs a `silenceBefore` beat inside the run
 *      (kept from the old rule: sustained dread without a pause is not pacing).
 *   3. A tale that reaches dread 0.75 or more, or uses "seven-stones", needs a non-empty `silenceBefore`
 *      (kept; for a tale with events rule 1 is the sharper test, for a legacy tale this is the whole rule).
 * The silence length in milliseconds (900) and `minRecoverySeconds` are playback matters: the stage and the
 * compiler check them. fright-budget checks the shape and the budget; this hook never repeats those checks, and
 * ignores events it cannot read.
 */
const HOOK = "silence-check";
const isInt = Number.isInteger;

function silenceViolations(fright) {
  const out = [];
  const { dread, silenceBefore, interactive } = fright;
  if (!Array.isArray(dread) || !Array.isArray(silenceBefore)) {
    out.push({ id: "arrays", msg: `must define fright.dread[] and fright.silenceBefore[] arrays` });
    return out;
  }

  // Rule 1: a held silence before each peak.
  if (Array.isArray(fright.events)) {
    const threshold = isInt(fright.budget?.peakThreshold) ? fright.budget.peakThreshold : 4;
    const silent = new Set(silenceBefore);
    const missing = new Set();
    for (const e of fright.events) {
      if (e && isInt(e.beat) && isInt(e.score) && e.score >= threshold && !silent.has(e.beat)) missing.add(e.beat);
    }
    for (const b of [...missing].sort((a, c) => a - c)) {
      out.push({ id: `peak-silence.${b}`, msg: `has a peak on beat ${b} with no silence held before it (add ${b} to fright.silenceBefore)` });
    }
  }

  // Rule 2: any consecutive run of dread > 0.7 longer than 4 beats must contain a beat in silenceBefore.
  let runStart = -1;
  let runLen = 0;
  for (let i = 0; i <= dread.length; i++) {
    const val = i < dread.length ? dread[i] : 0;
    if (val > 0.7) {
      if (runStart === -1) runStart = i;
      runLen++;
    } else {
      if (runLen > 4) {
        const hasSilenceInRun = silenceBefore.some((b) => b >= runStart + 1 && b <= runStart + runLen);
        if (!hasSilenceInRun) {
          out.push({
            id: `run:${runStart + 1}-${runStart + runLen}`,
            msg: `has ${runLen} consecutive beats (beats ${runStart + 1}..${runStart + runLen}) with dread > 0.7 without a silenceBefore pause`,
          });
        }
      }
      runStart = -1;
      runLen = 0;
    }
  }

  // Rule 3: peak dread >= 0.75 or seven-stones needs at least one silenceBefore beat.
  const maxDread = dread.reduce((m, x) => Math.max(m, typeof x === "number" ? x : 0), 0);
  if ((maxDread >= 0.75 || interactive === "seven-stones") && silenceBefore.length === 0) {
    out.push({ id: "peak", msg: `reaches peak dread ${maxDread} (or uses seven-stones) with an empty fright.silenceBefore[]` });
  }
  return out;
}

function violations(text, targetPath) {
  const t = text.trim();
  if (!t.startsWith("{")) {
    // A partial snippet holding both arrays can still be judged; anything else is left to the whole-file check.
    const d = t.match(/"dread"\s*:\s*\[([^\]]*)\]/s);
    const s = t.match(/"silenceBefore"\s*:\s*\[([^\]]*)\]/s);
    if (!d || !s) return [];
    const nums = (m) => m[1].split(",").map((x) => x.trim()).filter(Boolean).map(Number);
    return silenceViolations({ dread: nums(d), silenceBefore: nums(s) });
  }
  let tale;
  try {
    tale = JSON.parse(t);
  } catch {
    return []; // fright-budget reports invalid JSON
  }
  const f = tale?.fright;
  if (!f || typeof f !== "object") return [{ id: "fright", msg: "is missing required fright block" }];
  return silenceViolations(f);
}

guardText(HOOK, SCOPES[HOOK], violations);
```

#### `.kiro/hooks/fright-budget.json` (full content)

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "fright-budget",
      "description": "Tale JSON: the per-tale dread budget (fright.events and fright.budget): peaks and total score within the declared budget and the config/fright.json ceilings, no peak in the first 20 percent or the last beat, 2 quiet beats after a peak, haptics only on peaks, scores within the level cap; also dread in [0,1], silenceBefore in range, haSha256 of beats[].ha. A tale with neither events nor budget is judged by the old one-shock rule. Blocks a write that introduces a violation.",
      "trigger": "PreToolUse",
      "matcher": "write|fs_write|fsWrite|create_file|str_replace|strReplace|fs_append|fsAppend|edit_file|apply_patch",
      "action": {
        "type": "command",
        "command": "cd \"$(git rev-parse --show-toplevel)\" && node .kiro/hooks/scripts/fright-budget.mjs || exit 2"
      },
      "timeout": 10
    }
  ]
}
```

#### `.kiro/hooks/silence-check.json` (full content)

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "silence-check",
      "description": "Tale JSON: every peak event (score at or above the budget's peakThreshold) needs its beat in fright.silenceBefore; more than four consecutive beats with dread above 0.7 need a silenceBefore beat inside the run; a tale peaking at 0.75 dread or more (or using seven-stones) needs a non-empty silenceBefore. Blocks a write that introduces a violation.",
      "trigger": "PreToolUse",
      "matcher": "write|fs_write|fsWrite|create_file|str_replace|strReplace|fs_append|fsAppend|edit_file|apply_patch",
      "action": {
        "type": "command",
        "command": "cd \"$(git rev-parse --show-toplevel)\" && node .kiro/hooks/scripts/silence-check.mjs || exit 2"
      },
      "timeout": 10
    }
  ]
}
```

#### `gen-fixtures.mjs` (full content; writes the fixtures above)

```js
// Generates the proposed fright-budget and silence-check fixtures: node gen-fixtures.mjs <fixtures-dir>
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] || "/tmp/proposed/fixtures"); // owner: pass .kiro/hooks/fixtures
const TARGET = "public/data/tales/18-dodo-magic-door.json";
const HA = ["Ga ta nan.", "Ga ta nan ku.", "Sai Dodo ya ce.", "Ka bude kofa.", "Ya zo kusa.", "Ya tafi.", "Ya dawo.", "Ya tsaya a bakin kofa.", "Gari ya waye.", "Kunkuru ya tsira."];
const N = HA.length;
const sha = (a) => crypto.createHash("sha256").update(a.map((s) => s.trim()).join("\n"), "utf8").digest("hex");
const B = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };
const ONE = { peakThreshold: 4, maxPeaks: 1, maxTotalScore: 8, minRecoverySeconds: 8, maxVibrationPulses: 2 };
const DREAD = [0.1, 0.2, 0.3, 0.5, 0.8, 0.3, 0.2, 0.85, 0.3, 0.1];
const LOWDREAD = [0.1, 0.2, 0.3, 0.4, 0.6, 0.3, 0.2, 0.6, 0.3, 0.1]; // stays under 0.75, so only the peak-silence rule can fire

function tale({ level = "full-dark", dread = DREAD, silenceBefore = [5, 8], events, budget = B, shock, haSha = sha(HA), noBudget = false }) {
  const fright = { level, dread, silenceBefore, interactive: null };
  if (shock) fright.shock = shock;
  if (events) fright.events = events;
  if (!noBudget && budget) fright.budget = budget;
  return {
    schemaVersion: 2,
    id: "18-dodo-magic-door",
    review: { status: "retelling-draft", by: null, date: null, haSha256: haSha, needsNativeReview: true },
    fright,
    beats: HA.map((ha, i) => ({ n: i + 1, ha })),
  };
}
const ev = (beat, kind, score) => ({ beat, kind, score });

function put(hook, kind, name, t) {
  const dir = path.join(out, hook, kind);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), `// @target ${TARGET}\n${JSON.stringify(t, null, 2)}\n`);
}

// ---------- fright-budget
const FB = (kind, name, t) => put("fright-budget", kind, name, t);
FB("compliant", "18-dread-budget-monster.json", tale({ events: [ev(3, "sound", 2), ev(5, "creature", 4), ev(8, "lamp", 4), ev(8, "haptic", 4)] }));
FB("compliant", "18-dread-budget-one-peak.json", tale({ budget: ONE, silenceBefore: [6], events: [ev(4, "sound", 2), ev(6, "creature", 4)] }));
FB("compliant", "18-gentle-no-events.json", tale({ level: "gentle", dread: LOWDREAD, silenceBefore: [], budget: ONE, events: [] }));
FB("compliant", "18-nightmare-top-level.json", tale({ level: "nightmare", events: [ev(5, "creature", 5), ev(8, "sound", 5)] }));

FB("violating", "18-too-many-peaks.json", tale({ budget: ONE, events: [ev(5, "creature", 4), ev(8, "lamp", 4)] }));
FB("violating", "18-over-total-score.json", tale({ budget: { ...B, maxTotalScore: 8 }, events: [ev(3, "sound", 3), ev(5, "creature", 4), ev(8, "lamp", 4)] }));
FB("violating", "18-no-recovery.json", tale({ events: [ev(5, "creature", 4), ev(7, "lamp", 3)] }));
FB("violating", "18-peak-in-quiet-start.json", tale({ events: [ev(2, "creature", 4)] }));
FB("violating", "18-peak-on-last-beat.json", tale({ events: [ev(10, "creature", 4)] }));
FB("violating", "18-budget-above-ceiling.json", tale({ budget: { ...B, maxPeaks: 4 }, events: [ev(5, "creature", 4)] }));
FB("violating", "18-score-out-of-range.json", tale({ events: [ev(5, "creature", 6)] }));
FB("violating", "18-score-over-level-cap.json", tale({ level: "night", budget: ONE, events: [ev(5, "creature", 4)] }));
FB("violating", "18-legacy-shock-with-events.json", tale({ events: [ev(5, "creature", 4)], shock: { count: 1, beat: 5 } }));
FB("violating", "18-events-without-budget.json", tale({ events: [ev(5, "creature", 4)], noBudget: true }));
FB("violating", "18-vibration-over-budget.json", tale({ silenceBefore: [3, 6, 9], events: [ev(3, "haptic", 4), ev(6, "haptic", 4), ev(9, "haptic", 4)] }));
FB("violating", "18-haptic-not-a-peak.json", tale({ events: [ev(5, "haptic", 3)] }));
FB("violating", "18-sha-mismatch.json", tale({ events: [ev(5, "creature", 4)], haSha: "0".repeat(64) }));

// ---------- silence-check
const SC = (kind, name, t) => put("silence-check", kind, name, t);
SC("compliant", "18-silence-before-each-peak.json", tale({ events: [ev(5, "creature", 4), ev(8, "lamp", 4)], silenceBefore: [5, 8] }));
SC("compliant", "18-gentle-quiet.json", tale({ level: "gentle", dread: LOWDREAD, silenceBefore: [], budget: ONE, events: [] }));
SC("violating", "18-peak-without-silence.json", tale({ dread: LOWDREAD, events: [ev(5, "creature", 4)], silenceBefore: [] }));
SC("violating", "18-silence-on-wrong-beat.json", tale({ dread: LOWDREAD, events: [ev(5, "creature", 4)], silenceBefore: [4] }));
SC("violating", "18-one-peak-left-unsilenced.json", tale({ dread: LOWDREAD, events: [ev(5, "creature", 4), ev(8, "lamp", 4)], silenceBefore: [5] }));
console.log("fixtures written");
```

Verification done (scratch copy only): the fright and silence fixtures block (exit 2, with the `[hook] blocked` line) and allow (exit 0) in all 8 payload shapes; the live mock `86-auta-da-dodo.json` passes both hooks; the old fixtures still pass; the runner's "fixes a violation" edit still passes; the manifest check passes after `--write`. Not verified: that Kiro fires these hooks (see "Honest limits"), and `config/fright.json` ceilings (the file does not exist; defaults used).

## Patch 7 (PROPOSED, not applied; owner-only): `guard-secrets` NOT READY diagnosis and fix (2026-11-18)

### Symptom, reproduced

`node scripts/kiro-ready.mjs` (static mode; the command is in `docs/HANDOVER.md` and `scripts/kiro-ready.mjs`) prints, in the `hooks` group, `FAIL tests/run.mjs` with `FAIL guard-secrets violating env-file.txt` in six payload shapes (write (CLI), fs_write create, fs_write (IDE text), fsWrite, create_file, fsAppend; `strReplace` and `apply_patch` still pass), and the check is NOT READY. Running the runner in the scratch copy with a `.env` present reproduces exactly those 6 failures; with no `.env` present the fixture passes.

### Root cause 1 (the fixture failure): a real `.env` now exists on disk

`guard-secrets.mjs` calls `guardText`, which blocks only violations a write **introduces** (`blockOnNew(before, after)`). The path rule "writes a real .env file" is a violation id (`env-file`) that depends only on the target path, so it is present in the file's current state and in the new state alike. The owner created a real `.env` (with `SPITCH_API_KEY`) on 18 Nov 01:49; since then the "before" state of `.env` already has the `env-file` violation and the write is waved through as "already there". The fixture `violating/env-file.txt` targets `.env`, so it exits 0.

This is not only a test artefact. **While a real `.env` exists, an agent's `write` that overwrites it is allowed by the hook.** (Content secrets are still caught, and `no-secret-read` and `.kiroignore` still stop an agent reading it; but the overwrite rule is the one the fixture asserts.) Reproduced in scratch: same payload, no `.env` -> exit 2; `.env` present -> exit 0; with `TATSU_TREE_SCAN=1` (before ignored) -> exit 2. The real `.env` was not opened or printed to diagnose this; the scratch copy used a fake value.

Fix: the path rules are decided by path alone and must always apply; only content patterns use the before/after comparison. New `.kiro/hooks/scripts/guard-secrets.mjs` (full content; it needs nothing new from `lib.mjs`):

```js
import {
  allow,
  block,
  blockOnNew,
  extractAddedContent,
  extractTargetPath,
  readPayload,
  resultingFile,
  stripTargetHeader,
} from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * guard-secrets (PreToolUse, every path). No key, token or private key is ever written into the repo, and a real
 * .env file is never written by an agent (only .env.example, with empty values). Secrets live in the environment
 * and are referenced as ${NAME} or process.env.NAME.
 *
 * Two kinds of check:
 *  - PATH rules (a real .env, a credential file): decided by the path alone, so ALWAYS enforced. They are not
 *    "violations an edit introduces": a file that already exists on disk (the owner's real .env) must not make an
 *    agent's overwrite of it look like an old, tolerated problem.
 *  - CONTENT rules (key-like strings): judged on the whole file as it would be after the call, and only a problem
 *    the call introduces blocks (so a write that removes a leaked key is allowed).
 */
const HOOK = "guard-secrets";
const PATTERNS = [
  ["private key block", /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  ["AWS access key id", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["secret-style API key (sk-...)", /\bsk-[A-Za-z0-9_-]{20,}\b/],
  ["Slack token", /\bxox[abpr]-[A-Za-z0-9-]{10,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Stripe/Paystack-style secret key", /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/],
  ["bearer token literal", /\bBearer\s+[A-Za-z0-9._-]{30,}\b/],
  ["credential assignment", /\b[A-Z][A-Z0-9_]*(?:API_KEY|SECRET|TOKEN|PASSWORD|PRIVATE_KEY)["']?\s*[:=]\s*["']?(?![\s"'$<{(])(?!(?:process|import|env|Deno|Bun)\b)[A-Za-z0-9_\-+/=]{20,}["']?/],
];

function pathViolations(target) {
  const out = [];
  if (/(?:^|\/)\.env(?:\.[\w.-]+)?$/.test(target) && !/(?:^|\/)\.env\.example$/.test(target)) {
    out.push("writes a real .env file: secrets are set by the owner in the environment, and only .env.example (empty values) is written by an agent");
  }
  if (/(?:^|\/)(?:\.dev\.vars|id_rsa|id_ed25519|credentials)$|\.pem$|\.p12$|\.pfx$/.test(target)) {
    out.push("writes a credential file");
  }
  return out;
}

const contentViolations = (text) =>
  PATTERNS.filter(([, re]) => re.test(text)).map(([label]) => ({ id: `secret:${label}`, msg: `contains a ${label} (the value is not repeated here)` }));

const payload = readPayload();
const targetPath = extractTargetPath(payload.tool_input);
if (SCOPES[HOOK] && !SCOPES[HOOK].test(targetPath)) allow();

// 1. Path rules: always enforced, whatever is on disk.
const byPath = pathViolations(targetPath);
if (byPath.length) block(HOOK, byPath.map((m) => `${targetPath} ${m}`).join("; "));

// 2. Content rules: only what this call introduces.
const judge = (text) => contentViolations(stripTargetHeader(text)).map((v) => ({ id: v.id, msg: `${targetPath} ${v.msg}` }));
const result = resultingFile(payload, targetPath);
if (result) {
  blockOnNew(HOOK, result.before === null ? [] : judge(result.before), judge(result.after));
  allow();
}
const found = judge(extractAddedContent(payload.tool_input));
if (found.length) block(HOOK, found.map((v) => v.msg).join("; "));
allow();
```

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

```diff
--- orig/scripts/narrate.mjs	2026-11-18 03:47:36
+++ new/scripts/narrate.mjs	2026-11-18 03:47:37
@@ -156,13 +156,6 @@
   throw new Error(`no tale JSON found for ${id} (looked in ${candidates.map((c) => path.relative(root, c)).join(", ")})`);
 }
 
-export function readLicenceStatus(root) {
-  try {
-    const m = /^Status:\s*([A-Za-z ]+?)\s*$/m.exec(fs.readFileSync(path.join(root, "docs/licences/spitch-permission.md"), "utf8"));
-    return m ? m[1].toUpperCase() : "NOT OBTAINED";
-  } catch { return "NOT OBTAINED"; }
-}
-
 export async function run(argv, ctx = {}) {
   const here = path.dirname(fileURLToPath(import.meta.url));
   const env = ctx.env ?? process.env;
@@ -189,10 +182,8 @@
   const providerName = ctx.provider?.name ?? o.provider;
   const el = eligibility(tale, { includeUnreviewed: o.includeUnreviewed });
   const publicDir = path.join(root, "public/audio", slug);
-  const licence = readLicenceStatus(root);
-  // Only a CONFIRMED written licence lets real-provider audio into the shipped folder; everything else is review-only.
-  const outDir = providerName === "fake" ? path.join(root, "build/narration-fake", slug)
-    : licence === "CONFIRMED" ? publicDir : path.join(root, "build/narration-review", slug);
+  // The licence gate was removed by owner decision D10 (17 Nov 2026): real-provider audio goes to the shipped folder.
+  const outDir = providerName === "fake" ? path.join(root, "build/narration-fake", slug) : publicDir;
   const cacheDir = path.join(path.dirname(outDir), ".cache");
 
   if (el.taleReason) { stderr(`narrate: ${slug}: ${el.taleReason}`); return 1; }
@@ -223,7 +214,6 @@
     }
   }
 
-  if (providerName !== "fake" && licence !== "CONFIRMED") stdout(`NOTICE: Spitch written permission NOT OBTAINED; output goes to ${path.relative(root, outDir)} (review-only, not the shipped folder)`);
   fs.mkdirSync(outDir, { recursive: true });
   fs.mkdirSync(cacheDir, { recursive: true });
   const limiter = createLimiter({ sleep });
@@ -265,8 +255,6 @@
     provider: providerName,
     voice: o.voice, speed: o.speed, format: o.format,
     paidPack: o.paidPack,
-    licence: licence === "CONFIRMED" ? "CONFIRMED" : "NOT OBTAINED",
-    ...(providerName !== "fake" && licence !== "CONFIRMED" ? { reviewOnly: "Spitch written permission NOT OBTAINED: review-only output, do not copy into public/audio" } : {}),
     haReview: el.unreviewed ? "unreviewed (listening material)" : "reviewed",
     ...(providerName === "fake" ? { warning: "fake provider: files are placeholder bytes, not audio" } : {}),
     entries,
```

`scripts/tests/narrate.test.mjs` (includes the `KEY` fix of patch 7):

```diff
--- orig/scripts/tests/narrate.test.mjs	2026-11-18 03:47:36
+++ new/scripts/tests/narrate.test.mjs	2026-11-18 03:47:37
@@ -8,11 +8,11 @@
 import crypto from "node:crypto";
 import {
   cacheKey, beatFileName, eligibility, createLimiter,
-  createSpitchProvider, createFakeProvider, SpeechError, run, estimateSeconds, readLicenceStatus,
+  createSpitchProvider, createFakeProvider, SpeechError, run, estimateSeconds,
 } from "../narrate.mjs";
 
 const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
-const KEY = "sk-<existing fake key literal, redacted in this doc>";
+const KEY = ["sk", "x".repeat(24)].join("-"); // built at run time: a literal sk- string trips the guard-secrets tree scan
 
 function makeTale(over = {}) {
   const beats = [
@@ -26,14 +26,10 @@
   };
   return Object.assign(tale, over);
 }
-function makeRoot(tale = makeTale(), permission) {
+function makeRoot(tale = makeTale()) {
   const root = fs.mkdtempSync(path.join(os.tmpdir(), "narrate-"));
   fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
   fs.writeFileSync(path.join(root, `public/data/tales/${tale.id}.json`), JSON.stringify(tale));
-  if (permission !== undefined) {
-    fs.mkdirSync(path.join(root, "docs/licences"), { recursive: true });
-    fs.writeFileSync(path.join(root, "docs/licences/spitch-permission.md"), permission);
-  }
   return root;
 }
 function sink() {
@@ -233,43 +229,22 @@
   assert.equal(fs.readdirSync(path.join(root, "build/narration-fake/auta-dodo")).filter((f) => f.endsWith(".opus")).length, 3);
 });
 
-test("without a CONFIRMED licence a real-provider run is not refused but writes only to build/narration-review", async () => {
+test("a real-provider run writes to public/audio with no licence key or notice (gate removed, D10)", async () => {
   const root = makeRoot(makeTale());
   const io = sink();
   const provider = { name: "spitch", speak: async ({ text }) => ({ bytes: Buffer.from("x" + text) }) };
   const code = await run(["--tale", "auta-dodo", "--include-unreviewed", "--paid-pack"], { root, env: { SPITCH_API_KEY: KEY }, ...io, sleep: noSleep, provider });
   assert.equal(code, 0);
-  assert.ok(!fs.existsSync(path.join(root, "public/audio")));
-  const dir = path.join(root, "build/narration-review/auta-dodo");
+  assert.ok(!fs.existsSync(path.join(root, "build/narration-review")));
+  const dir = path.join(root, "public/audio/auta-dodo");
   assert.deepEqual(fs.readdirSync(dir).filter((f) => f.endsWith(".opus")).sort(), ["01.spitch.opus", "02.spitch.opus", "03.spitch.opus"]);
   const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
   assert.equal(m.label, "synthetic");
-  assert.equal(m.licence, "NOT OBTAINED");
-  assert.ok(io.out.some((l) => /NOT OBTAINED/.test(l)));
+  assert.ok(!("licence" in m) && !("reviewOnly" in m));
+  assert.ok(!io.out.concat(io.err).some((l) => /NOT OBTAINED|permission/i.test(l)));
   assert.ok(!(io.out.concat(io.err).join("\n")).includes(KEY));
 });
 
-test("PENDING, PARTIAL and a missing permission file all count as NOT OBTAINED and stay review-only", async () => {
-  for (const perm of ["Status: PENDING\n", "Status: PARTIAL\n", "no status line\n", undefined]) {
-    const root = makeRoot(makeTale(), perm);
-    assert.notEqual(readLicenceStatus(root), "CONFIRMED");
-    const provider = { name: "spitch", speak: async () => ({ bytes: Buffer.from("x") }) };
-    const code = await run(["--tale", "auta-dodo", "--include-unreviewed"], { root, env: { SPITCH_API_KEY: KEY }, ...sink(), sleep: noSleep, provider });
-    assert.equal(code, 0);
-    assert.ok(!fs.existsSync(path.join(root, "public/audio")), String(perm));
-    assert.ok(fs.existsSync(path.join(root, "build/narration-review/auta-dodo/01.spitch.opus")));
-  }
-});
-
-test("only Status: CONFIRMED lets a real-provider run write to public/audio", async () => {
-  const root = makeRoot(makeTale(), "# x\n\nStatus: CONFIRMED\n");
-  const provider = { name: "spitch", speak: async ({ text }) => ({ bytes: Buffer.from("x" + text) }) };
-  const code = await run(["--tale", "auta-dodo", "--include-unreviewed"], { root, env: { SPITCH_API_KEY: KEY }, ...sink(), sleep: noSleep, provider });
-  assert.equal(code, 0);
-  assert.ok(fs.existsSync(path.join(root, "public/audio/auta-dodo/01.spitch.opus")));
-  assert.equal(JSON.parse(fs.readFileSync(path.join(root, "public/audio/auta-dodo/manifest.json"), "utf8")).licence, "CONFIRMED");
-});
-
 test("the live spitch provider without SPITCH_API_KEY is a usage error that names the variable and prints no value", async () => {
   const io = sink();
   const code = await run(["--tale", "auta-dodo", "--include-unreviewed"], { root: makeRoot(), env: {}, ...io });
```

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
| 9 | 2026-11-20 | BUNDLE READY, not applied (owner runs `docs/owner-patches/patch-9/apply.sh`): `no-secret-read` stops matching prose (see section below) | `.kiro/hooks/scripts/no-secret-read.mjs`, 11 new fixtures |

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

## Patch 9, PROPOSED 20 Nov 2026 (owner only, not applied): `no-secret-read` blocks prose

**Evidence.** `.kiro/hooks/logs/blocks.jsonl`, two lines on 20 Nov 2026 (`hook: no-secret-read`, `tool: execute_bash`): a python heredoc that only contained the words ".env files" inside a prompt string, and a devlog append that did the same. Nothing was read.

**Cause.** `SECRET` in `.kiro/hooks/scripts/no-secret-read.mjs` is tested against every string of the tool input, so any command whose text contains `.env` between whitespace or quotes is blocked, including heredoc bodies and quoted prose.

**Change as built (bundle `docs/owner-patches/patch-9/`).** The quoted words of an `echo` or `printf` statement (single quotes, or double quotes without `$` or a backtick) and the body of a quoted-delimiter heredoc written by `cat >` or `tee` are not matched, unless a line of the heredoc body starts a reader command and names a secret path. Heredocs fed to an interpreter, `bash -c "..."`, `echo "$(cat ...)"` and every existing violating fixture are still blocked. Honest limit: it stays a text check; a script written by `cat > run.sh <<'E'` and run later is not caught unless its body names a reader and a secret path on one line.

**Fixtures added (11).** Violating: `bash -c "cat .env"`, `echo ok && cat .env`, `echo ok | cat .env`, `echo "$(cat .env)"`, `. ./.env`, a python heredoc that opens `.env`, a `cat > run.sh` heredoc whose body is `cat .env`. Compliant: `echo` and `printf` prose that mentions ".env files", a `cat >>` heredoc and a `tee` heredoc with the same prose.

**Checked before the owner runs it.** `scripts/tests/owner-patch-9.test.mjs` (5 tests, red first, then green) copies the patched script next to the live `lib.mjs` in a temp folder and runs it against all existing and new fixtures. Nothing under `.kiro/hooks` was changed by an agent.

**To apply (owner, own shell).** `TATSU_OWNER_EDIT=1 bash docs/owner-patches/patch-9/apply.sh` is a dry run with a diff; add `--apply` to install, rewrite the manifest and run the hook runner and `kiro-ready`, restoring a backup on any failure. Then paste the output here.
