# Implementation Plan: Tatsuniya (umbrella)

Implements `requirements.md` (TATSU-R1 to TATSU-R6) per `design.md` (properties TATSU-P1 to TATSU-P11). Conventions: red first (the named test is written and seen failing before the code); a task is ticked only after its test is green and the gate passes; app tests live under `tests/`, script tests under `scripts/tests/`, hook tests under `.kiro/hooks/tests/`. Task ids are written `<SPEC> <n.m>`.

**Already delivered in the mock, not ticked.** `docs/build-plan.md` Groups 1 and 2 (lead tale mock, self-hosted fonts, Option B, repository hygiene, the three original hooks) were built before these specs existed. They are not ticked here: each is re-proven by the focused specs' tasks, and a tick needs a recorded green run.

## 1. Gate and process

- [x] 1.1 Test then implement `scripts/traceability.mjs` (port of kira's `traceability.php`): it parses requirements, properties and tasks, exits 1 and lists any task citing an unknown id, regenerates `docs/traceability.md`, and `--check` exits 1 when the file is stale.
  - _Requirements: TATSU-R3.2, TATSU-R5.1_
  - _Properties: TATSU-P6_
  - _Test: `scripts/tests/traceability.test.mjs` (fixture tree with a bad id and a stale file)_
- [x] 1.2 Add the catalogue equality test against `corpus/candidates.json`: seven locked ids in build order, the three stretch ids after them, no reserve, titles from the file; red first in `scripts/tests/catalogue.test.mjs` (data side exists from D22) and `tests/catalogue.test.ts` (the built `index.json` equals it).
  - _Requirements: TATSU-R1.1, TATSU-R1.2, TATSU-R1.3, TATSU-R1.7_
  - _Properties: TATSU-P2_
  - _Test: `scripts/tests/catalogue.test.mjs` (data side, exists) and `tests/property/CatalogueEqualsLockedSetPropertyTest.ts`_
- [x] 1.3 Add `provenanceLabel(tale)` and the label property test over generated tales (needsNativeReview, status, reviewer present or absent).
  - _Requirements: TATSU-R2.1, TATSU-R2.2_
  - _Properties: TATSU-P1_
  - _Test: `tests/property/ProvenanceLabelPropertyTest.ts`, `tests/unit/provenanceLabel.test.ts`_
- [x] 1.4 Add the audio-ownership check: every non-null `beat.audio` path starts with `audio/<slug>/` and its kind matches the narrator label.
  - _Requirements: TATSU-R2.3_
  - _Properties: TATSU-P3_
  - _Test: `scripts/tests/audio-ownership.test.mjs`_
- [ ] 1.5 Add the no-outbound-request scanner shared by `verify-tales.mjs`, the `no-external-requests` hook rule and the e2e check.
  - _Requirements: TATSU-R1.4, TATSU-R6.6_
  - _Properties: TATSU-P4_
  - _Test: `scripts/tests/no-external-requests.test.mjs`, `.kiro/hooks/tests/run.mjs`_
- [ ] 1.6 Add the contract guard test: every contract id and token exists in the reader DOM and CSS and each token is declared once on `:root`; also fail if a restored id is missing.
  - _Requirements: TATSU-R3.3_
  - _Properties: TATSU-P5_
  - _Test: `tests/unit/StageContractTest.ts`, `scripts/tests/contract.test.mjs`_
- [ ] 1.7 Verify that every hook rule has a violating and a compliant fixture for every write tool name, and that shell writes to protected paths are blocked.
  - _Requirements: TATSU-R4.1, TATSU-R4.2, TATSU-R4.3_
  - _Properties: TATSU-P7_
  - _Test: `.kiro/hooks/tests/run.mjs`_
- [ ] 1.8 Verify the tick gate: a `- [ ]` to `- [x]` change is refused without a green fingerprint, and the stop gate detects a changed protected file by its hash manifest.
  - _Requirements: TATSU-R4.4, TATSU-R4.5_
  - _Properties: TATSU-P8_
  - _Test: `.kiro/hooks/tests/run.mjs`_
- [ ] 1.9 Record that the build is run with `tatsuniya/` as the workspace root: hook commands resolve the root with `git rev-parse --show-toplevel`, and `node scripts/kiro-ready.mjs` fails when run from another directory.
  - _Requirements: TATSU-R4.6_
  - _Test: result file `docs/hook-patches.md` and a recorded `kiro-ready` run from a sub-directory_

## 2. Gate, CI and pins

- [ ] 2.1 Add `scripts/gate.mjs` that runs every command of TATSU-R5.1 and exits non-zero if any fails, printing each result.
  - _Requirements: TATSU-R5.1, TATSU-R5.2_
  - _Test: `scripts/tests/gate.test.mjs` (stub commands, one failing)_
- [ ] 2.2 Add `.github/workflows/ci.yml` running the gate on push with a pinned Node version.
  - _Requirements: TATSU-R5.3, TATSU-R5.4_
  - _Test: a recorded green CI run (result file `docs/ci-run.md`)_
- [ ] 2.3 Add the pins record check: every dependency version is exact and `docs/framework-pins.md` carries a check date.
  - _Requirements: TATSU-R5.3_
  - _Test: `scripts/tests/pins.test.mjs`_

## 3. Honest product claims

- [ ] 3.1 Add the licence and credits check: `LICENSE` is MIT, the Sources view text names the public-domain texts, and `README.md` names the collectors.
  - _Requirements: TATSU-R1.6, TATSU-R2.5, TATSU-R6.5_
  - _Test: `tests/unit/LicenceAndCreditsTest.ts`_
- [ ] 3.2 Add the no-account, no-payment, no-analytics scan: no payment SDK, tracker or account route exists, and the only form posts go to the two server functions.
  - _Requirements: TATSU-R1.4_
  - _Test: `scripts/tests/no-accounts-or-payments.test.mjs`_
- [ ] 3.3 Add the Gentle and Family Mode property test over every tale and beat.
  - _Requirements: TATSU-R6.2_
  - _Properties: TATSU-P9_
  - _Test: `tests/property/GentleRemovesEffectsPropertyTest.ts`_
- [ ] 3.4 Add the content-notes and fright-level display test on the tale landing page.
  - _Requirements: TATSU-R6.1_
  - _Test: `tests/e2e/tale-landing.spec.ts`_
- [ ] 3.5 Add the art and sacred-text review checklist test: each plate and sprite has a recorded art brief and no flagged subject.
  - _Requirements: TATSU-R6.4_
  - _Test: result file `docs/art-review.md` (manual, owner-signed)_
- [ ] 3.6 Add the sync check that a seeded edit to a beat fails it.
  - _Requirements: TATSU-R2.4_
  - _Properties: TATSU-P10_
  - _Test: `scripts/tests/plot-text-sync.test.mjs`_

- [ ] 3.7 Add the closed label list test (`labels.ts`): "AI-assisted art" on plates and `/sources`, "agent-checked" for agent proofreads, "Complete" only with reviewer, date and a page on every beat.
  - _Requirements: TATSU-R2.7, TATSU-R2.8_
  - _Properties: TATSU-P11_
  - _Test: `tests/property/ClosedLabelListPropertyTest.ts`_

## 4. Reach and reversals

- [ ] 4.1 Add the retirement of the build-plan as source: header banners on `docs/build-plan.md` and `docs/product-and-architecture-plan.md`, and the staleness check that a reversed decision leaves no old statement in steering.
  - _Requirements: TATSU-R3.1, TATSU-R3.5_
  - _Test: `scripts/tests/source-of-truth.test.mjs`_
- [ ] 4.2 Add the interfaces drift test: `docs/interfaces.md` blocks equal the code (delegates to IFACE).
  - _Requirements: TATSU-R3.4_
  - _Test: `scripts/tests/interfaces-doc.test.mjs`_
- [ ] 4.3 Record the public URL and its monitoring until 29 Jan 2027.
  - _Requirements: TATSU-R1.5_
  - _Test: result file `docs/deploy-log.md` (dated checks of the public URL)_
- [ ] 4.4 Verify that the free-tier marking (count per TATSU-SI-6) and the reserve exclusion are visible in the shelf and sitemap.
  - _Requirements: TATSU-R1.3_
  - _Test: `tests/e2e/shelf-catalogue.spec.ts`_
- [ ] 4.5 Check that every claim in the write-up and README cites a log or a command output.
  - _Requirements: TATSU-R2.6_
  - _Test: result file `docs/kiro-writeup.md` reviewed against `docs/devlog.md` (section Kiro usage log) by an independent agent_
- [ ] 4.6 Add the stretch labelling and honest count test (D22): the shelf shows seven playable tales and the three stretch tales as "Coming" with no Read link; no public string says "ten tales"; no stretch tale appears in the free tier, the Night Edition copy or a class packet count. Red first.
  - _Requirements: TATSU-R1.7, TATSU-R1.8_
  - _Properties: TATSU-P2_
  - _Test: `tests/e2e/shelf-stretch-coming.spec.ts` and `scripts/tests/no-ten-tales.test.mjs` (greps built copy and `src/` for `ten tales`, `all ten`, `10 tales`)_

## 5. Autopilot kit, review board and agents (18 Nov 2026)

Red first: each test is written and watched failing before its script. The scripts and tests named here were first written in the 18 Nov autonomy pass; each task stays unticked until the `task-auditor` ticks it after a green `post-task-verify` on the exact tree.

- [ ] 5.1 Add the run ledger: `scripts/ledger.mjs` (init, resume, stage, batch, verdict, block, unblock, usage, note), the stage iteration cap of 20, the review-round cap of 3, refusal of secret-looking notes, and no tick command.
  - _Requirements: TATSU-R7.1, TATSU-R7.2_
  - _Properties: TATSU-P12_
  - _Test: `scripts/tests/ledger.test.mjs`_
- [ ] 5.2 Add the agent definition checks: model per agent, bound skills and MCP, deny rules, `VERDICT:` line, and workflow `modelId` equal to the agent's model. (The one-off live smoke harness `scripts/agent-smoke.mjs` ran on 18 Nov 2026, its evidence is under `docs/evidence/agents/`, and it was removed on 20 Nov 2026; it is in git history.)
  - _Requirements: TATSU-R7.3_
  - _Properties: TATSU-P13_
  - _Test: `scripts/tests/agents.test.mjs`_
- [ ] 5.3 Add the four new agents (`tatsuniya-conductor`, `plate-renderer`, `sound-designer`, `visual-reviewer`; `review-pack-builder` was dropped on 20 Nov 2026) and the proposal-only upgrade of `transcript-proofreader`, then run each once on real work during the autopilot and record the run in `docs/kiro-usage-tracker.md`.
  - _Requirements: TATSU-R7.3_
  - _Properties: TATSU-P13_
  - _Test: `scripts/tests/agents.test.mjs` and result file `docs/kiro-usage-tracker.md` (a dated row per agent with a real-work run)_
- [ ] 5.4 Add the review board and the morning report: `scripts/review-board.mjs` writes `review/` (gitignored) and `scripts/morning-report.mjs` writes `docs/MORNING-REPORT.md` from the ledger and the logs.
  - _Requirements: TATSU-R7.4_
  - _Test: `scripts/tests/review-kit.test.mjs`_
- [ ] 5.5 Add `scripts/apply-review.mjs`: it refuses without `REVIEW_AS_OWNER=1`, writes the review record with the owner's name and date, and never sets `complete` or "Reviewed" from an agent record.
  - _Requirements: TATSU-R7.5_
  - _Properties: TATSU-P14_
  - _Test: `scripts/tests/review-kit.test.mjs`_
- [ ] 5.6 Add `scripts/checkpoint.sh`: a local commit on `autopilot/run-1`, refusing `main` and `master`, never pushing, never staging `.env`, keys or `.autopilot-stop`.
  - _Requirements: TATSU-R7.6_
  - _Properties: TATSU-P14_
  - _Test: `scripts/tests/checkpoint.test.mjs`_
- [ ] 5.8 Add the three new workflows and the sound step (D24): `render-plates`, `visual-gate`, `demo-rehearsal` (with `docs/demo-script.md`), the `sound-designer` branch in `compile-and-audit-a-tale`, the rewritten `narrate-a-tale`, and the stage-to-workflow map `STAGE_WORKFLOWS` in `scripts/ledger.mjs`; every agent exists, reviewer steps use `claude-opus-5.5`, every loop is capped, no prompt contradicts the commit rule, and the eight files are exactly the workflows. Red first.
  - _Requirements: TATSU-R4.1, TATSU-R7.3_
  - _Test: `scripts/tests/workflows.test.mjs` and `scripts/tests/ledger.test.mjs`_
- [ ] 5.9 Run each of the eight workflows once on real work during the autopilot and the final rehearsal and record which ran and which did not (`not run`) in `docs/kiro-usage-tracker.md`.
  - _Requirements: TATSU-R4.1, TATSU-R7.1_
  - _Test: result file `docs/kiro-usage-tracker.md`_
- [ ] 5.7 Run the autopilot once in the owner's interactive session and record the hooks self-check, the stage results and the morning report (the hooks-fire question stays open until `sessions.jsonl` shows a row for that session).
  - _Requirements: TATSU-R7.1, TATSU-R7.2, TATSU-R4.6_
  - _Test: result file `docs/MORNING-REPORT.md` (dated, with the ledger summary and the hooks self-check line)_

