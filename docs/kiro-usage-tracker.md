# Kiro usage tracker

One page for judges: which Kiro features Tatsuniya uses, where they live, what each one enforces, and the evidence. **The 2 Dec block below wins over the 26 Nov block, which replaces the 17 Nov counts; the feature table further down still carries its 17 to 20 Nov wording in places (marked "17 Nov" or older) and the 26 Nov block wins where they differ.** The day-by-day story is `devlog.md`.

## Re-read on 2 Dec 2026 (`date`: Wed Dec  2 15:55:53 WAT 2026)

This block wins over the 26 Nov block below where they differ. Only the figures below were re-read; every other 26 Nov figure stands as dated.

| Item | Value on 2 Dec | Command or file |
|---|---|---|
| Spec tasks | 237 ticked, 44 open (26 Nov: 226 and 55) | `cat .kiro/specs/*/tasks.md \| grep -cE '^\s*- \[[xX]\]'` and `'^\s*- \[ \]'` |
| `blocks.jsonl` | 162 lines: `protect-kiro` 135, `no-secret-read` 7, `tick-gate` 7, `a11y-min-target` 4, `reduced-motion-fallback` 3, `stop-gate` 3, `audio-label` 1, `fright-budget` 1, `guard-secrets` 1; 142 are shell commands (`execute_bash`), 20 are file edits or `Stop` | `wc -l`; a Python count of the `hook` and `tool` fields |
| `sessions.jsonl` | 1068 lines, 799 distinct session ids; last row 2026-11-28T08:48:06Z | `wc -l`; `grep -o '"session":"[^"]*"' \| sort -u \| wc -l` |
| Hook runner | `1450/1450 checks passed.` | `node .kiro/hooks/tests/run.mjs` |
| Tale check | `8 tale file(s) checked, 0 fault(s), 1 warning(s)` | `node scripts/verify-tales.mjs` |
| Commits | 112 on `autopilot/run-1`, HEAD `f63efea` | `git log --oneline \| wc -l` |
| Audio | 166 manifest entries (16, 45, 50, 16, 10, 10, 19), all model `gemini-3.8-flash-tts` | `public/audio/*/manifest.json` |
| Cloudflare | `Read 545 files`, 1675.10 KiB (403.13 KiB gzip), bindings `env.DB` and `env.WRITE_LIMITER`; **not deployed** | `npx wrangler deploy --dry-run` |
| Ledger | 60 distinct `wf_` ids, 53 `VERDICT` strings (26 Nov: 66 and 23; the 26 Nov count used another pattern, so the two are not comparable); status `RUNNING`, last update 2026-11-27T02:13:49Z | `grep -o 'wf_[a-f0-9]\{8,\}' docs/RUN-LEDGER.json \| sort -u \| wc -l`; `grep -c VERDICT` |
| Gate | `20 passed, 0 failed, 0 skipped` (1890 unit, 912 e2e, 5 preview; 1086 script tests run separately) on the 2 Dec tree with the parity specs, run in this session (`npm run build && npm run verify`) | `npm run build && npm run verify`, 2 Dec |
| Morning report | regenerated 2026-12-02T14:56Z; its ledger sections still stop at 27 Nov because the ledger does. Its hooks self-check line (1060 and 160) is a ledger note from 26 Nov, not a 2 Dec reading | `node scripts/morning-report.mjs` (output git-ignored) |

### The eight workflows: ran or not run (TATSU 5.9)

"Ran" needs a run id or a log line below. The proof is the conductor's own ledger text and the devlog, written during the run; it is not a Kiro-written log, and this pass did not re-read the run outputs. Hooks inside a workflow step stay unproven.

