# How Tatsuniya uses Kiro

This folder is the build system for Tatsuniya. It lists what exists today and which event enforces each rule, and claims nothing a file or a command output does not show. Counted on 17 Nov 2026 from the filesystem; agent, skill, workflow, steering and task counts re-counted on 18 Nov 2026 after the four plays.

**What is not proven yet.** There is no application code (`src/`, `package.json`, `public/` do not exist). No spec task is ticked. No workflow has run (none of the eight). No agent has done real work (all 18 passed a no-op smoke run, `docs/evidence/agents/smoke-summary.md`). Hooks were seen firing in headless runs on 18 Nov and in one interactive session on 19 to 20 Nov: `.kiro/hooks/logs/blocks.jsonl` had 13 lines (3 `no-secret-read`, 10 `protect-kiro`, all on shell commands the assistant ran) and `sessions.jsonl` had 15 `Stop` rows for session `sess_208c894f-6a14-49ea-b7ea-3fa1cf219c87` (47 rows in all) at 03:11 UTC on 20 Nov 2026, in an interactive Kiro CLI session, so `PreToolUse` blocks (`no-secret-read`, `protect-kiro`) and the `Stop` hooks (`session-log`) are seen firing there (count again with `wc -l` before quoting). Still unproven: that Kiro honours a blocking `Stop` result from `stop-gate`, `PostTaskExec`, and that a hook fires inside a workflow step. The hook runner passing proves the scripts; the log lines are the proof of firing. Hooks fire only when the workspace root is `tatsuniya/`. The hands-off run is started in the owner's own session: `docs/START-HERE.md`, "Run it hands-off".

## What is here

