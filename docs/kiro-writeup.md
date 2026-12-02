# How Tatsuniya was built with Kiro

Kiroween 2026, Costume Contest entry. State: **26 Nov 2026, with the rows marked 2 Dec re-read on 2 Dec 2026** (`date` printed `Thu Nov 26 17:00:24 WAT 2026` for the re-measure after the seven tale audits; the first pass of the day printed `15:02:46`). Every number below was measured that day by the command written beside it. Where evidence is missing the text says so. The per-feature table is `docs/kiro-usage-tracker.md`; the record, failures included, is `docs/devlog.md`. This is a draft for the Devpost and README write-up, not the submission text.

## The project

An offline-first, bilingual Hausa/English reader of Hausa folk-tales from Rattray (1913, told by Malam Shaihu) and Tremearne (1913, 1914). Built on TanStack Start with a Cloudflare Worker for two public writes (waitlist, mistake report). Application code exists (`src/`, `public/`, `scripts/`). Seven launch tales are compiled; more are to come.

## Measured state

| What | Number | Command |
|---|---|---|
| Gate | 20 passed, 0 failed, 0 skipped (2 Dec, at `7394255`) | `npm run verify`; figure taken from the commit note of `7394255` ("npm run verify 20/20 passed"), not re-run in this pass |
| Unit tests | 1890 passed (2 Dec; the 26 Nov count was 200 files, 1825; the file count was not re-read) | `vitest run` step of `npm run verify` |
| End-to-end | 909 passed (2 Dec, full verify run; 794 on 26 Nov) | `playwright test` step |
| End-to-end, built preview | 5 passed | `playwright test -c playwright.preview.config.ts` step |
| Script tests | 1077 (2 Dec, `d5fe31a` commit message; 1076 pass on 26 Nov; not re-run in this pass) | `node --test scripts/tests/*.test.mjs` step |
| Tale check | 8 files, 0 faults, 1 warning | `node scripts/verify-tales.mjs` (warning: `dodo-magic-door` has 1 scene) |
| Hook runner | 1450/1450 checks passed (re-run 2 Dec) | `node .kiro/hooks/tests/run.mjs` |
| Spec tasks | 232 ticked, 49 open | `grep -cE` per spec file, 2 Dec, after the task-auditor pass ticked TATSU 1.5, 1.7, 1.8, FRIGHT 4.1, CORP 4.11 and MKT 7.9 |
| Hook blocks logged | 162 lines in `blocks.jsonl` on 2 Dec (160 on 26 Nov): `protect-kiro` 135, `no-secret-read` 7, `tick-gate` 7, `a11y-min-target` 4, `reduced-motion-fallback` 3, `stop-gate` 3, `audio-label` 1, `fright-budget` 1, `guard-secrets` 1; 142 of the 162 are shell commands (tool `execute_bash`) | `wc -l .kiro/hooks/logs/blocks.jsonl` |
| Hook session rows | 1068 lines, 799 distinct session ids (2 Dec; last row 2026-11-28T08:48:06Z) | `wc -l` and `grep -o '"session":"[^"]*"' ... \| sort -u \| wc -l` on `sessions.jsonl` |
| Commits | 111 on `autopilot/run-1` (2 Dec, HEAD `eea2268`) | `git log --oneline \| wc -l`; `git log --since=2026-11-24 --oneline \| wc -l` |
| Cloudflare | dry run reads 545 files, 1675.10 KiB (403.13 KiB gzip), lists `DB` and `WRITE_LIMITER` (re-run 2 Dec); **not deployed** | `npx wrangler deploy --dry-run` |