| Workflow | Ran? | Proof |
|---|---|---|
| `deliver-spec-tasks` | ran | `docs/devlog.md` line 19 (workflow `wf_9263773e7dfe9a1f`, "final step", tick step left 1.2 and 1.5 open) and line 100 (`wf_8833a73d4739af8a`, tick step); ledger note 2026-11-23T18:15Z "Started wf deliver-deploy-5.1-5.2". Caveat: these entries name the run id and the recipe's `tick` step, not the file name `deliver-spec-tasks`; `docs/AUTOPILOT.md` assigns this recipe to those stages |
| `compile-and-audit-a-tale` | ran (`auta-dodo`, four attempts) | Ledger notes: 2026-11-24T00:24Z aborted `wf_a5162e78b06794d5`; 01:04Z `wf_029bb9fb86c387bb` NEEDS_CHANGES; 01:18Z aborted `wf_17f25cc6d5ed93ea`; 05:09Z `wf_5067afdedef14371` VERDICT PASS; commit `6fa6ad9` (auta-dodo tale) |
| `render-plates` | ran (`auta-dodo`, `gizo-greedy-birds`) | Ledger notes: 2026-11-24T05:50Z `wf_f8794e567a9de5c7` "VERDICT: REJECTED" (lair, dawn, court); 11:19Z `wf_63263bb80f524c31` (four plates accepted, lair re-placed); 23:59Z `wf_7dbce7d04e4b7ad4` (gizo, first review rejected s1 to s5) |
| `narrate-a-tale` | ran, live (`gizo-greedy-birds`, `dodo-magic-door`, `cheated-death`, `baby-witch-town`) | Ledger notes: 2026-11-25T00:56Z `wf_8c215beda154a7e4` PASS 10 of 10; 10:55Z `wf_c738b9cbce91a01b` 16 of 16; 13:44Z `wf_8600073c7ecda779` 50 of 50; commits `bf9fc04` (429 then 402) and `f091f17` (45 of 45); `public/audio/*/manifest.json` |
| `visual-gate` | ran (`auta-dodo` rounds 1 to 5, other tales) | Ledger notes: 2026-11-24T05:59Z `wf_8f81a402aacb30c3`; 11:55Z `wf_3013fc5337cba2b6` r4 CHANGES REQUESTED; 22:20Z `wf_1980b1aa24be92af` r5; 23:45Z r5 pass 3 APPROVED (agent-checked); verdict file `docs/evidence/visual/ui-auta-dodo-r5-verdict.md` |
| `demo-rehearsal` | **not run** | No hit for the name in `docs/RUN-LEDGER.json`; the devlog and decisions mention it only as a definition (`docs/devlog.md` lines 150, 152, 244) |
| `deploy-and-verify` | **not run** | No hit in the ledger, the devlog entries or the evidence folder; nothing is deployed |
| `submission-readiness` | **not run** | No hit in the ledger; the devlog mentions it only as a definition (line 39) |

Check: `for w in <the eight names>; do grep -c "$w" docs/RUN-LEDGER.json; done` printed 0 for `deliver-spec-tasks`, `demo-rehearsal`, `deploy-and-verify` and `submission-readiness` (so the `deliver-spec-tasks` proof is the devlog, not the ledger), and 3, 18, 2 and 20 for `compile-and-audit-a-tale`, `render-plates`, `narrate-a-tale` and `visual-gate`.

## Measured on 26 Nov 2026 (`date`: Thu Nov 26 17:00:24 WAT 2026; re-measured after the seven tale audits)

