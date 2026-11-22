# Autopilot runbook

The in-session autopilot for the Tatsuniya build. The owner starts one interactive Kiro session with
`tatsuniya-conductor`, pastes `docs/AUTOPILOT-PROMPT.md`, and reviews at the end. There is no headless
orchestrator: the conductor is a Kiro agent that drives the stages itself.

The source of truth is `docs/RUN-LEDGER.json`, written only by `node scripts/ledger.mjs`. The conversation is not.
Deadline: Kiroween freeze 4 Dec 2026, 2:00 pm PT. Written 18 Nov 2026.

## How the conductor works

- It never edits code, specs, hooks or the ledger by hand. It has no write tool. It delegates (subagent calls to the lane
  agents), reads each result's last line (`VERDICT: ...`), and records it with `scripts/ledger.mjs`.
- Builders build; high-judgment reviewers review (`tatsuniya-reviewer`, `tale-auditor`, `visual-reviewer` on `claude-opus-5.5`, 2x credits; `task-auditor` and `a11y-perf-auditor` run mechanical checks on `auto`, see `.kiro/README.md`). A builder never reviews or
  ticks its own work. A task is ticked only by `task-auditor`, after a green
  `node .kiro/hooks/scripts/post-task-verify.mjs` on the exact tree, with no write in between (the tick-gate hook enforces it;
  a ledger write changes the fingerprint, so the conductor writes the ledger only after the auditor has ticked).
- Recipes: `.kiro/workflows/*.workflow.json`. `tatsuniya-conductor` has `run_workflow`, `inspect_workflow`, `update_workflow` and `send_message` in its `tools` array (`run_workflow` accepts workspace recipe paths `/Users/captjay98/projects/tatsuniya/.kiro/workflows/<name>.workflow.json`, confirmed against `workspaceTrusted: true` and `@kiro/agent` tool filtering). Prefer launching each stage's `.workflow.json` recipe natively with `run_workflow` (recording each `wf_*` id via `ledger.mjs note`) so every recipe runs in Kiro's workflow engine and completes via automatic notification wakeups; fall back to `subagent/...` calls only for single-lane tasks or if `run_workflow` refuses, and close paused `onMaxIterations: pause` loops cleanly via `inspect_workflow` + `update_workflow` (`update_status`, `aborted`) after logging `BLOCKED`.
- Commit staging rule: `protect-kiro` blocks any shell `git add`/`git commit` naming `.kiro/hooks/**`, `.kiroignore`, or `.kiro/specs/*/tasks.md`. Agent commits via `tatsuniya-engineer` stage ONLY non-protected batch files (`src/`, `tests/`, `scripts/`, `public/`, docs, `docs/RUN-LEDGER.json`) by name; ticked `tasks.md`, hook logs and hook/manifest files stay unstaged for owner `scripts/checkpoint.sh`.
- Each delegation is one block: `DELEGATING TO / TASK / CONTEXT / CONSTRAINT / ACCEPTANCE`. Keep each `deliver-spec-tasks` or engineer batch small (3–5 tasks max per call) so subagents don't stall on oversized turns; run at most three independent lanes in parallel.

## Ledger commands (the only way to write the ledger)

```
node scripts/ledger.mjs init                      # once; refuses if it exists (use --force only on the owner's word)
node scripts/ledger.mjs resume                    # FIRST ACTION in every session, restart and compaction
node scripts/ledger.mjs stage S4 running          # counts one iteration; refused at the stage cap (20)
node scripts/ledger.mjs stage S4 done|blocked|skipped
node scripts/ledger.mjs batch <id> --stage S4 --spec corpus-and-tale-pipeline --tasks 9.1 --status in-review --round 1
node scripts/ledger.mjs verdict --lane tale-auditor --batch <id> --text "<agent output ending in VERDICT: ...>"
node scripts/ledger.mjs block <id> --reason "..." --owner "<exact owner command or decision>" --stage S4
node scripts/ledger.mjs unblock <id>
node scripts/ledger.mjs usage --stage S4 --credits 12.5 --minutes 40
node scripts/ledger.mjs note "<text>"             # secret-looking text is refused
```