| Path | Contents |
| --- | --- |
| `steering/` | 20 files. `always` (5): `product-and-scope`, `fright-and-safety`, `honesty`, `cultural-respect-and-content-safety`, `evidence-and-devlog`. `fileMatch` (9): `dread-budget` (split out of `fright-and-safety` on 20 Nov 2026), `domain-reader-engine`, `stage-contract`, `interfaces`, `framework-pins`, `mcp-and-tools`, `narration-pipeline`, `start-on-cloudflare`, `tech-and-budgets`. `auto` (5): `design-quality` (inner-page polish and the visual review gate, D8), `domain-sources-and-orthography`, `orthography-and-provenance`, `tale-pipeline`, `testing`. `manual` (1): `art-direction` (the AWS steering was removed on 20 Nov 2026, host is Cloudflare, D12) |
| `specs/` | Ten specs, each with `requirements.md`, `design.md`, `tasks.md`: `tatsuniya` (umbrella), `reader-engine`, `fright-engine`, `corpus-and-tale-pipeline`, `library-offline-pwa`, `class-packet-and-exam-mode`, `judges-tour-and-pricing`, `marketing-site` (new, D9), `deploy`, `interfaces`. 277 tasks, none ticked (`docs/traceability.md`: 109 requirements, 550 criteria, all covered; `TATSU-R7` and tasks 5.1 to 5.7 cover the autopilot kit) |
| `hooks/*.json` | 23 hooks in 22 files (v1 schema, table below; patches 5, 6 and 7 were applied by the owner on 18 Nov 2026: `audio-label` added, and the one-shock `fright-budget` and `silence-check` replaced by the dread budget); scripts and helpers in `hooks/scripts/` |
| `hooks/fixtures/` | A violating and a compliant fixture folder for each of 14 rules (`ls .kiro/hooks/fixtures`) |
| `hooks/tests/run.mjs` | The one hook test runner (`node .kiro/hooks/tests/run.mjs`) |
| `hooks/manifest.lock` | SHA-256 of the owner-only files; the stop-gate backstop for edits the shell guard cannot see |
| `agents/` | Sixteen JSON agents (table below; models in the table below, credits in `../docs/AUTOPILOT.md`) |
| `workflows/` | Eight flat JSON workflows (D24; nested workflows are not supported, the conductor chains them, map in `scripts/ledger.mjs` `STAGE_WORKFLOWS`): `deliver-spec-tasks`, `compile-and-audit-a-tale` (now with the `sound-designer`), `render-plates`, `narrate-a-tale` (live run only with the key, a cap and a probe), `visual-gate`, `demo-rehearsal`, `deploy-and-verify`, `submission-readiness`. `scripts/tests/workflows.test.mjs` checks them; kiro-cli has no workflow validate command |
| `skills/` | Twenty-one (the four added on 18 Nov 2026 are `orca-lanes`, `sound-design`, `fright-and-safety-rules` and `design-quality`; all four are bound to agents with `skill://`):  `new-tale`, `compile-tale`, `proofread-transcript`, `hausa-review`, `synthetic-narration` (merged on 20 Nov 2026 from the old Spitch-only skill), `narration-handoff`, `plate-brief-art-direction`, `tale-eval`, `deploy`, `submission-checklist`, `kiro-writeup`, `marketing-design-taste` (new, D9), the new `autopilot-run`, plus the four plays: `narrate-tale`, `browser-qa-matrix`, `device-dogfood`, `provenance-checker` |
| `settings/mcp.json` | Three servers: `playwright`, `context7`, `cloudflare-docs`, all enabled (two unused disabled servers were removed on 20 Nov 2026). Reasons and evidence in `.kiro/steering/mcp-and-tools.md` and `docs/kiro-usage-tracker.md` |
| `../powers/tatsuniya/` | Kiro power v0.1.0 (`plugin.json`, `mcp.json`, twenty skills (adds `orca-lanes` and `sound-design`), including `autopilot-run`, `submission-checklist`, `marketing-design-taste` and `design-quality` added on 18 Nov 2026); installed locally (17 Nov 2026; reinstalled with 14 skills, then with 17, then with 18, then with 20 on 18 Nov 2026; `diff -r` identical, `docs/evidence/power-install-orca.txt`), not published |
| `../.kiroignore` | Hides `.env*`, keys, audio masters, the Spitch spike output and answer key, dumps, build output; carries licensing notes |
| `../AGENTS.md` | Short rules for any agent, pointing here |
| `../scripts/` | The autopilot kit, each with tests in `scripts/tests/`: `ledger.mjs` (run state), `agent-smoke.mjs`, `checkpoint.sh` (local commit on `autopilot/run-1`, owner runs it), `review-board.mjs`, `morning-report.mjs`, `apply-review.mjs` (owner signs with `REVIEW_AS_OWNER=1`); plus `narrate.mjs`, `check-provenance.mjs`, `fetch-scan.mjs`, `qa-matrix.mjs`, `traceability.mjs`, `kiro-ready.mjs`, `check-tale-sync.mjs`. Runbook: `../docs/AUTOPILOT.md`; prompt: `../docs/AUTOPILOT-PROMPT.md` |
| `../docs/` | `build-plan.md` and `product-and-architecture-plan.md` (plans; the specs win), `interfaces.md`, `ui/screens.md`, `spec-issues.md`, `traceability.md`, `framework-pins.md`, `hook-patches.md`, `devlog.md`, `kiro-usage-log.md`, `START-HERE.md`; `hosting-options.md` is a deliverable of DEPLOY 4.1 and does not exist yet |

## Hooks and the event that enforces them

A failing Post* hook only warns the user and the agent never sees it, so a rule the agent must obey is a `PreToolUse` hook (exit 2 returns the reason to the agent) or the `Stop` gate. Names are the ones used by the working hooks of the reference repos and the installed binary's schema (`docs/hook-patches.md`, patch 1).