| Item | Value | Command or file |
|---|---|---|
| Gate | `verify: 20 passed, 0 failed, 0 skipped` | `npm run verify` |
| Unit / e2e / e2e-preview / script tests | 1825 (200 files) / 794 / 5 / 1076, none skipped | steps of `npm run verify` |
| Hook runner | `1450/1450 checks passed.` | `node .kiro/hooks/tests/run.mjs` |
| Spec tasks | 226 ticked, 55 open, 10 specs | `grep -cE '^\s*- \[x\]'` and `'- \[ \]'` per spec task list; the last `sessions.jsonl` row reads `ticked 226, open 55` |
| `blocks.jsonl` | 160 lines (158 at the start of this pass; two more `protect-kiro` blocks came from this pass's own shell commands): `protect-kiro` 134, `tick-gate` 7, `no-secret-read` 7, `a11y-min-target` 4, `reduced-motion-fallback` 3, `stop-gate` 2, `audio-label` 1, `fright-budget` 1, `guard-secrets` 1 | `wc -l`; `grep -o '"hook":"[^"]*"' \| sort \| uniq -c` |
| `sessions.jsonl` | 1061 lines, 798 distinct session ids | `wc -l`; `grep -o '"session":"[^"]*"' \| sort -u \| wc -l` |
| `.kiro` inventory | 10 specs, 21 steering files, 22 hook files, 16 agents, 8 workflows, 21 skills, 1 power | `ls` of each folder |
| Workflow run ids in the ledger | 66 distinct `wf_` ids (`grep -o 'wf_[a-f0-9]\{8,\}'`); 23 `VERDICT` lines | `docs/RUN-LEDGER.json` (outputs of each run not re-read this pass) |
| Commits | 93 on `autopilot/run-1` before this pass's two commits; 43 since 24 Nov (`git log --since=2026-11-24`) | `git log --oneline \| wc -l`; `git log --since=2026-11-24 --oneline \| wc -l` |
| Tales | 7 compiled, 166 beats, 166 with synthetic Gemini audio, all `needsNativeReview: true`, `review.by: null` | `public/data/tales/*.json`, `public/audio/*/manifest.json` |
| Tale audit | `verify-tales`: 8 files, 0 faults, 1 warning. `tale-auditor` VERDICT: PASS for all 7 launch tales (`dodo-magic-door` after a round-2 re-check; agent-checked, auditor model self-reported). See `docs/tale-audits.md` | `node scripts/verify-tales.mjs`; `docs/RUN-LEDGER.json` |
| Visual gates | reader d41-r1: NOT APPROVED after 2 rounds (should-fix only, no blockers); marketing d41-r1: APPROVED. Agent-checked | `docs/evidence/visual/ui-d41-*-verdict.md` |
| Cloudflare | `wrangler deploy --dry-run` reads 497 files; **not deployed** | `npx wrangler deploy --dry-run` |

What is seen live (from the logs): `PreToolUse` blocks by `protect-kiro`, `tick-gate`, `no-secret-read`, `a11y-min-target`, `reduced-motion-fallback`, `audio-label`, `fright-budget`, `guard-secrets` and `stop-gate` (each has a line in `blocks.jsonl`), and the `Stop` hook `session-log` (rows in `sessions.jsonl`). Most `protect-kiro` and `no-secret-read` lines refused the assistant's own shell commands. Still not proven: that Kiro honours a blocking `Stop` result, that `PostTaskExec` fires, and that a hook fires inside a workflow step. A workflow counts as run only where its id is in the ledger.

Not done: native Hausa review (no signature), human narration, forced alignment of words (timings are duration-estimated), a deploy, CI on a remote.

Rows below that say "Spitch", "13 agents", "none has run" or "not seen live" are the 17 to 20 Nov wording. Narration now goes through Gemini 3.8 Flash TTS (`config/voices.json`, manifests label `synthetic`, provider `gemini`); the live calls hit Gemini HTTP 429, then 402, on 26 Nov before `baby-witch-town` finished (devlog, commits bf9fc04 and f091f17).

## Older notes (17 Nov 2026, kept for the record)

Generated evidence (written by hooks, not by hand):
- `.kiro/hooks/logs/blocks.jsonl`: every write a guard hook refused (now present, see above).
- `.kiro/hooks/logs/sessions.jsonl`: one line per finished agent turn (`session-log` hook; now present).
- `[auto]` entries in `docs/devlog.md`: commit subjects and tasks ticked (`devlog-auto` hook).
- `.kiro/hooks/logs/green.json`: the last green fingerprint written by `stop-gate` or `post-task-verify`. It is machine-local and git-ignored; it records that the gate script ran, not that Kiro called it.

## Features