Open tasks by spec (grep over each spec's task list): class-packet-and-exam-mode 12 ticked, 2 open; corpus-and-tale-pipeline 32, 23; deploy 16, 3; fright-engine 23, 1; interfaces 24, 0; judges-tour-and-pricing 10, 2; library-offline-pwa 18, 2; marketing-site 35, 5; reader-engine 36, 3; tatsuniya (umbrella) 26, 8 (the same counts as `docs/MORNING-REPORT.md`, regenerated 2 Dec).

## The seven tales (from `public/data/tales/*.json` and `public/audio/*/manifest.json`)

| Tale | Beats | Scenes | Beats with audio | Fright level | `needsNativeReview` | Status field |
|---|---|---|---|---|---|---|
| `auta-dodo` | 16 | 5 | 16 | full-dark | true | retelling-draft |
| `gizo-greedy-birds` | 10 | 6 | 10 | gentle | true | retelling-draft |
| `lion-leopard` | 10 | 5 | 10 | gentle | true | retelling-draft |
| `dodo-magic-door` | 16 | 1 | 16 | full-dark | true | retelling-draft |
| `water-of-ladi` | 19 | 5 | 19 | night | true | retelling-draft |
| `cheated-death` | 50 | 7 | 50 | full-dark | true | retelling-draft |
| `baby-witch-town` | 45 | 7 | 45 | full-dark | true | retelling-draft |

- 166 beats, 166 with audio. Every manifest says: "Synthetic voice (Gemini). Not human narration. Not a reviewed reading." (model `gemini-3.8-flash-tts`, two voice ids across the tales).
- Word highlights were retimed from each clip's real duration (`retimeWords`, written red first; commit 697ce7a). That is **duration-estimated**, not forced alignment.
- `review.by` is `null` in all seven files. No native Hausa reviewer has signed any tale. The print transcripts are labelled "agent-checked (agent-vision)", not human-proofread. Five review packs exist in `docs/review-packs/` (`auta-dodo`, `baby-witch-town`, `cheated-death`, `gizo-greedy-birds`, `lion-leopard`); none is a signed review.
- Audit by an agent lane: `docs/RUN-LEDGER.json` holds a `tale-auditor` VERDICT: PASS for all seven launch tales (26 Nov rows `s5-*-audit`; `auta-dodo` also has earlier rows). `dodo-magic-door` was NEEDS_CHANGES in round 1 (B1: beat 6 `futa` had been changed to `fita`, a word change); the `tale-compiler` restored `futa`, the new `haSha256` begins `ec79be39`, and round 2 passed. This is "agent-checked", not a human review. The auditor's model is its own report (`claude-opus` or `claude-opus-5.5`), unconfirmed from inside the session. Per-tale findings: `docs/tale-audits.md`. Owner item: `public/audio/dodo-magic-door/06.synthetic.opus` was narrated from the old `fita` text and needs a live re-narration after the Hausa reader rules on `futa`; no live call was made.
- `baby-witch-town` narration first hit HTTP 429 and then 402 on 26 Nov (manifest recorded the failed beats, commit bf9fc04); a later run completed 45 of 45 (commit f091f17).

## Visual gates (D41, agent-checked, not human reviews)

- `docs/evidence/visual/ui-d41-reader-r1-verdict.md`: no blockers at pass 2; `GATE d41-reader-r1: NOT APPROVED after 2 rounds, findings listed: F3, F5b, F6, F7, F9, F10 (should-fix, no blockers).` F8 (vibration checkbox) is "fixed in code, unconfirmed by eye". The first-pass findings were fixed in commit b564327; the visual re-review is the file above.
- `docs/evidence/visual/ui-d41-marketing-r1-verdict.md`: `GATE d41-marketing-r1: APPROVED`, with should-fix items S-1, S-2, S-3, S-5, S-6, S-7 and not-seen N-1, N-2 logged. Its first round found one blocker (the FAQ said no tale had a voice); it was fixed with a red test and re-captured.

## Specs

`ls .kiro/specs` shows 10 specs (the umbrella `tatsuniya`, `reader-engine`, `fright-engine`, `corpus-and-tale-pipeline`, `library-offline-pwa`, `class-packet-and-exam-mode`, `judges-tour-and-pricing`, `deploy`, `interfaces`, `marketing-site`). Tasks are ticked only by the independent `task-auditor` lane after a green gate (the `tick-gate` hook enforces it; 7 `tick-gate` blocks are in `blocks.jsonl`). Contradictions found while writing: `docs/spec-issues.md` (73 distinct `TATSU-SI-` ids).

## Steering

21 files in `.kiro/steering/` (`ls`). `lessons-learned.md` is a checklist of rules from faults that were rejected or fixed (for example UI-1, a notice inside `#stage-viewport` took no taps and timed out 70 e2e tests). One recorded moment where honesty showed up in output: on 26 Nov the d41-marketing-r1 visual review found the FAQ saying no tale has a voice while five carried "synthetic voice (Gemini)"; it was fixed red first (`docs/devlog.md`, 26 Nov entry). That was caught by the visual-review lane; I cannot show that a steering file loading caused it.

## Hooks

- 22 hook files in `.kiro/hooks/`. Runner: `1450/1450 checks passed.`
- `blocks.jsonl` has 160 lines: `protect-kiro` 134, `tick-gate` 7, `no-secret-read` 7, `a11y-min-target` 4, `reduced-motion-fallback` 3, `stop-gate` 2, `audio-label` 1, `fright-budget` 1, `guard-secrets` 1 (counted with `grep -o '"hook":"[^"]*"' | sort | uniq -c`). Most of the `protect-kiro` and `no-secret-read` blocks refused the assistant's own shell commands that named a protected path; they show the guard is strict, sometimes too strict, not that a bad tale or a leaked secret was caught.
- `sessions.jsonl` is the proof of the `Stop` hook (`session-log`) firing: 1061 rows.
- Limits, said plainly: the `protect-kiro` shell guard matches command text and can be bypassed; the SHA-256 `manifest.lock` makes an edit visible at the end of a turn and does not prevent it. A passing runner proves the scripts, not that Kiro fired them. Not proven: that Kiro honours a blocking `Stop` result from `stop-gate`, and that a hook fires inside a workflow step.

## Agents, skills, workflows, power

- 16 agents (`ls .kiro/agents`), 21 skills, 8 workflows, one power (`powers/tatsuniya/`, installed locally, not published). Builders run on `auto`; the `tale-auditor`, `task-auditor`, `visual-reviewer` and `tatsuniya-reviewer` lanes are configured on `claude-opus-5.5` and never audit their own work.
- `docs/RUN-LEDGER.json` contains 70 distinct workflow run ids (`grep -o 'wf_[a-f0-9]\{16\}' | sort -u`) and 25 recorded verdict rows. A workflow counts as run only where its id is there; I did not open every run's output, and the ledger's own stages read S0 to S3 done, S4, S7 and S8 running, the rest pending, because the run was not closed out.
- Failures recorded in the devlog: lane reports that were false until an on-disk check caught them; stale `dist/` builds and two lanes building at once; workflow recipes where a failed audit did not stop later steps; the Gemini 429 then 402 on narration.

## MCP

`.kiro/settings/mcp.json`: `playwright`, `context7` and `cloudflare-docs` enabled (3 rows in `kiro-ready`). The product has no MCP server and no AI endpoint at runtime.

## What was not done in Kiro, and what did not work

- Hausa review: not done. No native reader has signed a tale; `needsNativeReview` is `true` everywhere.
- Human narration: none exists. The voice is synthetic.
- Forced alignment: not done; word timing is duration-estimated.
- Deploy: not done. The dry run is ready; there is no live URL and no live checkout.
- Reader visual gate: not approved (six should-fix items open).
- Workflows: ledger ids exist, but this pass did not re-read their outputs. CI on a remote: never run (no remote).
- `npm run verify` evidence files under `docs/evidence/` are gitignored, so they are on disk but not in a commit.
- A hook-runner step in `kiro-ready` reports 1 of 2 `references` rows passing (`node scripts/kiro-ready.mjs` section printed inside `npm run verify`); the gate still exits 0.

## Answers to the judges' likely questions (evidence only)

- **Which Kiro surface.** Kiro CLI; the sessions are in `sessions.jsonl`. No IDE, Web or Crew evidence exists in this repo, so nothing is claimed about them.
- **Spec-driven versus ad hoc.** 232 of 281 tasks ticked across 10 specs, ticked only through the audit lane and the `tick-gate` hook.
- **Property tests.** Property files exist under `tests/property/` and are part of the unit tests (1890 on 2 Dec); what each caught is in the devlog, not summarised here.
- **Third-party tooling.** Gemini TTS (`gemini-3.8-flash-tts`) for narration, Gemini image models for plates (`scripts/render-plate.mjs`, and the `agy` CLI for some; tool and model per plate are in `art/briefs/`; commercial-use terms are not confirmed there), Playwright, archive.org scans over plain HTTP, Cloudflare Workers and D1 (dry run only).