| Hook | Event | Rule |
| --- | --- | --- |
| `guard-secrets` | PreToolUse (write) | No `.env*`, keys or key-shaped content |
| `no-secret-read` | PreToolUse (read, grep, glob, shell) | No reading `.env*` or key files |
| `protect-kiro` | PreToolUse (write, shell) | No edits to `.kiro/hooks/**` or `.kiroignore`; the shell guard is text-based and bypassable, the manifest is the backstop |
| `tick-gate` | PreToolUse (write) | A task is ticked only after the tests were green on this tree |
| `fright-budget` | PreToolUse (write) | Tale JSON: the shock and dread budget, and `review.haSha256` matching `beats[].ha` |
| `silence-check` | PreToolUse (write) | Silence before a run of high dread |
| `reduced-motion-fallback` | PreToolUse (write) | Every animation has a reduced-motion override |
| `provenance-lock` | PreToolUse (write) | Tale JSON: no `complete` without a named human reviewer and date, the "Modern Boko draft" label never hidden, real hooked letters in NFC, a beat's audio belongs to its own tale |
| `no-ai-plot-text` | PreToolUse (write) | Tale JSON: beats match the corpus transcript's Hausa paragraphs, every beat names its `sourcePage`, no `...` omissions, no AI markers |
| `no-external-requests` | PreToolUse (write) | No request that leaves the origin |
| `self-hosting` | PreToolUse (write) | No analytics or tracker SDK; no third-party origin for fonts, scripts, styles, images or connections |
| `bundle-budget` | PreToolUse (write) | Reader JS within 200 KB gzipped |
| `a11y-min-target` | PreToolUse (write) | Controls at least 44 px, text at least 12 px |
| `stop-gate` | Stop | Fast-scope gate at the end of a turn (manifest of protected files, changed-file scan), blocking at most 3 times per session. That Kiro honours a blocking Stop result is unverified |
| `session-log` | Stop | One line per finished turn to `logs/sessions.jsonl` |
| `devlog-auto` | Stop | Appends `[auto]` entries to `docs/devlog.md` |
| `build-state-on-start`, `build-state-after-compaction` | SessionStart, PostCompact | Re-inject build state |
| `session-rules` | SessionStart (agent) | Restates the rules |
| `pre-task-reminder` | PreTaskExec (agent) | Reminder only |
| `red-first-reminder` | PostFileCreate (agent) | Reminder to write the test first |
| `post-task-verify` | PostTaskExec | Runs the gate; the event did not fire in headless `/spec run` in an earlier project, so `stop-gate` is the real check |

## Agents