| Kiro feature | Where | What it does here | Status | Evidence |
|---|---|---|---|---|
| Spec-driven development | `.kiro/specs/{tatsuniya,reader-engine,fright-engine,corpus-and-tale-pipeline,library-offline-pwa,class-packet-and-exam-mode,judges-tour-and-pricing,deploy,interfaces}/` | Requirements (EARS, `TATSU-R*` and per-spec ids), design with correctness properties, ordered red-first tasks that each name a test and requirement ids | Nine specs, 3 files each; 64 requirement headings; 143 tasks, **0 ticked, 143 open** (counted with `grep -cE '^\s*- \[ \]'` and `'- \[x\]'` per `tasks.md`). Nothing has been built, so nothing is ticked | `tasks.md` files, `docs/spec-issues.md` (50 entries), `docs/traceability.md` |
| Traceability | `scripts/traceability.mjs`, `docs/traceability.md` (555 lines) | Requirement to task to named test; `--check` exits 1 on a stale file, a task citing a missing id or a criterion no task cites | Script works; covers unbuilt work | `node scripts/traceability.mjs --check` printed `traceability.md is current` |
| Interfaces | `docs/interfaces.md` (620 lines, 18 sections), spec `interfaces` (22 tasks), steering `interfaces.md` | Exact shapes, errors, owner and implementing task for every boundary: tale schema, stage contract, reader API, routes, service worker, IndexedDB, Spitch adapter, script CLIs, hooks, MCP, deploy | Written; no interface is implemented, none ticked | the files; `docs/spec-issues.md` |
| Steering | `.kiro/steering/*.md` (19: always 5, fileMatch 8, auto 4, manual 2) | always (5): honesty, cultural respect and content safety, evidence and devlog, fright and safety, product and scope. fileMatch (7): domain-reader-engine, framework-pins, interfaces, mcp-and-tools, stage-contract, start-on-cloudflare, tech-and-budgets. auto (4): domain-sources-and-orthography, orthography-and-provenance, tale-pipeline, testing. manual (2): art-direction, start-on-aws | Defined; not seen live (no session showed a file loading) | front matter of each file |
| Hooks (definitions) | `.kiro/hooks/*.json` (22 files), `scripts/` (25 files) | 13 PreToolUse guards (`fright-budget`, `silence-check`, `reduced-motion-fallback`, `protect-kiro`, `tick-gate`, `no-secret-read`, `guard-secrets`, `provenance-lock`, `no-ai-plot-text`, `no-external-requests`, `self-hosting`, `bundle-budget`, `a11y-min-target`); Stop (3: `stop-gate`, `session-log`, `devlog-auto`); SessionStart (2: `build-state`, `session-rules`); PostCompact (1: `build-state`'s second entry); PreTaskExec (`pre-task-reminder`), PostTaskExec (`post-task-verify`), PostFileCreate (`red-first-reminder`) | Trigger counts from `grep -ho '"trigger": *"[A-Za-z]*"' .kiro/hooks/*.json`. Suite green. **Not seen live** | `node .kiro/hooks/tests/run.mjs` printed `1132/1132 checks passed.` and `All hook checks passed.` |
| Hook fixtures | `.kiro/hooks/fixtures/` (14 rule directories) | Violating and compliant case per guard; shell variants for `protect-kiro` and `no-secret-read` | Match the scripts: the 1132 checks include every fixture in 8 payload shapes | `tests/run.mjs` |
| Hook self-protection | `protect-kiro` plus `.kiro/hooks/manifest.lock` | Write-tool edits to `.kiro/hooks/**` and `.kiroignore` are refused by path; the shell guard matches command text and **can be bypassed**; the SHA-256 manifest is checked by `stop-gate` and `post-task-verify`, which makes an edit visible but cannot prevent it | Script tested only | `docs/hook-patches.md` patch 2, "Honest limits" |
| Custom agents | `.kiro/agents/*.json` (13; the four plays' agents `narration-pipeline`, `tatsuniya-qa`, `device-dogfood`, `provenance-checker` are rows below; the first nine): `tale-compiler`, `tale-auditor`, `fright-director`, `plate-brief-writer`, `transcript-proofreader`, `a11y-perf-auditor`, `tatsuniya-engineer`, plus the independent `task-auditor` and `tatsuniya-reviewer` | Lane agents with `fs_read` and `fs_write` limits; auditor and reviewer are read-only lanes that never self-audit | Load and validate; **never run**, so the permission rules are untested | `docs/evidence/agent-list.txt` (`kiro-cli agent list`, kiro-cli 3.4.0) |
| Skills | `.kiro/skills/` (21 on 18 Nov 2026, adding `orca-lanes`, `sound-design`, `fright-and-safety-rules`, `design-quality`; the earlier count was 15: the 11 below plus `narrate-tale`, `browser-qa-matrix`, `device-dogfood`, `provenance-checker`) | `compile-tale`, `deploy`, `hausa-review`, `kiro-writeup`, `narration-handoff`, `new-tale`, `plate-brief-art-direction`, `proofread-transcript`, `spitch-narration`, `submission-checklist`, `tale-eval` | Defined; not seen live | `SKILL.md` files |
| Orca lanes (skill) | `.kiro/skills/orca-lanes/SKILL.md`; bound to conductor, plate-renderer, tatsuniya-qa, visual-reviewer | Uses Orca only when `orca status` is ready; read and browse commands only (terminal/worktree create denied, owner-run); sequential fallback | Tested once on 18 Nov 2026 (360x800 screenshot) | `docs/evidence/orca/README.md`, `docs/evidence/agents/smoke-run-orca.txt`, D23 |
| Workflows | `.kiro/workflows/*.workflow.json` (8, D24) | `render-plates`, `visual-gate`, `demo-rehearsal`, `narrate-a-tale`, `compile-and-audit-a-tale`, `submission-readiness`, `deliver-spec-tasks`, `deploy-and-verify` (never deploys: the owner releases) | JSON parses; every agent named exists; **five of the eight have run, three have not** (2 Dec block above; 17 Nov wording was "none has run") | `.kiro/workflows/` |
| Power | `powers/tatsuniya/` (`plugin.json`, `mcp.json`, README, 14 skills) | Portable skills (tale text rules, fright and safety, Hausa review, narration, Spitch, new tale, plate brief, eval, proofread, compile) with Context7 and the Cloudflare docs server | Installed locally with `kiro-cli powers install`; the `kiro_powers` tool lists it and read one skill; **not published** | `docs/evidence/power-install.txt`, `docs/HANDOVER.md` |
| Narration pipeline (Spitch) | `scripts/narrate.mjs`, `scripts/tests/narrate.test.mjs`, agent `narration-pipeline`, skills `narrate-tale` and `synthetic-narration`, steering `narration-pipeline`, workflow `narrate-a-tale` | Hash-keyed, rate-limited, synthetic narration for one tale, with a dry run and a fake provider; the agent may plan and check but cannot make a live call or write human audio | Script and tests built red first: 22 of 22 passed when recorded (`docs/evidence/narrate-run.txt`); a mid-pass re-run showed 20 tests (two licence-warning tests gone with the owner's change; inferred, git has no history). After the review fix (a non-CONFIRMED licence sends real-provider output to `build/narration-review/<slug>/`; one test replaced by three) the file holds 22 tests, 22 pass. **Live run BLOCKED** (needs `SPITCH_API_KEY`); agent and workflow not run; proposed hook `audio-label` not applied | `docs/evidence/narrate-red.txt`, `docs/evidence/narrate-run.txt`, `docs/devlog.md` (section Kiro usage log) row 18 Nov, `docs/hook-patches.md` patch 5 |
| MCP: build time | `.kiro/settings/mcp.json` | Enabled: `playwright` 0.0.85, `context7` 4.7.3, `cloudflare-docs` (hosted). Two disabled entries (an AWS docs server and a local scanner) were removed on 20 Nov 2026 | Configured; Context7 answered `initialize` and the Cloudflare server answered `tools/list` when probed outside Kiro; none used from a Kiro session | `.kiro/steering/mcp-and-tools.md` |
| MCP: the product | none | Tatsuniya has no product MCP server. Nothing is claimed | n/a | `.kiro/steering/mcp-and-tools.md` |
| Readiness check | `scripts/kiro-ready.mjs` | Static check of the `.kiro` tree, hook names, MCP pins, decisions, named paths. `--live` starts each agent once and spends credits | Static mode run 17 Nov before this pass: `PASS 148 FAIL 3 MANUAL 3 PLANNED 12`; the 3 FAIL rows were this pass's missing docs. `--live` **not run** | `docs/devlog.md` entry 17 Nov, "judge-facing docs" |
| Property-based testing | named by design properties and tasks (`_Properties:` lines) | Each correctness property becomes a test | **Not built**: no `src/`, no test code | `.kiro/specs/*/design.md` |
| CI | `.github/workflows/ci.yml` | Hook suite, traceability check, tale sync check on push and pull request | Parses as YAML; **has never run** (no remote) | `python3 yaml.safe_load` on the file |

## Honest gaps

- Hooks: see the 26 Nov block at the top for the log counts and what is seen live. Superseded text from 20 Nov removed: it said there was no application code and no ticked task; on 26 Nov application code exists and 226 tasks are ticked. Still unproven: that Kiro honours a blocking `Stop` result from `stop-gate`, `PostTaskExec`, and that a hook fires inside a workflow step. Every "Defined" in the table means the file exists and its script or JSON checks pass, and nothing more.
- Writes made through the shell skip PreToolUse hooks; record any such write in the Kiro usage log section of `docs/devlog.md`.
- Hooks fire only when the Kiro workspace root is `tatsuniya/`.

## How to check it yourself

```
node .kiro/hooks/tests/run.mjs          # every hook against its fixtures
node scripts/traceability.mjs --check    # docs/traceability.md is current
node scripts/kiro-ready.mjs              # static readiness (takes minutes)
kiro-cli agent list                      # the thirteen agents load
cat .kiro/hooks/logs/blocks.jsonl        # real refused writes (file absent until one happens)
```

## Browser QA matrix (18 Nov 2026)

| Kiro feature | Where | What it does | Status | Evidence |
|---|---|---|---|---|
| Agent + skill + Playwright | `.kiro/agents/tatsuniya-qa.json`, `.kiro/skills/browser-qa-matrix/`, `scripts/qa-matrix.mjs` | 36-combination matrix (viewport x fright x reduced motion) on the two mocks; writes only under `docs/evidence/qa/` | Script run for real (420 PASS, 0 FAIL, 36 UNVERIFIED after one mock fix). Agent validates (exit 0) but has **not run** | `docs/evidence/qa/defects.md`, `results.json` |

## Android device dogfood (18 Nov 2026)

| Kiro feature | Where | What it does | Status | Evidence |
|---|---|---|---|---|
| Agent + skill + agent-device | `.kiro/agents/device-dogfood.json`, `.kiro/skills/device-dogfood/` | Loads the mocks on an Android emulator at 360x640 and records screenshots, touch-target, text-size and old-browser findings; writes only under `docs/evidence/device/` | Run by hand once (Chrome 91 emulator): 1 FAIL, 1 UNVERIFIED, several findings. Agent validates (exit 0) but has **not run** | `docs/evidence/device/README.md` |

## Provenance checker (18 Nov 2026)

| Kiro feature | Where | What it does | Status | Evidence |
|---|---|---|---|---|
| Agent + skill + script | `.kiro/agents/provenance-checker.json`, `.kiro/skills/provenance-checker/`, `scripts/check-provenance.mjs` | Fetches the public archive.org OCR of the source scans (plain HTTP, no key, throttled, cached) and checks that each tale's cited pages exist and its title and first and last sentences appear there (fuzzy match, threshold 0.80). Writes only under `docs/evidence/provenance/` | Script run for real over all candidates: PASS 19, WARN 1, FAIL 1, UNCITED 82, LOW 10, BLOCKED 0. 13 provenance tests pass. Agent validates (exit 0) but has **not run** | `docs/evidence/provenance/all.txt`, `scripts/tests/provenance.test.mjs` |

## Plays and the power (18 Nov 2026)

| Kiro feature | Where | What it does | Status | Evidence |
|---|---|---|---|---|
| Power | `powers/tatsuniya/` (14 skills) | The four plays travel with the power. Their skills name scripts that exist only in this repository | Reinstalled with `kiro-cli powers install` (`Updated power "tatsuniya"`); `diff -r` identical; not published | `docs/evidence/power-install.txt` |
| Specs | `corpus-and-tale-pipeline` 4.9, 4.10; `reader-engine` 4.4, 4.5 | Tasks for the live narration run, provenance citations, QA on the built reader and device dogfood on the built reader | Added, unticked; traceability current (147 tasks, 0 ticked) | `node scripts/traceability.mjs --check` |

## Agent smoke run (18 Nov 2026)

One turn per agent with `kiro-cli chat --no-interactive --agent <name> --trust-tools=` (`scripts/agent-smoke.mjs`, 10 tests, red first; the script was removed on 20 Nov 2026 and is in git history). 18 of 18 loaded and answered. The `session-log` hook wrote 18 lines to `.kiro/hooks/logs/sessions.jsonl` and the `stop-gate` hook blocked each turn on one pre-existing `guard-secrets` finding in an owner-patch evidence file: both hooks fired in a real Kiro session with this workspace (this changes the "Honest gaps" above for those two hooks only; no guard has blocked a write, `blocks.jsonl` still does not exist). A self-reported model of "unknown" is the agent not knowing, not a failure: the configured `model` field is the authority, and the five reviewer lanes reported `claude-opus-5.5`. Credits are not printed by the CLI; the usage log has the labelled estimate.

| Agent | Configured model | Smoke result | Real work | Evidence |
|---|---|---|---|---|
| `a11y-perf-auditor` | `claude-opus-5.5` | PASS 40.4 s, reported `claude-opus-5.5` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `device-dogfood` | `auto` | PASS 25.1 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `fright-director` | `auto` | PASS 24.2 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `narration-pipeline` | `auto` | PASS 24.3 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `plate-brief-writer` | `auto` | PASS 24.8 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `plate-renderer` | `auto` | PASS 25.1 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `provenance-checker` | `auto` | PASS 24.3 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `review-pack-builder` | `auto` | PASS 24.4 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `sound-designer` | `auto` | PASS 23.8 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `tale-auditor` | `claude-opus-5.5` | PASS 36.5 s, reported `claude-opus-5.5` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `tale-compiler` | `auto` | PASS 24.7 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `task-auditor` | `claude-opus-5.5` | PASS 33.3 s, reported `claude-opus-5.5` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `tatsuniya-conductor` | `auto` | PASS 26.1 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `tatsuniya-engineer` | `auto` | PASS 27.2 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `tatsuniya-qa` | `auto` | PASS 26.5 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `tatsuniya-reviewer` | `claude-opus-5.5` | PASS 37.6 s, reported `claude-opus-5.5` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `transcript-proofreader` | `auto` | PASS 24.2 s, reported `unknown` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |
| `visual-reviewer` | `claude-opus-5.5` | PASS 35.3 s, reported `claude-opus-5.5` | Not yet run on real work | `docs/evidence/agents/smoke-run.txt` |

## Red-first record for the autonomy kit's scripts (review pass 1)

- Red output was captured for: `agents.test.mjs`, `agent-smoke.test.mjs`, `fetch-scan.test.mjs` (`docs/evidence/agents/red-*.txt`) and, in review pass 1, for the three fixes made after the review: `red-lane-commands-test.txt`, `red-review-kit-proposals-test.txt`, `red-morning-notes-test.txt`.
- **Red output was NOT captured** for `scripts/tests/ledger.test.mjs`, the first `scripts/tests/review-kit.test.mjs` tests (review board, morning report, apply-review) and `scripts/tests/checkpoint.test.mjs`. Those tests exist and pass (267 of 267 in the whole suite), but no record shows them failing before the scripts existed, so red-first is not claimed for them.
