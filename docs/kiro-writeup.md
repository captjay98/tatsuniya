# How Tatsuniya was built with Kiro

**Skeleton, not the submission text.** Kiroween 2026, Costume Contest entry. Every sentence below points at a file, a log line or a command you can run, and was read on 17 Nov 2026. Anything that needs a live Kiro session is marked `FILL` and stays empty until a log shows it (no evidence, no sentence). The per-feature table is `docs/kiro-usage-tracker.md`; the record, failures included, is `docs/devlog.md`. Build with the `kiro-writeup` skill (`.kiro/skills/kiro-writeup/SKILL.md`).

## The project

An offline-first, bilingual Hausa/English shadow-theater reader and scholarly edition of public-domain folk-tales (seven at launch, three more as stretch, D22) from Rattray (1913) and Tremearne (1913, 1914). Planned on TanStack Start; **no application code exists yet**: `src/` is absent. Source plans: `docs/product-and-architecture-plan.md` and `docs/build-plan.md`; since this pass the specs win on conflict (`docs/HANDOVER.md`, open decision pending owner confirmation).

## Specs

- `.kiro/specs/`: nine specs, each with `requirements.md`, `design.md` and `tasks.md` (`ls .kiro/specs/*/` shows 27 files). The umbrella `tatsuniya` and `reader-engine`, `fright-engine`, `corpus-and-tale-pipeline`, `library-offline-pwa`, `class-packet-and-exam-mode`, `judges-tour-and-pricing`, `deploy`, `interfaces`.
- Counted now: `grep -cE '^\s*- \[ \]' .kiro/specs/*/tasks.md` sums to 147 open (143 on 17 Nov, plus four plays' tasks on 18 Nov); `'- \[x\]'` sums to 0 ticked. The honest total is **0 of 147**.
- Contradictions found while writing: `docs/spec-issues.md`, 50 entries (TATSU-SI-1 to SI-50), for example SI-1 (the dual-text decision recorded two opposite ways) and SI-3 (`haSha256` computed two ways).
- Traceability: `node scripts/traceability.mjs --check` prints `traceability.md is current`. FILL: ticked-task share after the build starts.

## Interfaces

`docs/interfaces.md` (18 sections) and the `interfaces` spec list every boundary with shapes, errors, owner and implementing task. Here the interface document is written before any code.

## Steering

19 files in `.kiro/steering/`, four inclusion modes: always 5, fileMatch 8, auto 4, manual 2 (list in the tracker). FILL: one moment a steering rule changed an agent's output, with evidence. None is recorded.

## Hooks

- 21 hook files, 24 scripts, 13 rule directories of violating and compliant fixtures. `node .kiro/hooks/tests/run.mjs` prints `1132/1132 checks passed.`
- Guards (PreToolUse, fail closed, exit 2): fright budget, silence check, reduced-motion fallback, provenance lock, no AI-written plot text, no external requests, self-hosting, bundle budget, 44 px targets, secrets, secret reads, `protect-kiro`, `tick-gate`.
- Lifecycle: `stop-gate` (retry cap 3), `session-log`, `devlog-auto`, `build-state`, `session-rules`, reminders, `post-task-verify`.
- Limit stated plainly: the shell guard of `protect-kiro` matches text and can be bypassed; the SHA-256 `manifest.lock` makes an edit visible at the end of a turn and does not prevent it (`docs/hook-patches.md`, "Honest limits").
- **Real blocks: 13 lines in `.kiro/hooks/logs/blocks.jsonl` at 03:11 UTC on 20 Nov 2026 (count with `wc -l` again before publishing).** Three `no-secret-read` blocks were false positives (the words ".env files" inside a script body or a diagnostic command), ten `protect-kiro` blocks stopped commands that named `.kiro/hooks` or a spec `tasks.md` next to an interpreter, most of them read-only. Quote the lines verbatim from the file; say plainly that every one was a block on the assistant's own shell commands, not on a bad tale or a leaked secret, and that they show the guard is strict, sometimes too strict (owner patch 9 addresses the first kind).

## Agents, skills, workflows, power

- Thirteen agents, all validating with exit 0 on 18 Nov (`docs/evidence/agent-list.txt` lists the first nine), including an independent `task-auditor` and `tatsuniya-reviewer` and the four play agents `narration-pipeline`, `tatsuniya-qa`, `device-dogfood`, `provenance-checker`. None has run.
- Fifteen skills; `powers/tatsuniya/` carries fourteen portable ones and was reinstalled with `kiro-cli powers install` on 18 Nov (`Updated power "tatsuniya"`, `diff -r` identical, `docs/evidence/power-install.txt`). Not published.
- Five workflows (`narrate-a-tale` added), none run. FILL: a run record after one runs.

## MCP

Five servers in `.kiro/settings/mcp.json`: three enabled (`playwright`, `context7`, `cloudflare-docs`), two disabled (`aws-docs`, `semgrep`), with reasons in `.kiro/steering/mcp-and-tools.md`. FILL: what each was used for in a session; today, none was used from Kiro. Tatsuniya ships no product MCP server.

## Property tests and the tale pipeline

Each design property becomes a test named in `tasks.md`. Built: none. The only running code is `scripts/check-tale-sync.mjs` (`PASS check-tale-sync: inline===JSON ... Hausa coverage=404/404 (100.0%)`) and the mock reader under `mocks/theater/`.

## What was done outside Kiro, and what did not work

- The `.kiro` layer was written by assistant sessions in workflow steps, not by Kiro agents (`docs/devlog.md` (section Kiro usage log)).
- Failures recorded in the devlog: a 109-FAIL red run before the hook scripts existed; `kiro-ready.mjs` rejecting correct hooks and MCP entries until patched; a generator that appended an agent limits block twice; a devlog whose header was split by a misplaced entry.
- Not done: live hook evidence, an agent run, a workflow run, a ticked task, CI on a remote, native Hausa review, a human narrator, deployment.

## The four plays (18 Nov 2026)

Four pieces of work that pair a Kiro skill and agent with a real script. Each script was run by an assistant session, not by the Kiro agent; no agent has run.

- Narration (Spitch): `scripts/narrate.mjs`, 22 tests pass today (22 recorded first, 20 in a mid-pass re-run after the licence-warning tests went, 22 after three licence-gate tests were added; the removal is inferred from the file, not from history), dry run on the mock tale printed 6 beats, 1977 characters, about 167 s. **No live narration run is recorded in this repo**; the licence gate named in earlier versions of this line was removed on 17 Nov 2026 by owner decision, and `scripts/narrate.mjs` still routes real output to `build/narration-review/` because it reads the deleted file (TATSU-SI-54). No audio exists, so there is no duration, alignment or listening score. Evidence: `docs/evidence/narrate-red.txt`, `docs/evidence/narrate-run.txt`.
- Browser QA: `scripts/qa-matrix.mjs`, 36 combinations on the two mocks. First run PASS 414, FAIL 6, UNVERIFIED 36; after one mock fix (`.step-dot` 24 to 44 px) PASS 420, FAIL 0, UNVERIFIED 36 (`#player-bar` and `#threshold-gate` are absent from the mock). It drove playwright-core 1.65.0 directly; the Playwright MCP server was not called. Evidence: `docs/evidence/qa/`.
- Android dogfood: agent-device 0.21.36 on a `Pixel_5` emulator (Android 11, Chrome 91). The theater mock rendered blank at 360x640 because `100dvh` has no fallback in Chrome 91 (FAIL); with an injected fallback it still painted black (UNVERIFIED); 31 `.sub-word` taps are under 44 px; compare mock loads. No real phone, no frame rate. Evidence: `docs/evidence/device/README.md`.
- Provenance: `scripts/check-provenance.mjs` against the public archive.org OCR, 13 tests pass, `--all` printed `TOTAL PASS 19  WARN 1  FAIL 1  UNCITED 82  LOW 10  BLOCKED 0`. The FAIL: the `auta-dodo` English last sentence is on p. 412, outside cited pp. 408-410. Evidence: `docs/evidence/provenance/all.txt`.

## Answers to the judges' questions (drafted only from evidence)

- **Which Kiro surface, and how they differ.** Kiro CLI 3.4.0 is the surface with evidence: `kiro-cli agent list`, `agent validate`, `powers install`, `mcp list` (`docs/evidence/agent-list.txt`, `docs/evidence/power-install.txt`). TODO: the IDE, Web and Crew surfaces have no evidence in this repository; write nothing about how they differ until a session is recorded.
- **Custom agents.** Thirteen JSON agents with deny rules for `.env*`, keys and raw audio, and deny rules for commit and push; separate builder, auditor and reviewer lanes. All validate. TODO: no agent run is recorded, so the permission rules are untested.
- **Hooks.** 21 hook files, 22 entries, 13 rule directories of fixtures; last full runner result recorded was `1132/1132 checks passed.` (17 Nov). On 18 Nov `node scripts/kiro-ready.mjs` printed `PASS 157 FAIL 1 MANUAL 3 PLANNED 10`, `NOT READY`; the one FAIL is the hook runner reporting `guard-secrets violating env-file.txt` exiting 0 in three payload shapes, cause not found (see `docs/HANDOVER.md`). TODO: no hook has been seen firing inside Kiro (`blocks.jsonl` absent).
- **Spec-driven versus vibe coding.** Nine specs, 64 requirement headings, 147 tasks, traceability check current, 0 ticked. The four plays were scripts written red first (narration: `docs/evidence/narrate-red.txt`), but not through `/spec run`. TODO: the share of work done by spec execution is zero until a task is ticked.
- **Steering.** 19 files in four inclusion modes. TODO: no recorded moment where a steering rule changed an agent's output.
- **MCP.** Five servers configured, three enabled. None was used from a Kiro session (`.kiro/steering/mcp-and-tools.md`). Tatsuniya has no product MCP server.
- **Property-based testing, and what it caught.** TODO: none. Properties are named in the specs (133 in `docs/traceability.md`); no property test exists because no application code exists. The unit tests of the plays caught one defect in the first narration run (a tale lookup matching the file name instead of the JSON `id`), found by running the script rather than by a property test.
- **Powers.** One power, `tatsuniya`, 14 skills, installed and reinstalled locally, not published. TODO: no recorded session in which one of its skills was loaded by Kiro.
- **Third-party tooling.** Spitch (blocked, no key used), playwright-core 1.65.0, agent-device 0.21.36 with the Android SDK emulator, archive.org OCR files over plain HTTP, Context7 4.7.3 (probed only).