All sixteen load (the original eighteen validated with `kiro-cli agent validate --path`, exit 0 for each, 18 Nov 2026; `device-dogfood` and `review-pack-builder` were dropped on 19 Nov 2026, `a11y-perf-auditor` moved to `auto`; the sixteen were not re-validated with kiro-cli after that change) and load with `kiro-cli agent list` run in this directory. Every agent sets `"model"` (the four reviewer lanes `claude-opus-5.5`, everyone else `auto`), has `includeMcpJson: false` with only the MCP servers it needs bound in `mcpServers`, skills bound as `skill://` resources, no `*` tool, no blanket shell allow, deny rules for push, reset, clean, checkout (and for commit and add, except the engineer's local `git add <files>` and `git commit -m` on `autopilot/run-1`, D24), stash, `TATSU_OWNER_EDIT`, for writes to the owner-only hook paths, `.kiroignore`, the manifest, `.kiro/agents/**`, `.kiro/settings/**`, `docs/RUN-LEDGER.json` and `.env*`, and for reads of `.env*`, keys and raw audio. `scripts/tests/agents.test.mjs` checks all of this (and that every workflow step's `modelId` equals its agent's model) without spending credits. None of the new agents has run on real work yet.

| Agent | Model | Role | May write |
| --- | --- | --- | --- |
| `tatsuniya-conductor` | auto | The in-session autopilot: reads the ledger, drives lanes by subagent, never edits | nothing (the ledger only through `scripts/ledger.mjs`) |
| `tatsuniya-engineer` | auto | Builder | Anything except hooks, settings, agents, spec `tasks.md`, golden corpus, audio, art and the contract |
| `tale-compiler` | auto | Builder | `public/data/tales/**`, `corpus/clean/*.boko.md` |
| `transcript-proofreader` | auto | Pre-checks paragraphs against fetched scan pages; proposals only, never "proofread" | `corpus/proofread/*.md`, `*.proposals.json` |
| `plate-brief-writer` | auto | Scene briefs | `art/briefs/*.md` |
| `plate-renderer` | auto | Renders an empty plate and a creature cutout with agy, converts to AVIF and WebP | `art/briefs/*.md`, `public/art/**` |
| `sound-designer` | auto | Synthesised WebAudio fright sound, red first | `src/**`, `tests/**`, `e2e/**` |
| `fright-director` | auto | Advisor (returns a patch) | nothing |
| `narration-pipeline` | auto | Plans and checks narration (fake provider here) | narration manifests |
| `tatsuniya-qa` | auto | Browser QA matrix | `docs/evidence/qa/**` |
| `provenance-checker` | auto | Checks cited pages against the public scan | `docs/evidence/provenance/**` |
| `tale-auditor` | claude-opus-5.5 | Independent tale audit | nothing |
| `task-auditor` | claude-opus-5.5 | Independent task check; the only lane that ticks | spec `tasks.md` checkboxes only |
| `a11y-perf-auditor` | auto | Independent browser audit | `docs/evidence/ui/**` |
| `visual-reviewer` | claude-opus-5.5 | Reviews screenshots at 360x800, 390x844 and 1440x900 | `docs/evidence/visual/**` |
| `tatsuniya-reviewer` | claude-opus-5.5 | Independent diff review | `.kiro/workflow-output/**` |

A builder never audits its own work and never ticks a task. Ticks follow a `task-auditor` DONE and pass through `tick-gate`.

## Power and MCP

- The power `tatsuniya` was installed with `kiro-cli powers install` and listed by the `kiro_powers` tool with its ten skills on 17 Nov 2026 (reinstalled with fourteen, then seventeen, on 18 Nov 2026: `diff -r` printed nothing each time; `docs/evidence/power-install.txt`) and servers `context7` and `cloudflare-docs`. `kiro-cli powers uninstall tatsuniya` removes it.
- `kiro-cli mcp list` shows the five servers of `settings/mcp.json`. Whether `cloudflare-docs` connects inside a Kiro session was not tested; its `tools/list` was answered by `curl` on 17 Nov 2026.

## The four plays (18 Nov 2026)

Each is a script that was really run, a skill, and an agent. None of the four agents has run; the scripts were run by hand by an assistant session.

| Play | Script and tests | Skill, agent | Result on disk | Not done |
| --- | --- | --- | --- | --- |
| 1 Narration | `scripts/narrate.mjs`, `scripts/tests/narrate.test.mjs` | `narrate-tale`, `narration-pipeline`, workflow `narrate-a-tale`, steering `narration-pipeline` | 22 tests today (22 recorded first, 20 in a mid-pass re-run after the owner removed the licence-warning handling, 22 again after three licence-gate tests replaced one; the removal is inferred, git has no history); dry run only (`docs/evidence/narrate-run.txt`) | **Live Spitch run not yet done in this repo's record**: the key is the owner's and was valid on 17 Nov 2026 (voices 200, one Hausa synthesis 200); the licence gate was removed 17 Nov 2026 by owner decision, but `scripts/narrate.mjs` still reads the deleted file (TATSU-SI-54) |
| 2 Browser QA | `scripts/qa-matrix.mjs` | `browser-qa-matrix`, `tatsuniya-qa` | 36 combinations; PASS 420, FAIL 0, UNVERIFIED 36 (`docs/evidence/qa/`) | The built reader does not exist; only the mocks were tested |
| 3 Device dogfood | none (agent-device by hand) | `device-dogfood`, `device-dogfood` | Emulator run: 1 FAIL, 1 UNVERIFIED (`docs/evidence/device/README.md`) | No real phone; old Chrome 91 only |
| 4 Provenance | `scripts/check-provenance.mjs`, `scripts/lib/provenance.mjs`, `scripts/tests/provenance.test.mjs` | `provenance-checker`, `provenance-checker` | PASS 19, WARN 1, FAIL 1, UNCITED 82, LOW 10, BLOCKED 0 (`docs/evidence/provenance/all.txt`) | 82 rows uncited; a match proves the text is on the page, not that the transcription is right |

`node --test ./scripts/tests/narrate.test.mjs ./scripts/tests/provenance.test.mjs` reported 33 tests, 33 pass, on 18 Nov 2026.

## Checks that exist

`node .kiro/hooks/tests/run.mjs`, `node scripts/kiro-ready.mjs` (static; `--live` spends credits and has not been run in this pass), `node scripts/traceability.mjs --check`, `node scripts/check-tale-sync.mjs`. `.github/workflows/ci.yml` exists (one `kiro` job: hook suite, traceability check, `check-tale-sync.mjs`); it has never run because the repository has no remote.