There is no tick command on purpose. A batch can be `audited-done`, which records what the auditor said; it is not a tick.
Batch `--round` above 3 is refused: three review rounds are the maximum, then the batch is BLOCKED.

## Stages

Every stage: record `stage <S> running` on entry, `done` / `blocked` on exit. A stage is `done` only when its exit criteria
hold with pasted command output; a stage whose remaining work needs the owner is `blocked` with the blocker recorded, and the
run goes on with the next independent stage. Spec task ids are `<spec> <task>`.

| Stage | Entry | What runs (spec tasks, recipes) | Exit |
| --- | --- | --- | --- |
| S0 preflight | always first | `node .kiro/hooks/tests/run.mjs`; `node scripts/kiro-ready.mjs` (static, must stay READY); `node scripts/traceability.mjs --check`; `node --test ./scripts/tests/*.test.mjs`; `ledger.mjs init`; tool check (`node -v`, `kiro-cli --version`, `agy --version`, `git`, `python3`; `wrangler` optional); hooks self-check (below); read `docs/hook-patches.md` for the FRIGHT 0.1 owner entry. | All green, or each failure recorded as a blocker. Missing FRIGHT 0.1 record: blocked item `fright-0.1-record` (the task-order gate then refuses other specs' ticks; see Blocked). |
| S1 local scaffold | S0 done | `deploy` 1.1 to 1.5, 2.1; TanStack Start per `docs/framework-pins.md`; `.env.example`; package manager and Node pins recorded first; blank route; `vite dev` with zero console errors. Recipe: `deliver-spec-tasks` (spec `deploy`). | `npm run verify` green (DEPLOY 1.3); DEPLOY 1.2 ticked by the auditor. |
| S2 reader engine | S1 done | `reader-engine` 1.1 to 3.7 and the rest of its list in order: port the mock, 100dvh fix, 360px header, phone composition READ-R19 ("not too full"), density and Listen mode, lamp touch drag. `interfaces` pins as the files they pin appear. Recipe: `deliver-spec-tasks`; `visual-reviewer` at 360x800, 390x844, 1440x900. | Reader tasks ticked, contract-id tests green, visual verdict APPROVED or the batch BLOCKED with findings. |
| S3 fright and sound | S2 done | `fright-engine` 1.1 to end (dread budget, intensity ladder with Nightmare (tsoro), reduced motion, Gentle); `sound-designer` through the `deliver-spec-tasks` recipe (the per-tale cue sheet comes later from `compile-and-audit-a-tale`). Never autoplays, never past the dread budget, synthesised only. | `fright-budget` and `silence-check` fixtures green on the shipped tale config; fright tasks ticked; `a11y-perf-auditor` verdict. |
| S4 auta-dodo, the template tale | S2 done (S3 for its fright config) | `corpus-and-tale-pipeline` 1 to 8, then 9.0 and 9.1. Workflows in order: `compile-and-audit-a-tale`, then `render-plates`, then `narrate-a-tale` (live only with the key, the cap and a passing probe; else the fake provider), then `visual-gate`. Lanes: `transcript-proofreader` (agent-checked only), `provenance-checker`, `tale-compiler`, `tale-auditor`, `fright-director`, `plate-brief-writer`, `plate-renderer`, `narration-pipeline`, `tatsuniya-qa`, `visual-reviewer`. | `node scripts/verify-tales.mjs` green for the tale; pack within `config/pack.json`; audit APPROVED; status stays "Modern Boko draft", `needsNativeReview` true. `9.1` stays unticked until the owner signs (see Blocked). |
| S5 other six tales | S4 done | `corpus-and-tale-pipeline` 9.2 to 9.7 in D22 order: gizo-greedy-birds, lion-leopard, dodo-magic-door, water-of-ladi, cheated-death, baby-witch-town. One at a time, same checklist as S4, each only after the previous passes its audit. The same chain per tale (`compile-and-audit-a-tale`, `render-plates`, `narrate-a-tale`, `visual-gate`). Stretch 9.8 to 9.10 (goat-hyena, gizo-hyena-cubs, gizo-lion) only if time remains. | Each tale: its own batch. A failing tale is `blocked` and skipped; it never stops the others. Stage is `done` when every tale is done or blocked. |
| S6 library and extras | S2 done (can interleave with S3 to S5) | `library-offline-pwa`; `class-packet-and-exam-mode`; `judges-tour-and-pricing`. Recipe: `deliver-spec-tasks` per spec; `visual-reviewer` per page set. | Specs' tasks ticked or blocked; `/sources` and offline checks green. |
| S7 marketing site | S2 done | `marketing-site` (MKT tasks), prod-ready; trailer script and shot list (`config/trailer.json`), no copyrighted music. Workflows: `deliver-spec-tasks`, then `visual-gate` for every marketing page. | MKT tasks ticked or blocked; label guard green. |
| S8 deploy preflight | S1 done | `deploy` 3 and 4, `scripts/check-headers.mjs`, `wrangler.jsonc`, D1 migration files; dry-run only. Recipe: `deploy-and-verify` (preflight half). | Build, headers check and `wrangler deploy --dry-run` pasted; real deploy is blocker `wrangler-login`. |
| S9 final gates | S3 to S8 done or blocked | QA matrix (`scripts/qa-matrix.mjs`, `tatsuniya-qa`), visual gate, accessibility and bundle budget (`a11y-perf-auditor`), `gate.mjs` (tatsuniya 2.1). Workflows in order: `visual-gate` (reader, inner pages, marketing), `demo-rehearsal` (url of the running app, `docs/demo-script.md`), then `submission-readiness`. `submission-readiness` also runs once earlier, after S5. | Readiness report written, every UNVERIFIED line stated; `demo-rehearsal` verdict recorded (`FIX FIRST` items become a batch or a blocker). |
| S10 review pack | S9 done or blocked | `node scripts/review-board.mjs`, then `node scripts/morning-report.mjs`; `tatsuniya-engineer` if either fails or a section is empty. Scripts plus an agent, not a workflow (see below). | `review/index.html` and `docs/MORNING-REPORT.md` exist; ledger status DONE or BLOCKED (all remaining items are blockers). Then stop. |

S10 depends on `scripts/review-board.mjs`, `scripts/morning-report.mjs` and `scripts/apply-review.mjs`. If one is missing when
S0 checks (`ls scripts`), the conductor records blocker `missing-script-<name>` and delegates its construction to
`tatsuniya-engineer` through `deliver-spec-tasks`; it does not skip S10.

Order matters: S0, S1, then S2. After S2, S3 to S7 may interleave, but a stage's entry list is the minimum. Mapping of
spec tasks to stages is the conductor's reading of each spec's `tasks.md` order; the task-order gate (DEPLOY 1.4) refuses
tasks of other specs while FRIGHT 0.1 is unrecorded or DEPLOY 1.2 is unticked.

## Workflows: the eight, who runs which stage, and their inputs

D24 (18 Nov 2026). The workflows are flat files in `.kiro/workflows/`; nested workflows are not supported, so the in-session
conductor chains them, one after another, per the stage table above (the same map is `STAGE_WORKFLOWS` in `scripts/ledger.mjs`,
and `node scripts/ledger.mjs resume` prints it for the stage to continue). Reviewer steps carry `modelId` `claude-opus-5.5`,
all others `auto` (the schema has a `modelId` field on every step; `scripts/tests/workflows.test.mjs` checks it).
Workflows are rare among Kiroween entrants (about 1 percent in the landscape research, `docs/research/kiroween-landscape.md`), so each of
ours must do real work or be dropped. A workflow that has not run once by the end of the run is reported as `not run`, never as working.

| Workflow | Inputs | Runs in | Does |
| --- | --- | --- | --- |
| `deliver-spec-tasks` | inputs: `spec`, `tasks` | S1, S2, S3, S6, S7 | Build, one reviewer lane (rules and behaviour passes) plus a task audit, loop of 2, then the auditor ticks. |
| `compile-and-audit-a-tale` | inputs: `tale` | S4, S5 | Compile, independent audit (loop of 3), then fright curve, plate briefs and the sound cue sheet in parallel, then the review pack. |
| `render-plates` | inputs: `tale` | S4, S5 | Briefs, EMPTY plate plus transparent creature cutout per scene with `scripts/render-plate.mjs` (`gemini-nano-banana-2.1`, fallback `agy`) + `magick` matte extraction, AVIF and WebP within `config/pack.json`, opus review, at most 2 retries, then a gallery with 'owner decision' for what stays rejected. |
| `narrate-a-tale` | inputs: `tale`, `maxUsd` | S4, S5 | Dry-run estimate, fake-provider proof, then a live run only with `SPITCH_API_KEY` in the environment, the cap (default 2.50 dollars, `--max-usd`) and a passing `--probe` (a key check only: it cannot see credits, and the cap applies to the estimate, not to billing); a 402 is BLOCKED; then an audit. |
| `visual-gate` | inputs: `screens`, `label` | S4, S5, S7, S9 | `qa-matrix`, screenshots at 360x800, 390x844 and 1440x900 per fright level, opus review against the mock, the rules and READ-R19, engineer fixes, 2 rounds then pause; the verdict line is written by the engineer on `auto`. In S4 and S5 run it per tale on that tale's reader screen only; the full screen set runs once at S9. |
| `demo-rehearsal` | inputs: `url`, `script` | S9 | Read-only cold read on a phone, every moment of `docs/demo-script.md` run with PASS or FAIL and a screenshot, opus verdict, never fixes. Distinct from `visual-gate` (pixels) and `submission-readiness` (repo and checklist). Inspired by the cold-reader agent in Dead-Air's ship-check and the independent release review in cowboys-vs-wizards; not copied. |
| `deploy-and-verify` | inputs: `host`, `url` | S8 | Preflight and dry run; the real deploy stays an owner step. |
| `submission-readiness` | inputs: `url` | S9 (and after S5) | The Kiroween checklist against the repo. Two runs, not three (19 Nov 2026): the early checkpoint was dropped because little exists to check by then. |

Commit policy (D24): only the conductor's task may ask the engineer to commit, locally, on `autopilot/run-1`, never on `main`, never a push. Every workflow prompt
says so. `tatsuniya-engineer`'s deny list allows `git add <files>` and `git commit -m` and blocks `--amend`, `--no-verify`, `git add -A`, push, reset and clean; no permission rule can check the branch, so the branch rule lives in the prompts and `git log` on `autopilot/run-1` is the proof. Every other agent, and the conductor itself, never commits. `scripts/checkpoint.sh` stays as the owner's fallback.

### Why the review pack, the morning report and run-the-whole-stage are not workflows

Why the review pack, the morning report and run-the-whole-stage are not workflows: the review pack (`scripts/review-board.mjs`) and the morning report
(`scripts/morning-report.mjs`) are deterministic scripts that read the ledger and the logs; an agent only repairs them if one fails, so a workflow would add a
loop around a command that already exits 0 or 1. Run-the-whole-stage would need one workflow to call others, and nested workflows are not supported by the schema;
stage control (entry, exit criteria, BLOCKED, the kill switch, usage) belongs to the conductor and the ledger, which survive restarts and compaction, which a workflow run does not.
Kiro itself has no workflow validate command (`kiro-cli agent validate` covers agents only), so the shape of every file is checked against the five originals by `scripts/tests/workflows.test.mjs`.

## Blocked: what and why, with the owner command

Each is recorded with `ledger.mjs block` and the run continues with independent work. Never guessed past.

| Blocker id | Why | Owner command or decision |
| --- | --- | --- |
| `fright-0.1-record` | FRIGHT 0.1 is owner-only: the hook patches 5 to 7 were applied by the owner, but `docs/hook-patches.md` and the tick need his entry with the runner output. | Record the owner entry in `docs/hook-patches.md` (the 1382/1382 run) and tick `fright-engine` 0.1, then `node scripts/ledger.mjs unblock fright-0.1-record`. |
| `hausa-review` | Only Jamal Ibrahim Umar can review and sign (CORP 9.x). Tales stay "Modern Boko draft", `needsNativeReview` true, "agent-checked"; the `check-tale-done` sign-off item cannot pass. | At the end: open `review/index.html`, record decisions, then `REVIEW_AS_OWNER=1 node scripts/apply-review.mjs` in his own shell. |
| `spitch-real-audio` | No key in the session, or the probe or the first synthesis answered 402 (no credits); narration then stays on the fake provider, labelled fake. | Top up Spitch, `set -a; . ./.env; set +a`, then `node scripts/narrate.mjs --tale <slug> --include-unreviewed --max-usd 2.50` (the exact line is in each tale's narration report). |
| `wrangler-login` | Cloudflare login is not done; D1 and the real deploy need it. | `npx wrangler login`, then run the `deploy-and-verify` recipe with the live URL. |
| `owner-decisions` | Nightmare (tsoro), "Ga ta nan", top-up, deploy login. | Listed on the review board; answer there. |
| any hook, manifest or `.kiroignore` change | Owner-only files. | Written out in `docs/hook-patches.md` and applied by the owner by hand with `TATSU_OWNER_EDIT=1`, then `node .kiro/hooks/scripts/manifest.mjs --write` and the hook runner with the switch unset (patch 9 was applied this way on 20 Nov 2026). |
| a failing tale or batch | Three review rounds used, or the same write blocked by a hook twice. | The open findings are in the ledger and the morning report. |

## Commands per lane (checked by test)

Every command this runbook assigns to a lane must match a shell allow rule of that lane, so an unattended run does not stop on
a tool-approval prompt. `scripts/tests/lane-commands.test.mjs` parses this table and fails if a row has no allow rule or hits
a deny rule. Whether Kiro prompts for a command outside the rules inside a subagent is UNVERIFIED
(`docs/evidence/autopilot/interactive-findings.md`); never `-a`; if a trust flag is ever needed, use an explicit
`--trust-tools=<list>`.

<!-- lane-commands -->
| Lane | Command |
| --- | --- |
| tatsuniya-conductor | `node scripts/ledger.mjs resume` |
| tatsuniya-conductor | `node scripts/ledger.mjs note "x"` |
| tatsuniya-conductor | `node scripts/kiro-ready.mjs` |
| tatsuniya-conductor | `node .kiro/hooks/tests/run.mjs` |
| tatsuniya-conductor | `node scripts/traceability.mjs --check` |
| tatsuniya-conductor | `node --test ./scripts/tests/*.test.mjs` |
| tatsuniya-conductor | `node -v` |
| tatsuniya-conductor | `npm -v` |
| tatsuniya-conductor | `kiro-cli --version` |
| tatsuniya-conductor | `agy --version` |
| tatsuniya-conductor | `git --version` |
| tatsuniya-conductor | `python3 --version` |
| tatsuniya-conductor | `npx wrangler --version` |
| tatsuniya-conductor | `test -e .autopilot-stop` |
| tatsuniya-conductor | `git branch --show-current` |
| tatsuniya-conductor | `node scripts/review-board.mjs` |
| tatsuniya-conductor | `node scripts/morning-report.mjs` |
| tatsuniya-engineer | `npm ci` |
| tatsuniya-engineer | `npm install` |
| tatsuniya-engineer | `npm run verify` |
| tatsuniya-engineer | `npm run build` |
| tatsuniya-engineer | `npm run dev` |
| tatsuniya-engineer | `npx vite build` |
| tatsuniya-engineer | `npx vitest run` |
| tatsuniya-engineer | `node scripts/check-headers.mjs dist` |
| tatsuniya-engineer | `npx wrangler deploy --dry-run` |
| tatsuniya-engineer | `npx wrangler --version` |
| tatsuniya-engineer | `node -v` |
| tatsuniya-engineer | `npm -v` |
| task-auditor | `node scripts/kiro-ready.mjs` |
| task-auditor | `node .kiro/hooks/scripts/post-task-verify.mjs` |
| tatsuniya-qa | `node scripts/qa-matrix.mjs` |
| a11y-perf-auditor | `node scripts/bundle-budget.mjs` |
| tale-auditor | `node scripts/verify-tales.mjs --tale auta-dodo` |
| narration-pipeline | `node scripts/narrate.mjs --tale auta-dodo --provider fake` |
| plate-renderer | `node scripts/render-plate.mjs --probe` |
| plate-renderer | `node scripts/render-plate.mjs --tale auta-dodo --scene s1 --kind plate --prompt x` |
| plate-renderer | `magick identify -format "%A" build/art-scratch/auta-dodo/s1/s1-creature.png` |
| transcript-proofreader | `node scripts/fetch-scan.mjs --archive <archive id> --leaf <n>` |
| provenance-checker | `node scripts/check-provenance.mjs` |
<!-- /lane-commands -->

## Budgets and where credits go

- High-judgment reviewer lanes run on `claude-opus-5.5` at 2x credits: `tatsuniya-reviewer`, `tale-auditor`,
  `visual-reviewer` (three lanes; `a11y-perf-auditor` moved to `auto` on 19 Nov 2026 and `task-auditor` moved to `auto` on 21 Nov 2026 in `c458e3a` because their checks are script-measured). Everything else is `auto` at 1x. Start the session with the plain
  command, no `--model` flag (a session model may outrank an agent's own `model`: UNVERIFIED). The conductor makes each Opus reviewer
  state its model and records it; an Opus reviewer lane that does not report `claude-opus-5.5` is BLOCKED. Table in `.kiro/README.md`.
- Opus is spent on: one reviewer and one task audit per `deliver-spec-tasks` round (the aggregate runs on `auto`; up to 2 rounds per batch), one `tale-auditor` per tale per
  round, one visual set per tale and per UI stage (the a11y gate at the end runs on `auto`). The conductor calls no reviewer for a trivial check
  and runs one review per batch per round.
- Per-stage iteration cap: 20 `running` entries (`maxIterations` in the ledger; `ledger.mjs stage S4 running` is refused at the
  cap, the stage is then `blocked`). Review cap: 2 rounds per batch, then BLOCKED and move on.
- The ledger records credits and minutes through `ledger.mjs usage` only when the CLI shows them; otherwise the note says
  "usage not exposed". No full-run credit figure has been measured; any estimate is an assumption.
- If the cut is needed (credits or time before 4 Dec), cut in this order: stretch tales, baby-witch-town, trailer polish.
  Never cut the reader, the fright engine, auta-dodo, the marketing site or the deploy preflight.

## Hooks self-check (the conductor's first action)

A passing hook test suite proves the scripts, not that Kiro fired them in this session. In S0 the conductor reads
`.kiro/hooks/logs/sessions.jsonl` and `.kiro/hooks/logs/blocks.jsonl` (either may be absent), counts the lines, checks for a
row with the current session, and records it: `ledger.mjs note "hooks: N session lines, M block lines, current session row: yes|no"`.

- A session row for the current session: hooks fire in this interactive session (verified). A block line only appears when a
  guard actually blocked a write; its absence is not a failure.
- No row for the current session: the run goes on, but its evidence is not hook-checked. The morning report says so.

What an agent step could NOT prove before this runbook shipped: that the interactive TUI fires hooks, that PreToolUse blocks
reach `blocks.jsonl`, that PostCompact fires, how a recipe launches from a session, and the subagent call shape. A headless
probe did show SessionStart rows in `sessions.jsonl`. See `docs/evidence/autopilot/interactive-findings.md`. The conductor
re-checks by observation: a `blocks.jsonl` line, a hook message in the session, a new `sessions.jsonl` row.

## How to stop

- `touch .autopilot-stop` in the repo. The conductor checks `test -e .autopilot-stop` before every delegation and after every
  result, records "stopped", and ends with `VERDICT: BLOCKED: stopped by the owner`. In flight lanes finish their current step.
- Or type in the session: the conductor reads it and follows it.
- To resume: `rm .autopilot-stop`, then paste the restart prompt from `docs/AUTOPILOT-PROMPT.md`.

## How to resume (compaction or restart)

1. Compaction: the `build-state` hook (SessionStart and PostCompact) prints the repo state. Whether it fires after compaction is
   UNVERIFIED, so the conductor never depends on it. Its prompt says: after a compaction, the first action is
   `node scripts/ledger.mjs resume`.
2. Restart: `cd ~/projects/tatsuniya`, `set -a; . ./.env; set +a`, `kiro-cli chat --agent tatsuniya-conductor`,
   paste the restart block of `docs/AUTOPILOT-PROMPT.md`. `kiro-cli chat --resume` also works but the ledger, not the old
   transcript, decides where to continue.
3. `resume` prints the stage line, open batches with their round, the last verdict and the open blockers. A stage `running` is
   continued, not restarted; a batch `building` or `in-review` is re-reviewed, not rebuilt, unless its files changed.
4. If `.autopilot-stop` exists, `resume` prints STOP and the conductor waits for the owner.

## Local checkpoints (optional, owner only)

`bash scripts/checkpoint.sh --dry-run` shows the files; `bash scripts/checkpoint.sh` makes a LOCAL commit on
`autopilot/run-1`. It refuses `main` and `master`, never pushes, never stages `.env`, `.env.*` (so not `.env.example` either: commit that one yourself), keys or `.autopilot-stop`. Run it before
the start and after the run, or between sessions. `tatsuniya-engineer` also commits non-protected batch files locally on `autopilot/run-1` when the conductor's task asks (D24), explicitly excluding `.kiro/hooks/**`, `.kiroignore`, and `.kiro/specs/*/tasks.md` (`protect-kiro` blocks shell `git add`/`commit` naming them); `scripts/checkpoint.sh` commits those remaining ticked `tasks.md` and hook files safely as owner.

## The end

The conductor runs `node scripts/review-board.mjs` then `node scripts/morning-report.mjs`. The owner reads
`docs/MORNING-REPORT.md`, serves `review/` with `python3 -m http.server`, records decisions, and signs in his own shell with
`REVIEW_AS_OWNER=1 node scripts/apply-review.mjs`. Nothing in the run is `complete` or `reviewed` until he does.

## Open points (recommendation each, 18 Nov 2026)

Reported, not decided. Each says what is verified and what is not.

### 1. Do Tatsuniya's hooks fire in the owner's interactive session?

- **Verified** (`docs/evidence/autopilot/interactive-findings.md`): in headless runs rooted at `~/projects/tatsuniya`
  (`kiro-cli chat --no-interactive`: the 18-agent smoke run and one probe) the session-log hook wrote 19 rows to
  `.kiro/hooks/logs/sessions.jsonl`, so Kiro reads this repo's hooks and fires SessionStart and Stop there.
- **Unverified:** the interactive TUI itself; a PreToolUse block reaching `blocks.jsonl` (the file does not exist); PostCompact
  firing; hooks inside sub-agents (the docs say a sub-agent runs the parent's hooks, not its own; that was tested by others on
  CLI 2.35.1, not on 3.x); whether a Stop hook can feed text back into the session (one headless probe suggests it can, and that
  an agent then acted on it). A workflow step rooted at another repository cannot start a session here, so none of this could
  be tested.
- **Recommendation:** run the autopilot anyway. Its evidence counts as hook-checked only if the conductor's first-action
  self-check finds a `sessions.jsonl` row for the current session. If it does not, the morning report says "not hook-checked"
  and the output must be re-verified with the hook suite, `node scripts/kiro-ready.mjs` and the audits before anything is
  trusted. A `blocks.jsonl` line is the only proof that a guard blocked a write; its absence proves nothing.

### 2. Credit cost of a full run

No credit figure has been measured: the smoke run's output (`docs/evidence/agents/smoke-run.txt`) shows model ids and seconds,
not credits, and the CLI exposes no usage to the conductor. The multipliers are read from `kiro-cli chat --list-models`: `auto`
1.0x, `claude-opus-5.5` 2.0x. So the estimate is in **units**, where 1 unit is one typical builder delegation on `auto`; the
conversion to real credits is unknown until the owner reads his dashboard after the first stage.

| Part | Assumption (all assumed, none measured) | Units |
| --- | --- | --- |
| Spec batches outside the tales | about 224 open tasks in 9 specs (`grep -cE '^- \[ \]'` over the spec task lists, minus corpus 9.x), 3 tasks per batch, about 75 batches; a `deliver-spec-tasks` round is 1 builder (1u) + 1 `tatsuniya-reviewer` (2u) + 1 `task-auditor` (1u, moved to `auto` 21 Nov `c458e3a`) = 4u, plus the tick (1u) once per batch; 1.5 rounds on average | about 525 |
| Seven tales | per tale: proofread 1u, compile 1.5u, `tale-auditor` 2 rounds at 2u = 4u, six scenes of plates 6u, fright 1u, narration (fake) 1u, QA 1u, `visual-reviewer` 2 sets at 2u = 4u; about 20u | about 140 |
| Conductor | about 600 delegations at 0.3u of conductor context and ledger calls; compaction repeats context | about 180 |
| Final gates and review pack | `a11y-perf-auditor`, `submission-readiness` | about 40 |
| **Total** | | **about 885 units; plausible range 550 to 1,800** (assumed, not measured) |

- Opus is most of the batch cost (`tatsuniya-reviewer`, `tale-auditor`, `visual-reviewer`), so reviewer rounds remain the lever.
  **Saving:** the workflow now runs one `tatsuniya-reviewer` (rules and behaviour passes in one lane) instead of two, and a
  batch is blocked after two rounds.
- The smoke run is the only measured thing (run on 18 Nov 2026 with 18 agents, before two were dropped): one trivial turn each, 24 to 27 s on `auto` and 33 to 40 s on opus
  (`docs/evidence/agents/smoke-summary.md`). At 1.0x and 2.0x that is a floor of about 13 + 10 = 23 multiplier-turns: the cost
  of "all agents load", not of work.
- **Recommendation:** after S1 read the dashboard once, divide by the units spent in that stage (ledger `usage`), and multiply
  by the remaining units. If the projection is above the balance, apply the cut order in point 4 before S5. The Kiro credit
  request is due 1 Dec 12:00 PT, so the first real figure belongs in the request.
- Spitch is separate and not a Kiro credit: about $7 to $10 for seven tales, a safe top-up $15 (`docs/narration/cost-estimate.md`).

### 3. Dedicated branch or an Orca worktree?

- **Decided (D23, 18 Nov 2026): Orca lanes are optional and used when available; the branch `autopilot/run-1` is the default.** The skill `.kiro/skills/orca-lanes/SKILL.md` holds the gate (`orca status --json` ready), the lanes (parallel plate terminals, per-tale worktrees only when needed, embedded-browser screenshots and checks, the review board) and the sequential fallback. Never `orca open`. The recommendation below is the reasoning behind the default.

- **Recommendation: a dedicated branch in this folder** (`bash scripts/checkpoint.sh`, branch `autopilot/run-1`), not a worktree.
  Reasons (read from the repo, not tested): the hooks resolve from the workspace root, and the guard manifest, `.env` and
  `.kiroignore` live in this folder; a worktree starts from commits only, and this tree holds about 200 uncommitted entries
  and a git-ignored `.env`, so a worktree would have neither the work nor the key unless both are copied; the start commands
  (`set -a; . ./.env; set +a`) assume this path. One local branch also makes the whole run one `git diff main` to review and
  one `git checkout main` to put it aside.
- A worktree is better only if the owner wants to keep working in the main folder during the run. Then: commit the baseline
  first, create the worktree, copy `.env` by hand, start the session from the worktree path, and expect the hooks self-check
  to be the only proof the hooks fire there. A worktree `palolo` already appears in `git branch -a`; do not reuse it.
- Never run two sessions on the same tree: the ledger has no lock, and the tick-gate fingerprint changes on every write.

### 4. What could realistically not finish before 4 Dec 2026, and the cut order

Time left on 18 Nov: 16 days to the freeze (4 Dec, 2:00 pm PT). Assumptions: the run is mostly sequential, review rounds limit
the builders, and a stage can stall on a credit or login block. Not measured: how many units a day the account sustains.

Cut in this order:

1. **Stretch tales** (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`): already "only if time remains" (D22), shown as "Coming".
2. **`baby-witch-town`**: the largest (1,380 Hausa words) and darkest, told through darkness and sound only, last in build
   order. If cut it ships as "Coming" like a stretch tale and the product says "six tales".
3. **Trailer polish** (S7 beyond the script and the minimum shot list).

Never cut: the reader (S2), the fright engine (S3), `auta-dodo` (S4), the marketing site (S7) and the deploy preflight (S8).
Library, class packet, judges tour, `water-of-ladi` and `cheated-death` go only after the three above, and only if still short.

Three things cannot finish without the owner before 4 Dec whatever the run does: the Hausa review and sign-off of every tale
(so nothing is `complete`), real Spitch audio (top-up), and the real deploy (`wrangler login`). Shipping "Modern Boko draft"
tales is the honest default and the submission checklist must say so.
