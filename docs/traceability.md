# Traceability (task level and test level)

Generated on 18 Nov 2026 by `node scripts/traceability.mjs` from `.kiro/specs/*/requirements.md`, `design.md` and `tasks.md`: each requirement, the tasks that cite it, how many are ticked, and the named test each task is proven by. A task is ticked only after its tests are green. Task ids are written `<SPEC> <n.m>`, for example `READ 3.2`. Until the application code exists, every Ticked cell is 0 and no test named below has been run.

Method: the tables and the counts are rebuilt by `scripts/traceability.mjs`, which parses `### <ID>-R<n>:` headings and numbered criteria in each `requirements.md`, `- [ ] <n.m>` tasks (the optional marker `*` after the id is accepted and dropped from the id) with their `_Requirements:`, `_Properties:` and `_Test:` lines in each `tasks.md`, and `- **P<n>: ... Validates:` lines in each `design.md`. It exits 1 and lists any task that cites an id that does not exist and any criterion that no task cites. The section "Tasks whose proof is a result file" is curated: the script keeps it and appends any task whose `_Test:` names no test file. Run `node scripts/traceability.mjs --check` to see whether this file is stale.

## Requirement level

| Requirement | Criteria | Covered | Tasks citing it | Ticked | Open tasks |
|---|---|---|---|---|---|
| TATSU-R1 | 8 | 8 | 7 | 0 | TATSU 1.2, TATSU 1.5, TATSU 3.1, TATSU 3.2, TATSU 4.3, TATSU 4.4, TATSU 4.6 |
| TATSU-R2 | 8 | 8 | 6 | 0 | TATSU 1.3, TATSU 1.4, TATSU 3.1, TATSU 3.6, TATSU 3.7, TATSU 4.5 |
| TATSU-R3 | 5 | 5 | 4 | 0 | TATSU 1.1, TATSU 1.6, TATSU 4.1, TATSU 4.2 |
| TATSU-R4 | 6 | 6 | 6 | 0 | TATSU 1.7, TATSU 1.8, TATSU 1.9, TATSU 5.8, TATSU 5.9, TATSU 5.7 |
| TATSU-R5 | 4 | 4 | 4 | 0 | TATSU 1.1, TATSU 2.1, TATSU 2.2, TATSU 2.3 |
| TATSU-R6 | 6 | 6 | 6 | 0 | TATSU 1.5, TATSU 3.1, TATSU 3.3, TATSU 3.4, TATSU 3.5, FRIGHT 3.2 |
| TATSU-R7 | 6 | 6 | 9 | 0 | TATSU 5.1, TATSU 5.2, TATSU 5.3, TATSU 5.4, TATSU 5.5, TATSU 5.6, TATSU 5.8, TATSU 5.9, TATSU 5.7 |
| CORP-R1 | 7 | 7 | 5 | 0 | CORP 3.3, CORP 3.4, CORP 9.1, CORP 9.7, CORP 9.11 |
| CORP-R2 | 7 | 7 | 4 | 0 | CORP 1.1, CORP 3.1, CORP 3.2, CORP 3.4 |
| CORP-R3 | 8 | 8 | 11 | 0 | CORP 1.1, CORP 1.2, CORP 1.3, CORP 1.4, CORP 1.5, CORP 1.6, CORP 1.7, CORP 3.2, CORP 4.10, CORP 6.1, CORP 6.4 |
| CORP-R4 | 5 | 5 | 5 | 0 | CORP 4.1, CORP 4.2, CORP 4.5, CORP 4.6, CORP 4.8 |
| CORP-R5 | 6 | 6 | 7 | 0 | CORP 4.2, CORP 4.3, CORP 4.4, CORP 4.6, CORP 4.9, CORP 4.11, CORP 4.12 |
| CORP-R6 | 4 | 4 | 2 | 0 | CORP 4.7, CORP 4.8 |
| CORP-R7 | 9 | 9 | 6 | 0 | CORP 1.7, CORP 2.1, CORP 2.2, CORP 2.3, CORP 3.4, CORP 5.3 |
| CORP-R8 | 5 | 5 | 1 | 0 | CORP 5.1 |
| CORP-R9 | 5 | 5 | 4 | 0 | CORP 5.2, CORP 5.3, CORP 5.4, CORP 5.5 |
| CORP-R10 | 8 | 8 | 6 | 0 | CORP 6.1, CORP 6.2, CORP 6.3, CORP 6.4, CORP 7.5, CORP 9.7 |
| CORP-R11 | 7 | 7 | 5 | 0 | CORP 7.1, CORP 7.2, CORP 7.3, CORP 7.4, CORP 7.5 |
| CORP-R12 | 6 | 6 | 11 | 0 | CORP 9.0, CORP 9.1, CORP 9.2, CORP 9.3, CORP 9.4, CORP 9.5, CORP 9.6, CORP 9.7, CORP 9.8, CORP 9.9, CORP 9.10 |
| CORP-R13 | 4 | 4 | 3 | 0 | CORP 8.1, CORP 8.2, CORP 8.3 |
| READ-R1 | 5 | 5 | 4 | 0 | READ 2.1, READ 2.2, READ 4.1, READ 4.2 |
| READ-R2 | 2 | 2 | 1 | 0 | READ 2.3 |
| READ-R3 | 5 | 5 | 3 | 0 | READ 1.1, READ 3.2, READ 4.5 |
| READ-R4 | 6 | 6 | 2 | 0 | READ 1.2, READ 3.1 |
| READ-R5 | 4 | 4 | 2 | 0 | READ 1.3, READ 3.3 |
| READ-R6 | 4 | 4 | 1 | 0 | READ 3.4 |
| READ-R7 | 6 | 6 | 2 | 0 | READ 1.4, READ 3.5 |
| READ-R8 | 4 | 4 | 2 | 0 | READ 4.1, READ 4.2 |
| READ-R9 | 6 | 6 | 2 | 0 | READ 3.6, READ 3.7 |
| READ-R10 | 5 | 5 | 3 | 0 | READ 4.3, READ 4.4, READ 4.5 |
| READ-R11 | 7 | 7 | 3 | 0 | READ 5.1, READ 5.2, READ 5.3 |
| READ-R12 | 6 | 6 | 3 | 0 | READ 6.1, READ 6.2, READ 6.3 |
| READ-R13 | 3 | 3 | 2 | 0 | READ 6.4, READ 6.5 |
| READ-R14 | 3 | 3 | 1 | 0 | READ 7.1 |
| READ-R15 | 3 | 3 | 1 | 0 | READ 7.2 |
| READ-R16 | 3 | 3 | 1 | 0 | READ 7.3 |
| READ-R17 | 3 | 3 | 1 | 0 | READ 7.4 |
| READ-R18 | 8 | 8 | 6 | 0 | READ 8.1, READ 8.2, READ 8.3, READ 8.4, READ 8.5, READ 8.6 |
| READ-R19 | 5 | 5 | 2 | 0 | READ 7.5, READ 7.6 |
| FRIGHT-R1 | 4 | 4 | 2 | 0 | FRIGHT 1.1, FRIGHT 2.8 |
| FRIGHT-R2 | 4 | 4 | 2 | 0 | FRIGHT 1.2, FRIGHT 2.1 |
| FRIGHT-R3 | 7 | 7 | 2 | 0 | FRIGHT 1.3, FRIGHT 2.2 |
| FRIGHT-R4 | 4 | 4 | 2 | 0 | FRIGHT 1.4, FRIGHT 2.3 |
| FRIGHT-R5 | 7 | 7 | 3 | 0 | FRIGHT 2.1, FRIGHT 2.4, FRIGHT 3.1 |
| FRIGHT-R6 | 5 | 5 | 3 | 0 | FRIGHT 2.5, FRIGHT 3.2, FRIGHT 3.3 |
| FRIGHT-R7 | 6 | 6 | 2 | 0 | FRIGHT 0.1, FRIGHT 4.1 |
| FRIGHT-R8 | 7 | 7 | 5 | 0 | FRIGHT 1.5, FRIGHT 1.6, FRIGHT 2.8, FRIGHT 3.4, FRIGHT 3.5 |
| FRIGHT-R9 | 6 | 6 | 5 | 0 | READ 6.5, FRIGHT 1.1, FRIGHT 1.6, FRIGHT 2.9, FRIGHT 3.5 |
| FRIGHT-R10 | 6 | 6 | 1 | 0 | FRIGHT 2.6 |
| FRIGHT-R11 | 4 | 4 | 2 | 0 | FRIGHT 1.7, FRIGHT 2.8 |
| FRIGHT-R12 | 5 | 5 | 2 | 0 | FRIGHT 1.8, FRIGHT 2.7 |
| LIB-R1 | 7 | 7 | 3 | 0 | LIB 1.3, LIB 2.1, LIB 2.7 |
| LIB-R2 | 5 | 5 | 3 | 0 | LIB 1.1, LIB 1.3, LIB 2.2 |
| LIB-R3 | 5 | 5 | 2 | 0 | LIB 1.4, LIB 1.5 |
| LIB-R4 | 4 | 4 | 3 | 0 | LIB 1.1, LIB 1.2, LIB 2.3 |
| LIB-R5 | 6 | 6 | 2 | 0 | LIB 3.1, LIB 3.2 |
| LIB-R6 | 7 | 7 | 4 | 0 | LIB 4.1, LIB 4.2, LIB 4.3, LIB 4.5 |
| LIB-R7 | 3 | 3 | 1 | 0 | LIB 4.4 |
| LIB-R8 | 6 | 6 | 3 | 0 | LIB 4.1, LIB 4.5, LIB 4.6 |
| LIB-R9 | 4 | 4 | 3 | 0 | LIB 5.1, LIB 5.2, LIB 5.3 |
| PACK-R1 | 5 | 5 | 2 | 0 | PACK 1.1, PACK 1.2 |
| PACK-R2 | 3 | 3 | 1 | 0 | PACK 1.3 |
| PACK-R3 | 4 | 4 | 1 | 0 | PACK 2.1 |
| PACK-R4 | 5 | 5 | 2 | 0 | PACK 3.1, PACK 3.2 |
| PACK-R5 | 7 | 7 | 3 | 0 | PACK 4.1, PACK 4.2, PACK 4.3 |
| PACK-R6 | 6 | 6 | 5 | 0 | PACK 5.1, PACK 5.2, PACK 5.3, PACK 5.4, PACK 5.5 |
| JUDGE-R1 | 7 | 7 | 4 | 0 | JUDGE 1.1, JUDGE 1.2, JUDGE 1.3, JUDGE 2.1 |
| JUDGE-R2 | 6 | 6 | 2 | 0 | JUDGE 2.2, JUDGE 2.3 |
| JUDGE-R3 | 6 | 6 | 2 | 0 | JUDGE 2.4, JUDGE 2.5 |
| JUDGE-R4 | 6 | 6 | 4 | 0 | JUDGE 3.1, JUDGE 3.2, JUDGE 3.3, JUDGE 3.4 |
| MKT-R1 | 6 | 6 | 2 | 0 | MKT 1.1, MKT 1.3 |
| MKT-R2 | 7 | 7 | 6 | 0 | MKT 4.1, MKT 4.2, MKT 4.3, MKT 4.4, MKT 4.5, MKT 6.1 |
| MKT-R3 | 8 | 8 | 5 | 0 | MKT 5.1, MKT 5.2, MKT 5.3, MKT 5.4, MKT 5.5 |
| MKT-R4 | 4 | 4 | 2 | 0 | MKT 6.1, MKT 6.2 |
| MKT-R5 | 5 | 5 | 1 | 0 | MKT 6.3 |
| MKT-R6 | 7 | 7 | 1 | 0 | MKT 6.4 |
| MKT-R7 | 4 | 4 | 2 | 0 | MKT 3.2, MKT 6.5 |
| MKT-R8 | 4 | 4 | 1 | 0 | MKT 6.6 |
| MKT-R9 | 5 | 5 | 2 | 0 | MKT 6.7, MKT 6.8 |
| MKT-R10 | 3 | 3 | 3 | 0 | MKT 3.1, MKT 3.3, MKT 6.7 |
| MKT-R11 | 4 | 4 | 2 | 0 | MKT 6.9, MKT 8.2 |
| MKT-R12 | 5 | 5 | 3 | 0 | MKT 7.1, MKT 7.2, MKT 7.3 |
| MKT-R13 | 6 | 6 | 5 | 0 | MKT 7.4, MKT 7.5, MKT 7.6, MKT 7.7, MKT 8.4 |
| MKT-R14 | 4 | 4 | 3 | 0 | MKT 1.2, MKT 7.8, MKT 7.9 |
| MKT-R15 | 6 | 6 | 6 | 0 | MKT 3.1, MKT 7.3, MKT 8.1, MKT 8.2, MKT 8.3, MKT 8.4 |
| MKT-R16 | 5 | 5 | 3 | 0 | MKT 2.1, MKT 2.2, MKT 5.2 |
| MKT-R17 | 4 | 4 | 4 | 0 | MKT 4.4, MKT 4.5, MKT 5.4, MKT 6.3 |
| DEPLOY-R1 | 3 | 3 | 3 | 0 | DEPLOY 5.1, DEPLOY 5.2, DEPLOY 5.3 |
| DEPLOY-R2 | 4 | 4 | 3 | 0 | DEPLOY 1.1, DEPLOY 1.2, DEPLOY 1.3 |
| DEPLOY-R3 | 6 | 6 | 3 | 0 | DEPLOY 3.1, DEPLOY 4.1, DEPLOY 4.2 |
| DEPLOY-R4 | 5 | 5 | 1 | 0 | DEPLOY 4.3 |
| DEPLOY-R5 | 4 | 4 | 1 | 0 | DEPLOY 2.1 |
| DEPLOY-R6 | 4 | 4 | 2 | 0 | DEPLOY 1.1, DEPLOY 1.2 |
| DEPLOY-R7 | 7 | 7 | 3 | 0 | DEPLOY 3.2, DEPLOY 3.3, DEPLOY 3.4 |
| DEPLOY-R8 | 5 | 5 | 3 | 0 | DEPLOY 5.2, DEPLOY 5.3, DEPLOY 5.4 |
| DEPLOY-R9 | 4 | 4 | 2 | 0 | DEPLOY 1.4, DEPLOY 1.5 |
| DEPLOY-R10 | 5 | 5 | 2 | 0 | DEPLOY 4.4, DEPLOY 5.5 |
| IFACE-R1 | 5 | 5 | 2 | 0 | IFACE 1.1, IFACE 1.2 |
| IFACE-R2 | 4 | 4 | 2 | 0 | IFACE 2.1, IFACE 2.2 |
| IFACE-R3 | 3 | 3 | 2 | 0 | IFACE 3.1, IFACE 3.2 |
| IFACE-R4 | 2 | 2 | 2 | 0 | IFACE 4.1, IFACE 4.2 |
| IFACE-R5 | 2 | 2 | 2 | 0 | IFACE 5.1, IFACE 5.2 |
| IFACE-R6 | 3 | 3 | 3 | 0 | IFACE 6.1, IFACE 6.2, IFACE 6.3 |
| IFACE-R7 | 2 | 2 | 2 | 0 | IFACE 7.1, IFACE 7.2 |
| IFACE-R8 | 3 | 3 | 3 | 0 | IFACE 8.1, IFACE 8.2, IFACE 8.3 |
| IFACE-R9 | 2 | 2 | 2 | 0 | IFACE 9.1, IFACE 9.2 |
| IFACE-R10 | 3 | 3 | 2 | 0 | IFACE 3.2, IFACE 10.1 |
| IFACE-R11 | 3 | 3 | 2 | 0 | IFACE 1.2, IFACE 11.1 |
| IFACE-R12 | 5 | 5 | 2 | 0 | IFACE 12.1, IFACE 12.2 |

## Criterion to task to test

| Criterion | Tasks | Tests (named, not yet run) |
|---|---|---|
| TATSU-R1.1 | TATSU 1.2 | `scripts/tests/catalogue.test.mjs` (data side, exists) and `tests/property/CatalogueEqualsLockedSetPropertyTest.ts` |
| TATSU-R1.2 | TATSU 1.2 | `scripts/tests/catalogue.test.mjs` (data side, exists) and `tests/property/CatalogueEqualsLockedSetPropertyTest.ts` |
| TATSU-R1.3 | TATSU 1.2, TATSU 4.4 | `scripts/tests/catalogue.test.mjs` (data side, exists) and `tests/property/CatalogueEqualsLockedSetPropertyTest.ts`; `tests/e2e/shelf-catalogue.spec.ts` |
| TATSU-R1.4 | TATSU 1.5, TATSU 3.2 | `scripts/tests/no-external-requests.test.mjs`, `.kiro/hooks/tests/run.mjs`; `scripts/tests/no-accounts-or-payments.test.mjs` |
| TATSU-R1.5 | TATSU 4.3 | result file `docs/deploy-log.md` (dated checks of the public URL) |
| TATSU-R1.6 | TATSU 3.1 | `tests/unit/LicenceAndCreditsTest.ts` |
| TATSU-R1.7 | TATSU 1.2, TATSU 4.6 | `scripts/tests/catalogue.test.mjs` (data side, exists) and `tests/property/CatalogueEqualsLockedSetPropertyTest.ts`; `tests/e2e/shelf-stretch-coming.spec.ts` and `scripts/tests/no-ten-tales.test.mjs` (greps built copy and `src/` for `ten tales`, `all ten`, `10 tales`) |
| TATSU-R1.8 | TATSU 4.6 | `tests/e2e/shelf-stretch-coming.spec.ts` and `scripts/tests/no-ten-tales.test.mjs` (greps built copy and `src/` for `ten tales`, `all ten`, `10 tales`) |
| TATSU-R2.1 | TATSU 1.3 | `tests/property/ProvenanceLabelPropertyTest.ts`, `tests/unit/provenanceLabel.test.ts` |
| TATSU-R2.2 | TATSU 1.3 | `tests/property/ProvenanceLabelPropertyTest.ts`, `tests/unit/provenanceLabel.test.ts` |
| TATSU-R2.3 | TATSU 1.4 | `scripts/tests/audio-ownership.test.mjs` |
| TATSU-R2.4 | TATSU 3.6 | `scripts/tests/plot-text-sync.test.mjs` |
| TATSU-R2.5 | TATSU 3.1 | `tests/unit/LicenceAndCreditsTest.ts` |
| TATSU-R2.6 | TATSU 4.5 | result file `docs/kiro-writeup.md` reviewed against `docs/kiro-usage-log.md` by an independent agent |
| TATSU-R2.7 | TATSU 3.7 | `tests/property/ClosedLabelListPropertyTest.ts` |
| TATSU-R2.8 | TATSU 3.7 | `tests/property/ClosedLabelListPropertyTest.ts` |
| TATSU-R3.1 | TATSU 4.1 | `scripts/tests/source-of-truth.test.mjs` |
| TATSU-R3.2 | TATSU 1.1 | `scripts/tests/traceability.test.mjs` (fixture tree with a bad id and a stale file) |
| TATSU-R3.3 | TATSU 1.6 | `tests/unit/StageContractTest.ts`, `scripts/tests/contract.test.mjs` |
| TATSU-R3.4 | TATSU 4.2 | `scripts/tests/interfaces-doc.test.mjs` |
| TATSU-R3.5 | TATSU 4.1 | `scripts/tests/source-of-truth.test.mjs` |
| TATSU-R4.1 | TATSU 1.7, TATSU 5.8, TATSU 5.9 | `.kiro/hooks/tests/run.mjs`; `scripts/tests/workflows.test.mjs` and `scripts/tests/ledger.test.mjs`; result file `docs/kiro-usage-tracker.md` |
| TATSU-R4.2 | TATSU 1.7 | `.kiro/hooks/tests/run.mjs` |
| TATSU-R4.3 | TATSU 1.7 | `.kiro/hooks/tests/run.mjs` |
| TATSU-R4.4 | TATSU 1.8 | `.kiro/hooks/tests/run.mjs` |
| TATSU-R4.5 | TATSU 1.8 | `.kiro/hooks/tests/run.mjs` |
| TATSU-R4.6 | TATSU 1.9, TATSU 5.7 | result file `docs/hook-patches.md` and a recorded `kiro-ready` run from a sub-directory; result file `docs/MORNING-REPORT.md` (dated, with the ledger summary and the hooks self-check line) |
| TATSU-R5.1 | TATSU 1.1, TATSU 2.1 | `scripts/tests/traceability.test.mjs` (fixture tree with a bad id and a stale file); `scripts/tests/gate.test.mjs` (stub commands, one failing) |
| TATSU-R5.2 | TATSU 2.1 | `scripts/tests/gate.test.mjs` (stub commands, one failing) |
| TATSU-R5.3 | TATSU 2.2, TATSU 2.3 | a recorded green CI run (result file `docs/ci-run.md`); `scripts/tests/pins.test.mjs` |
| TATSU-R5.4 | TATSU 2.2 | a recorded green CI run (result file `docs/ci-run.md`) |
| TATSU-R6.1 | TATSU 3.4 | `tests/e2e/tale-landing.spec.ts` |
| TATSU-R6.2 | TATSU 3.3 | `tests/property/GentleRemovesEffectsPropertyTest.ts` |
| TATSU-R6.3 | FRIGHT 3.2 | `scripts/tests/baby-witch-staging.test.mjs` |
| TATSU-R6.4 | TATSU 3.5 | result file `docs/art-review.md` (manual, owner-signed) |
| TATSU-R6.5 | TATSU 3.1 | `tests/unit/LicenceAndCreditsTest.ts` |
| TATSU-R6.6 | TATSU 1.5 | `scripts/tests/no-external-requests.test.mjs`, `.kiro/hooks/tests/run.mjs` |
| TATSU-R7.1 | TATSU 5.1, TATSU 5.9, TATSU 5.7 | `scripts/tests/ledger.test.mjs`; result file `docs/kiro-usage-tracker.md`; result file `docs/MORNING-REPORT.md` (dated, with the ledger summary and the hooks self-check line) |
| TATSU-R7.2 | TATSU 5.1, TATSU 5.7 | `scripts/tests/ledger.test.mjs`; result file `docs/MORNING-REPORT.md` (dated, with the ledger summary and the hooks self-check line) |
| TATSU-R7.3 | TATSU 5.2, TATSU 5.3, TATSU 5.8 | `scripts/tests/agents.test.mjs`, `scripts/tests/agent-smoke.test.mjs`; `scripts/tests/agents.test.mjs` and result file `docs/kiro-usage-tracker.md` (a dated row per agent with a real-work run); `scripts/tests/workflows.test.mjs` and `scripts/tests/ledger.test.mjs` |
| TATSU-R7.4 | TATSU 5.4 | `scripts/tests/review-kit.test.mjs` |
| TATSU-R7.5 | TATSU 5.5 | `scripts/tests/review-kit.test.mjs` |
| TATSU-R7.6 | TATSU 5.6 | `scripts/tests/checkpoint.test.mjs` |
| CORP-R1.1 | CORP 3.3, CORP 3.4, CORP 9.11 | `tests/property/CatalogueEqualsLockedSetPropertyTest.ts`; result file `docs/corpus-run.md` (command output of `compile-tales` and `verify-tales`) and `scripts/tests/verify-tales.test.mjs`; `scripts/tests/catalogue.test.mjs` (data, exists) and `scripts/tests/build-catalogue.test.mjs` (stretch ids last, launch set, no pack, launch count exactly seven) |
| CORP-R1.2 | CORP 3.3 | `tests/property/CatalogueEqualsLockedSetPropertyTest.ts` |
| CORP-R1.3 | CORP 3.3 | `tests/property/CatalogueEqualsLockedSetPropertyTest.ts` |
| CORP-R1.4 | CORP 3.3, CORP 9.11 | `tests/property/CatalogueEqualsLockedSetPropertyTest.ts`; `scripts/tests/catalogue.test.mjs` (data, exists) and `scripts/tests/build-catalogue.test.mjs` (stretch ids last, launch set, no pack, launch count exactly seven) |
| CORP-R1.5 | CORP 3.3 | `tests/property/CatalogueEqualsLockedSetPropertyTest.ts` |
| CORP-R1.6 | CORP 3.3 | `tests/property/CatalogueEqualsLockedSetPropertyTest.ts` |
| CORP-R1.7 | CORP 3.4, CORP 9.1, CORP 9.7, CORP 9.11 | result file `docs/corpus-run.md` (command output of `compile-tales` and `verify-tales`) and `scripts/tests/verify-tales.test.mjs`; result file `docs/tales/auta-dodo.md`, proved by `node scripts/check-tale-done.mjs auta-dodo` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/baby-witch-town.md`, proved by `node scripts/check-tale-done.mjs baby-witch-town` and `tests/property/AllSevenPlayablePropertyTest.ts`, `scripts/tests/baby-witch-assets.test.mjs`; `scripts/tests/catalogue.test.mjs` (data, exists) and `scripts/tests/build-catalogue.test.mjs` (stretch ids last, launch set, no pack, launch count exactly seven) |
| CORP-R2.1 | CORP 3.1 | `tests/property/CleanupPropertyTest.ts`, `tests/property/LevelReplacesAgePropertyTest.ts` |
| CORP-R2.2 | CORP 3.1 | `tests/property/CleanupPropertyTest.ts`, `tests/property/LevelReplacesAgePropertyTest.ts` |
| CORP-R2.3 | CORP 3.1 | `tests/property/CleanupPropertyTest.ts`, `tests/property/LevelReplacesAgePropertyTest.ts` |
| CORP-R2.4 | CORP 3.1 | `tests/property/CleanupPropertyTest.ts`, `tests/property/LevelReplacesAgePropertyTest.ts` |
| CORP-R2.5 | CORP 3.1, CORP 3.4 | `tests/property/CleanupPropertyTest.ts`, `tests/property/LevelReplacesAgePropertyTest.ts`; result file `docs/corpus-run.md` (command output of `compile-tales` and `verify-tales`) and `scripts/tests/verify-tales.test.mjs` |
| CORP-R2.6 | CORP 1.1, CORP 3.2 | `tests/property/HaHashPropertyTest.ts`, `tests/property/GoldenJoinPropertyTest.ts`; `scripts/tests/compile-tales.test.mjs`, `tests/property/CompileDeterminismPropertyTest.ts` |
| CORP-R2.7 | CORP 3.2 | `scripts/tests/compile-tales.test.mjs`, `tests/property/CompileDeterminismPropertyTest.ts` |
| CORP-R3.1 | CORP 1.2, CORP 4.10, CORP 6.1 | `tests/unit/TaleSchemaTest.ts`, `tests/property/ReviewStatusGatePropertyTest.ts`; result file `docs/evidence/provenance/all.txt` and `scripts/tests/provenance.test.mjs`; `tests/unit/TaleSchemaTest.ts`, `tests/property/SpeakerDisplayPropertyTest.ts` |
| CORP-R3.2 | CORP 1.1, CORP 1.7, CORP 3.2 | `tests/property/HaHashPropertyTest.ts`, `tests/property/GoldenJoinPropertyTest.ts`; `scripts/tests/check-tale-sync.test.mjs`; `scripts/tests/compile-tales.test.mjs`, `tests/property/CompileDeterminismPropertyTest.ts` |
| CORP-R3.3 | CORP 1.3, CORP 6.4 | `tests/property/BeatNumberingPropertyTest.ts`; `scripts/tests/verify-tales.test.mjs` (legacy shock and missing budget mutations), `scripts/tests/packs-json.test.mjs` |
| CORP-R3.4 | CORP 1.4 | `tests/property/WordParityPropertyTest.ts` |
| CORP-R3.5 | CORP 1.5 | `tests/property/NfcPropertyTest.ts` |
| CORP-R3.6 | CORP 1.2 | `tests/unit/TaleSchemaTest.ts`, `tests/property/ReviewStatusGatePropertyTest.ts` |
| CORP-R3.7 | CORP 1.6, CORP 3.2 | `tests/unit/TwoTextRuleTest.ts`; `scripts/tests/compile-tales.test.mjs`, `tests/property/CompileDeterminismPropertyTest.ts` |
| CORP-R3.8 | CORP 1.6 | `tests/unit/TwoTextRuleTest.ts` |
| CORP-R4.1 | CORP 4.1 | `tests/unit/provenanceLabel.test.ts` |
| CORP-R4.2 | CORP 4.2 | `tests/property/AudioBadgePropertyTest.ts` |
| CORP-R4.3 | CORP 4.2 | `tests/property/AudioBadgePropertyTest.ts` |
| CORP-R4.4 | CORP 4.8 | result file `docs/narration/auta-dodo.md` (aligner version and measured offsets) and `scripts/tests/verify-tales.test.mjs` |
| CORP-R4.5 | CORP 4.5, CORP 4.6 | result file `docs/narration/spitch-listening-test.md` (dated, with the blind-panel scores of `spikes/spitch/results.json`); result file `docs/narration/spitch-run.md` and `scripts/tests/verify-tales.test.mjs` |
| CORP-R5.1 | CORP 4.4, CORP 4.9, CORP 4.11, CORP 4.12 | `tests/unit/SpeechAdapterTest.ts`; result file `docs/narration/spitch-run.md` and `scripts/tests/narrate.test.mjs`; `scripts/tests/narrate.test.mjs`; `scripts/tests/narrate.test.mjs` (cap, default cap, fake not capped, 402 blocked without the key, probe) |
| CORP-R5.2 | CORP 4.3 | `tests/property/AudioAssetsPropertyTest.ts` |
| CORP-R5.3 | CORP 4.3 | `tests/property/AudioAssetsPropertyTest.ts` |
| CORP-R5.4 | CORP 4.3 | `tests/property/AudioAssetsPropertyTest.ts` |
| CORP-R5.5 | CORP 4.3, CORP 4.6, CORP 4.9, CORP 4.11, CORP 4.12 | `tests/property/AudioAssetsPropertyTest.ts`; result file `docs/narration/spitch-run.md` and `scripts/tests/verify-tales.test.mjs`; result file `docs/narration/spitch-run.md` and `scripts/tests/narrate.test.mjs`; `scripts/tests/narrate.test.mjs`; `scripts/tests/narrate.test.mjs` (cap, default cap, fake not capped, 402 blocked without the key, probe) |
| CORP-R5.6 | CORP 4.2 | `tests/property/AudioBadgePropertyTest.ts` |
| CORP-R6.1 | CORP 4.7 | `scripts/tests/narration-rights.test.mjs` |
| CORP-R6.2 | CORP 4.8 | result file `docs/narration/auta-dodo.md` (aligner version and measured offsets) and `scripts/tests/verify-tales.test.mjs` |
| CORP-R6.3 | CORP 4.7 | `scripts/tests/narration-rights.test.mjs` |
| CORP-R6.4 | CORP 4.8 | result file `docs/narration/auta-dodo.md` (aligner version and measured offsets) and `scripts/tests/verify-tales.test.mjs` |
| CORP-R7.1 | CORP 2.1, CORP 3.4 | `scripts/tests/verify-tales.test.mjs` (one mutation per check); result file `docs/corpus-run.md` (command output of `compile-tales` and `verify-tales`) and `scripts/tests/verify-tales.test.mjs` |
| CORP-R7.2 | CORP 2.1 | `scripts/tests/verify-tales.test.mjs` (one mutation per check) |
| CORP-R7.3 | CORP 2.1 | `scripts/tests/verify-tales.test.mjs` (one mutation per check) |
| CORP-R7.4 | CORP 2.1 | `scripts/tests/verify-tales.test.mjs` (one mutation per check) |
| CORP-R7.5 | CORP 2.1, CORP 2.3 | `scripts/tests/verify-tales.test.mjs` (one mutation per check); `scripts/tests/font-glyphs.test.mjs` |
| CORP-R7.6 | CORP 2.2 | `tests/e2e/hotspot-bounds.spec.ts` |
| CORP-R7.7 | CORP 2.1 | `scripts/tests/verify-tales.test.mjs` (one mutation per check) |
| CORP-R7.8 | CORP 1.7 | `scripts/tests/check-tale-sync.test.mjs` |
| CORP-R7.9 | CORP 5.3 | `scripts/tests/pack-budget.test.mjs`, `tests/property/PackBudgetPropertyTest.ts` |
| CORP-R8.1 | CORP 5.1 | `tests/property/SceneRulePropertyTest.ts`, `scripts/tests/scene-rules.test.mjs` (one mutation per rule; a 12-scene monster tale passes with a warning-free run) |
| CORP-R8.2 | CORP 5.1 | `tests/property/SceneRulePropertyTest.ts`, `scripts/tests/scene-rules.test.mjs` (one mutation per rule; a 12-scene monster tale passes with a warning-free run) |
| CORP-R8.3 | CORP 5.1 | `tests/property/SceneRulePropertyTest.ts`, `scripts/tests/scene-rules.test.mjs` (one mutation per rule; a 12-scene monster tale passes with a warning-free run) |
| CORP-R8.4 | CORP 5.1 | `tests/property/SceneRulePropertyTest.ts`, `scripts/tests/scene-rules.test.mjs` (one mutation per rule; a 12-scene monster tale passes with a warning-free run) |
| CORP-R8.5 | CORP 5.1 | `tests/property/SceneRulePropertyTest.ts`, `scripts/tests/scene-rules.test.mjs` (one mutation per rule; a 12-scene monster tale passes with a warning-free run) |
| CORP-R9.1 | CORP 5.2, CORP 5.4 | `scripts/tests/pack-config.test.mjs`, `scripts/tests/no-hardcoded-limits.test.mjs` (greps the scripts for the literals 8000000, 250000, 1000000); `scripts/tests/bundle-budget.test.mjs` |
| CORP-R9.2 | CORP 5.3 | `scripts/tests/pack-budget.test.mjs`, `tests/property/PackBudgetPropertyTest.ts` |
| CORP-R9.3 | CORP 5.2 | `scripts/tests/pack-config.test.mjs`, `scripts/tests/no-hardcoded-limits.test.mjs` (greps the scripts for the literals 8000000, 250000, 1000000) |
| CORP-R9.4 | CORP 5.5 | result file `docs/tales/auta-dodo.md` (measured pack bytes) and `docs/decisions.md` (dated owner entry) |
| CORP-R9.5 | CORP 5.4 | `scripts/tests/bundle-budget.test.mjs` |
| CORP-R10.1 | CORP 6.1 | `tests/unit/TaleSchemaTest.ts`, `tests/property/SpeakerDisplayPropertyTest.ts` |
| CORP-R10.2 | CORP 6.2 | `scripts/tests/animation-assets.test.mjs`, `tests/property/AnimationAssetsPropertyTest.ts` |
| CORP-R10.3 | CORP 6.2 | `scripts/tests/animation-assets.test.mjs`, `tests/property/AnimationAssetsPropertyTest.ts` |
| CORP-R10.4 | CORP 6.2 | `scripts/tests/animation-assets.test.mjs`, `tests/property/AnimationAssetsPropertyTest.ts` |
| CORP-R10.5 | CORP 6.3, CORP 9.7 | `scripts/tests/baby-witch-assets.test.mjs`; result file `docs/tales/baby-witch-town.md`, proved by `node scripts/check-tale-done.mjs baby-witch-town` and `tests/property/AllSevenPlayablePropertyTest.ts`, `scripts/tests/baby-witch-assets.test.mjs` |
| CORP-R10.6 | CORP 6.4 | `scripts/tests/verify-tales.test.mjs` (legacy shock and missing budget mutations), `scripts/tests/packs-json.test.mjs` |
| CORP-R10.7 | CORP 6.4 | `scripts/tests/verify-tales.test.mjs` (legacy shock and missing budget mutations), `scripts/tests/packs-json.test.mjs` |
| CORP-R10.8 | CORP 6.1, CORP 7.5 | `tests/unit/TaleSchemaTest.ts`, `tests/property/SpeakerDisplayPropertyTest.ts`; `scripts/tests/narrate.test.mjs` (per-beat voice cases), `scripts/tests/voice-map.test.mjs` |
| CORP-R11.1 | CORP 7.1, CORP 7.3 | `scripts/tests/voice-map.test.mjs`, `tests/property/VoiceMapPropertyTest.ts`; result file `docs/narration/spitch-listening-test.md` (scores by Jamal Ibrahim Umar, chosen pair, dated) and `scripts/tests/voice-map.test.mjs` |
| CORP-R11.2 | CORP 7.3 | result file `docs/narration/spitch-listening-test.md` (scores by Jamal Ibrahim Umar, chosen pair, dated) and `scripts/tests/voice-map.test.mjs` |
| CORP-R11.3 | CORP 7.1 | `scripts/tests/voice-map.test.mjs`, `tests/property/VoiceMapPropertyTest.ts` |
| CORP-R11.4 | CORP 7.1, CORP 7.5 | `scripts/tests/voice-map.test.mjs`, `tests/property/VoiceMapPropertyTest.ts`; `scripts/tests/narrate.test.mjs` (per-beat voice cases), `scripts/tests/voice-map.test.mjs` |
| CORP-R11.5 | CORP 7.2 | `scripts/tests/audio-reencode.test.mjs` |
| CORP-R11.6 | CORP 7.1, CORP 7.3, CORP 7.5 | `scripts/tests/voice-map.test.mjs`, `tests/property/VoiceMapPropertyTest.ts`; result file `docs/narration/spitch-listening-test.md` (scores by Jamal Ibrahim Umar, chosen pair, dated) and `scripts/tests/voice-map.test.mjs`; `scripts/tests/narrate.test.mjs` (per-beat voice cases), `scripts/tests/voice-map.test.mjs` |
| CORP-R11.7 | CORP 7.4 | `scripts/tests/no-licence-gate.test.mjs` |
| CORP-R12.1 | CORP 9.0, CORP 9.1, CORP 9.2, CORP 9.3, CORP 9.4, CORP 9.5, CORP 9.6, CORP 9.7, CORP 9.8, CORP 9.9, CORP 9.10 | `scripts/tests/check-tale-done.test.mjs` (a checklist with one item removed, a missing sign-off, an over-budget pack and a tale out of order each exit 1); result file `docs/tales/auta-dodo.md`, proved by `node scripts/check-tale-done.mjs auta-dodo` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-greedy-birds.md`, proved by `node scripts/check-tale-done.mjs gizo-greedy-birds` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/lion-leopard.md`, proved by `node scripts/check-tale-done.mjs lion-leopard` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/dodo-magic-door.md`, proved by `node scripts/check-tale-done.mjs dodo-magic-door` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/water-of-ladi.md`, proved by `node scripts/check-tale-done.mjs water-of-ladi` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/cheated-death.md`, proved by `node scripts/check-tale-done.mjs cheated-death` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/baby-witch-town.md`, proved by `node scripts/check-tale-done.mjs baby-witch-town` and `tests/property/AllSevenPlayablePropertyTest.ts`, `scripts/tests/baby-witch-assets.test.mjs`; result file `docs/tales/goat-hyena.md`, proved by `node scripts/check-tale-done.mjs goat-hyena` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-hyena-cubs.md`, proved by `node scripts/check-tale-done.mjs gizo-hyena-cubs` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-lion.md`, proved by `node scripts/check-tale-done.mjs gizo-lion` and `scripts/tests/check-tale-done.test.mjs` |
| CORP-R12.2 | CORP 9.0, CORP 9.1, CORP 9.2, CORP 9.3, CORP 9.4, CORP 9.5, CORP 9.6, CORP 9.7, CORP 9.8, CORP 9.9, CORP 9.10 | `scripts/tests/check-tale-done.test.mjs` (a checklist with one item removed, a missing sign-off, an over-budget pack and a tale out of order each exit 1); result file `docs/tales/auta-dodo.md`, proved by `node scripts/check-tale-done.mjs auta-dodo` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-greedy-birds.md`, proved by `node scripts/check-tale-done.mjs gizo-greedy-birds` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/lion-leopard.md`, proved by `node scripts/check-tale-done.mjs lion-leopard` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/dodo-magic-door.md`, proved by `node scripts/check-tale-done.mjs dodo-magic-door` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/water-of-ladi.md`, proved by `node scripts/check-tale-done.mjs water-of-ladi` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/cheated-death.md`, proved by `node scripts/check-tale-done.mjs cheated-death` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/baby-witch-town.md`, proved by `node scripts/check-tale-done.mjs baby-witch-town` and `tests/property/AllSevenPlayablePropertyTest.ts`, `scripts/tests/baby-witch-assets.test.mjs`; result file `docs/tales/goat-hyena.md`, proved by `node scripts/check-tale-done.mjs goat-hyena` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-hyena-cubs.md`, proved by `node scripts/check-tale-done.mjs gizo-hyena-cubs` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-lion.md`, proved by `node scripts/check-tale-done.mjs gizo-lion` and `scripts/tests/check-tale-done.test.mjs` |
| CORP-R12.3 | CORP 9.0 | `scripts/tests/check-tale-done.test.mjs` (a checklist with one item removed, a missing sign-off, an over-budget pack and a tale out of order each exit 1) |
| CORP-R12.4 | CORP 9.1, CORP 9.2, CORP 9.3, CORP 9.4, CORP 9.5, CORP 9.6, CORP 9.7, CORP 9.8, CORP 9.9, CORP 9.10 | result file `docs/tales/auta-dodo.md`, proved by `node scripts/check-tale-done.mjs auta-dodo` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-greedy-birds.md`, proved by `node scripts/check-tale-done.mjs gizo-greedy-birds` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/lion-leopard.md`, proved by `node scripts/check-tale-done.mjs lion-leopard` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/dodo-magic-door.md`, proved by `node scripts/check-tale-done.mjs dodo-magic-door` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/water-of-ladi.md`, proved by `node scripts/check-tale-done.mjs water-of-ladi` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/cheated-death.md`, proved by `node scripts/check-tale-done.mjs cheated-death` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/baby-witch-town.md`, proved by `node scripts/check-tale-done.mjs baby-witch-town` and `tests/property/AllSevenPlayablePropertyTest.ts`, `scripts/tests/baby-witch-assets.test.mjs`; result file `docs/tales/goat-hyena.md`, proved by `node scripts/check-tale-done.mjs goat-hyena` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-hyena-cubs.md`, proved by `node scripts/check-tale-done.mjs gizo-hyena-cubs` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-lion.md`, proved by `node scripts/check-tale-done.mjs gizo-lion` and `scripts/tests/check-tale-done.test.mjs` |
| CORP-R12.5 | CORP 9.0 | `scripts/tests/check-tale-done.test.mjs` (a checklist with one item removed, a missing sign-off, an over-budget pack and a tale out of order each exit 1) |
| CORP-R12.6 | CORP 9.1, CORP 9.2, CORP 9.3, CORP 9.4, CORP 9.5, CORP 9.6, CORP 9.7, CORP 9.8, CORP 9.9, CORP 9.10 | result file `docs/tales/auta-dodo.md`, proved by `node scripts/check-tale-done.mjs auta-dodo` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-greedy-birds.md`, proved by `node scripts/check-tale-done.mjs gizo-greedy-birds` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/lion-leopard.md`, proved by `node scripts/check-tale-done.mjs lion-leopard` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/dodo-magic-door.md`, proved by `node scripts/check-tale-done.mjs dodo-magic-door` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/water-of-ladi.md`, proved by `node scripts/check-tale-done.mjs water-of-ladi` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/cheated-death.md`, proved by `node scripts/check-tale-done.mjs cheated-death` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/baby-witch-town.md`, proved by `node scripts/check-tale-done.mjs baby-witch-town` and `tests/property/AllSevenPlayablePropertyTest.ts`, `scripts/tests/baby-witch-assets.test.mjs`; result file `docs/tales/goat-hyena.md`, proved by `node scripts/check-tale-done.mjs goat-hyena` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-hyena-cubs.md`, proved by `node scripts/check-tale-done.mjs gizo-hyena-cubs` and `scripts/tests/check-tale-done.test.mjs`; result file `docs/tales/gizo-lion.md`, proved by `node scripts/check-tale-done.mjs gizo-lion` and `scripts/tests/check-tale-done.test.mjs` |
| CORP-R13.1 | CORP 8.2, CORP 8.3 | `scripts/tests/art-briefs.test.mjs`; `scripts/tests/workflows.test.mjs` (render-plates) and result file `review/plates/auta-dodo/manifest.json` |
| CORP-R13.2 | CORP 8.2 | `scripts/tests/art-briefs.test.mjs` |
| CORP-R13.3 | CORP 8.1, CORP 8.3 | result file `docs/evidence/art/agy-test.md` and `scripts/tests/art-evidence.test.mjs` (an "it works" claim fails without an image file); `scripts/tests/workflows.test.mjs` (render-plates) and result file `review/plates/auta-dodo/manifest.json` |
| CORP-R13.4 | CORP 8.2, CORP 8.3 | `scripts/tests/art-briefs.test.mjs`; `scripts/tests/workflows.test.mjs` (render-plates) and result file `review/plates/auta-dodo/manifest.json` |
| READ-R1.1 | READ 2.1 | `tests/unit/TokensDeclaredOnceTest.ts` |
| READ-R1.2 | READ 2.2 | `tests/unit/StageContractTest.ts` |
| READ-R1.3 | READ 2.2 | `tests/unit/StageContractTest.ts` |
| READ-R1.4 | READ 2.2 | `tests/unit/StageContractTest.ts` |
| READ-R1.5 | READ 4.1, READ 4.2 | `tests/unit/MountStageTest.ts`, `tests/property/MountLeakPropertyTest.ts`; `tests/e2e/reader-matches-mock.spec.ts` |
| READ-R2.1 | READ 2.3 | `scripts/tests/font-glyphs.test.mjs`, `tests/e2e/fonts-offline.spec.ts` |
| READ-R2.2 | READ 2.3 | `scripts/tests/font-glyphs.test.mjs`, `tests/e2e/fonts-offline.spec.ts` |
| READ-R3.1 | READ 1.1, READ 4.5 | `tests/property/ClampPinPropertyTest.ts`; result file `docs/evidence/device/README.md` |
| READ-R3.2 | READ 1.1, READ 3.2 | `tests/property/ClampPinPropertyTest.ts`; `tests/e2e/hotspots.spec.ts` (360x800, 390x844, 1440x900) |
| READ-R3.3 | READ 3.2 | `tests/e2e/hotspots.spec.ts` (360x800, 390x844, 1440x900) |
| READ-R3.4 | READ 3.2 | `tests/e2e/hotspots.spec.ts` (360x800, 390x844, 1440x900) |
| READ-R3.5 | READ 1.1 | `tests/property/ClampPinPropertyTest.ts` |
| READ-R4.1 | READ 3.1 | `tests/unit/GateTest.ts`, `tests/e2e/gate.spec.ts` |
| READ-R4.2 | READ 1.2 | `tests/property/ChooseRitualPropertyTest.ts` |
| READ-R4.3 | READ 3.1 | `tests/unit/GateTest.ts`, `tests/e2e/gate.spec.ts` |
| READ-R4.4 | READ 3.1 | `tests/unit/GateTest.ts`, `tests/e2e/gate.spec.ts` |
| READ-R4.5 | READ 1.2 | `tests/property/ChooseRitualPropertyTest.ts` |
| READ-R4.6 | READ 3.1 | `tests/unit/GateTest.ts`, `tests/e2e/gate.spec.ts` |
| READ-R5.1 | READ 3.3 | `tests/property/WordTokensPropertyTest.ts`, `tests/e2e/word-tokens.spec.ts` |
| READ-R5.2 | READ 3.3 | `tests/property/WordTokensPropertyTest.ts`, `tests/e2e/word-tokens.spec.ts` |
| READ-R5.3 | READ 1.3, READ 3.3 | `tests/property/TokenAtPropertyTest.ts`; `tests/property/WordTokensPropertyTest.ts`, `tests/e2e/word-tokens.spec.ts` |
| READ-R5.4 | READ 3.3 | `tests/property/WordTokensPropertyTest.ts`, `tests/e2e/word-tokens.spec.ts` |
| READ-R6.1 | READ 3.4 | `tests/unit/NotePopoverTest.ts` |
| READ-R6.2 | READ 3.4 | `tests/unit/NotePopoverTest.ts` |
| READ-R6.3 | READ 3.4 | `tests/unit/NotePopoverTest.ts` |
| READ-R6.4 | READ 3.4 | `tests/unit/NotePopoverTest.ts` |
| READ-R7.1 | READ 3.5 | `tests/unit/SourceSheetTest.ts` |
| READ-R7.2 | READ 1.4 | `tests/property/SourceSheetPropertyTest.ts` |
| READ-R7.3 | READ 1.4 | `tests/property/SourceSheetPropertyTest.ts` |
| READ-R7.4 | READ 3.5 | `tests/unit/SourceSheetTest.ts` |
| READ-R7.5 | READ 3.5 | `tests/unit/SourceSheetTest.ts` |
| READ-R7.6 | READ 3.5 | `tests/unit/SourceSheetTest.ts` |
| READ-R8.1 | READ 4.1, READ 4.2 | `tests/unit/MountStageTest.ts`, `tests/property/MountLeakPropertyTest.ts`; `tests/e2e/reader-matches-mock.spec.ts` |
| READ-R8.2 | READ 4.1 | `tests/unit/MountStageTest.ts`, `tests/property/MountLeakPropertyTest.ts` |
| READ-R8.3 | READ 4.1 | `tests/unit/MountStageTest.ts`, `tests/property/MountLeakPropertyTest.ts` |
| READ-R8.4 | READ 4.1 | `tests/unit/MountStageTest.ts`, `tests/property/MountLeakPropertyTest.ts` |
| READ-R9.1 | READ 3.6 | `tests/unit/PlayerTest.ts`, `tests/e2e/playback.spec.ts` |
| READ-R9.2 | READ 3.6 | `tests/unit/PlayerTest.ts`, `tests/e2e/playback.spec.ts` |
| READ-R9.3 | READ 3.6 | `tests/unit/PlayerTest.ts`, `tests/e2e/playback.spec.ts` |
| READ-R9.4 | READ 3.6 | `tests/unit/PlayerTest.ts`, `tests/e2e/playback.spec.ts` |
| READ-R9.5 | READ 3.6 | `tests/unit/PlayerTest.ts`, `tests/e2e/playback.spec.ts` |
| READ-R9.6 | READ 3.7 | `tests/unit/NoSoundBeforeGestureTest.ts` |
| READ-R10.1 | READ 4.3, READ 4.4, READ 4.5 | `tests/e2e/layout-a11y.spec.ts` (with axe); result file `docs/evidence/qa/defects.md`; result file `docs/evidence/device/README.md` |
| READ-R10.2 | READ 4.3, READ 4.4 | `tests/e2e/layout-a11y.spec.ts` (with axe); result file `docs/evidence/qa/defects.md` |
| READ-R10.3 | READ 4.3 | `tests/e2e/layout-a11y.spec.ts` (with axe) |
| READ-R10.4 | READ 4.3 | `tests/e2e/layout-a11y.spec.ts` (with axe) |
| READ-R10.5 | READ 4.3 | `tests/e2e/layout-a11y.spec.ts` (with axe) |
| READ-R11.1 | READ 5.1, READ 5.2 | `tests/property/DensityPropertyTest.ts`; `tests/unit/ListenModeTest.ts`, `tests/e2e/listen-mode.spec.ts` |
| READ-R11.2 | READ 5.1 | `tests/property/DensityPropertyTest.ts` |
| READ-R11.3 | READ 5.1, READ 5.2 | `tests/property/DensityPropertyTest.ts`; `tests/unit/ListenModeTest.ts`, `tests/e2e/listen-mode.spec.ts` |
| READ-R11.4 | READ 5.1, READ 5.3 | `tests/property/DensityPropertyTest.ts`; `tests/e2e/listen-sound-off.spec.ts` (with axe) |
| READ-R11.5 | READ 5.2, READ 5.3 | `tests/unit/ListenModeTest.ts`, `tests/e2e/listen-mode.spec.ts`; `tests/e2e/listen-sound-off.spec.ts` (with axe) |
| READ-R11.6 | READ 5.3 | `tests/e2e/listen-sound-off.spec.ts` (with axe) |
| READ-R11.7 | READ 5.1 | `tests/property/DensityPropertyTest.ts` |
| READ-R12.1 | READ 6.1 | `tests/property/LampMotionPropertyTest.ts` |
| READ-R12.2 | READ 6.2 | `tests/e2e/touch-drag.spec.ts` (touch emulation, 360x800) |
| READ-R12.3 | READ 6.1 | `tests/property/LampMotionPropertyTest.ts` |
| READ-R12.4 | READ 6.2 | `tests/e2e/touch-drag.spec.ts` (touch emulation, 360x800) |
| READ-R12.5 | READ 6.1 | `tests/property/LampMotionPropertyTest.ts` |
| READ-R12.6 | READ 6.3 | result file `docs/evidence/device/README.md` |
| READ-R13.1 | READ 6.4, READ 6.5 | `tests/property/FirstRunLevelPropertyTest.ts`, `tests/e2e/first-run.spec.ts`; `tests/e2e/settings-nightmare.spec.ts` (360x800 and 1440x900), `tests/unit/FrightLabelsTest.ts` |
| READ-R13.2 | READ 6.4 | `tests/property/FirstRunLevelPropertyTest.ts`, `tests/e2e/first-run.spec.ts` |
| READ-R13.3 | READ 6.4 | `tests/property/FirstRunLevelPropertyTest.ts`, `tests/e2e/first-run.spec.ts` |
| READ-R14.1 | READ 7.1 | `scripts/tests/viewport-units.test.mjs`, `tests/e2e/no-dvh-360x640.spec.ts` |
| READ-R14.2 | READ 7.1 | `scripts/tests/viewport-units.test.mjs`, `tests/e2e/no-dvh-360x640.spec.ts` |
| READ-R14.3 | READ 7.1 | `scripts/tests/viewport-units.test.mjs`, `tests/e2e/no-dvh-360x640.spec.ts` |
| READ-R15.1 | READ 7.2 | `tests/e2e/header-360.spec.ts` |
| READ-R15.2 | READ 7.2 | `tests/e2e/header-360.spec.ts` |
| READ-R15.3 | READ 7.2 | `tests/e2e/header-360.spec.ts` |
| READ-R16.1 | READ 7.3 | `tests/e2e/dark-plate-legibility.spec.ts` (with axe and a luminance sample) |
| READ-R16.2 | READ 7.3 | `tests/e2e/dark-plate-legibility.spec.ts` (with axe and a luminance sample) |
| READ-R16.3 | READ 7.3 | `tests/e2e/dark-plate-legibility.spec.ts` (with axe and a luminance sample) |
| READ-R17.1 | READ 7.4 | `tests/property/PlaceMenuPropertyTest.ts`, `tests/e2e/long-beat-and-menu.spec.ts` |
| READ-R17.2 | READ 7.4 | `tests/property/PlaceMenuPropertyTest.ts`, `tests/e2e/long-beat-and-menu.spec.ts` |
| READ-R17.3 | READ 7.4 | `tests/property/PlaceMenuPropertyTest.ts`, `tests/e2e/long-beat-and-menu.spec.ts` |
| READ-R18.1 | READ 8.1 | `tests/unit/ParallaxLayersTest.ts` |
| READ-R18.2 | READ 8.2 | `tests/unit/AtlasCreatureTest.ts` |
| READ-R18.3 | READ 8.3 | `tests/unit/FogFallbackTest.ts`, `scripts/tests/bundle-budget.test.mjs` |
| READ-R18.4 | READ 8.4 | `tests/unit/ClipMaskTest.ts`, `tests/e2e/clips-reduced-motion.spec.ts` |
| READ-R18.5 | READ 8.5 | `tests/unit/InteractiveMomentTest.ts`, `tests/unit/AnimationDegradeTest.ts` |
| READ-R18.6 | READ 8.3, READ 8.6 | `tests/unit/FogFallbackTest.ts`, `scripts/tests/bundle-budget.test.mjs`; `scripts/tests/bundle-budget.test.mjs`, `tests/property/FlashRatePropertyTest.ts` |
| READ-R18.7 | READ 8.5 | `tests/unit/InteractiveMomentTest.ts`, `tests/unit/AnimationDegradeTest.ts` |
| READ-R18.8 | READ 8.2, READ 8.4 | `tests/unit/AtlasCreatureTest.ts`; `tests/unit/ClipMaskTest.ts`, `tests/e2e/clips-reduced-motion.spec.ts` |
| READ-R19.1 | READ 7.5, READ 7.6 | `tests/property/PlateShareProperty.test.ts`, `tests/e2e/phone-not-too-full.spec.ts` (360x640, 360x800, 390x844; every beat of `auta-dodo`; each density; with the sheet open); `scripts/tests/visual-review-manifest.test.mjs` |
| READ-R19.2 | READ 7.5 | `tests/property/PlateShareProperty.test.ts`, `tests/e2e/phone-not-too-full.spec.ts` (360x640, 360x800, 390x844; every beat of `auta-dodo`; each density; with the sheet open) |
| READ-R19.3 | READ 7.5 | `tests/property/PlateShareProperty.test.ts`, `tests/e2e/phone-not-too-full.spec.ts` (360x640, 360x800, 390x844; every beat of `auta-dodo`; each density; with the sheet open) |
| READ-R19.4 | READ 7.5, READ 7.6 | `tests/property/PlateShareProperty.test.ts`, `tests/e2e/phone-not-too-full.spec.ts` (360x640, 360x800, 390x844; every beat of `auta-dodo`; each density; with the sheet open); `scripts/tests/visual-review-manifest.test.mjs` |
| READ-R19.5 | READ 7.5 | `tests/property/PlateShareProperty.test.ts`, `tests/e2e/phone-not-too-full.spec.ts` (360x640, 360x800, 390x844; every beat of `auta-dodo`; each density; with the sheet open) |
| FRIGHT-R1.1 | FRIGHT 1.1 | `tests/property/FrightPolicyPropertyTest.ts` |
| FRIGHT-R1.2 | FRIGHT 1.1 | `tests/property/FrightPolicyPropertyTest.ts` |
| FRIGHT-R1.3 | FRIGHT 1.1 | `tests/property/FrightPolicyPropertyTest.ts` |
| FRIGHT-R1.4 | FRIGHT 1.1, FRIGHT 2.8 | `tests/property/FrightPolicyPropertyTest.ts`; `tests/unit/PeakWiringTest.ts` |
| FRIGHT-R2.1 | FRIGHT 1.2, FRIGHT 2.1 | `tests/property/CreepPropertyTest.ts`; `tests/unit/CreepLoopTest.ts` (fake `requestAnimationFrame`) |
| FRIGHT-R2.2 | FRIGHT 1.2 | `tests/property/CreepPropertyTest.ts` |
| FRIGHT-R2.3 | FRIGHT 1.2 | `tests/property/CreepPropertyTest.ts` |
| FRIGHT-R2.4 | FRIGHT 2.1 | `tests/unit/CreepLoopTest.ts` (fake `requestAnimationFrame`) |
| FRIGHT-R3.1 | FRIGHT 2.2 | `tests/e2e/seven-stones.spec.ts`, `tests/unit/StonesBarTest.ts` |
| FRIGHT-R3.2 | FRIGHT 1.3 | `tests/property/StonesMachinePropertyTest.ts` |
| FRIGHT-R3.3 | FRIGHT 1.3 | `tests/property/StonesMachinePropertyTest.ts` |
| FRIGHT-R3.4 | FRIGHT 1.3 | `tests/property/StonesMachinePropertyTest.ts` |
| FRIGHT-R3.5 | FRIGHT 1.3 | `tests/property/StonesMachinePropertyTest.ts` |
| FRIGHT-R3.6 | FRIGHT 2.2 | `tests/e2e/seven-stones.spec.ts`, `tests/unit/StonesBarTest.ts` |
| FRIGHT-R3.7 | FRIGHT 2.2 | `tests/e2e/seven-stones.spec.ts`, `tests/unit/StonesBarTest.ts` |
| FRIGHT-R4.1 | FRIGHT 1.4 | `tests/property/HeartbeatPropertyTest.ts` |
| FRIGHT-R4.2 | FRIGHT 2.3 | `tests/unit/AudioBedTest.ts` (fake `AudioContext`) |
| FRIGHT-R4.3 | FRIGHT 2.3 | `tests/unit/AudioBedTest.ts` (fake `AudioContext`) |
| FRIGHT-R4.4 | FRIGHT 2.3 | `tests/unit/AudioBedTest.ts` (fake `AudioContext`) |
| FRIGHT-R5.1 | FRIGHT 2.1, FRIGHT 2.4 | `tests/unit/CreepLoopTest.ts` (fake `requestAnimationFrame`); `tests/e2e/reduced-motion.spec.ts`, `tests/property/FlashRatePropertyTest.ts` |
| FRIGHT-R5.2 | FRIGHT 2.4 | `tests/e2e/reduced-motion.spec.ts`, `tests/property/FlashRatePropertyTest.ts` |
| FRIGHT-R5.3 | FRIGHT 2.4 | `tests/e2e/reduced-motion.spec.ts`, `tests/property/FlashRatePropertyTest.ts` |
| FRIGHT-R5.4 | FRIGHT 2.4 | `tests/e2e/reduced-motion.spec.ts`, `tests/property/FlashRatePropertyTest.ts` |
| FRIGHT-R5.5 | FRIGHT 3.1 | `tests/property/FamilyModePropertyTest.ts` |
| FRIGHT-R5.6 | FRIGHT 2.4 | `tests/e2e/reduced-motion.spec.ts`, `tests/property/FlashRatePropertyTest.ts` |
| FRIGHT-R5.7 | FRIGHT 3.1 | `tests/property/FamilyModePropertyTest.ts` |
| FRIGHT-R6.1 | FRIGHT 3.2 | `scripts/tests/baby-witch-staging.test.mjs` |
| FRIGHT-R6.2 | FRIGHT 3.2 | `scripts/tests/baby-witch-staging.test.mjs` |
| FRIGHT-R6.3 | FRIGHT 3.3 | `tests/e2e/content-notes.spec.ts` |
| FRIGHT-R6.4 | FRIGHT 3.2 | `scripts/tests/baby-witch-staging.test.mjs` |
| FRIGHT-R6.5 | FRIGHT 2.5 | `scripts/tests/bundle-budget.test.mjs`, `tests/unit/MonsterRendererTest.ts` |
| FRIGHT-R7.1 | FRIGHT 4.1 | `.kiro/hooks/tests/run.mjs` (read-only run; result in `docs/hook-patches.md`) |
| FRIGHT-R7.2 | FRIGHT 4.1 | `.kiro/hooks/tests/run.mjs` (read-only run; result in `docs/hook-patches.md`) |
| FRIGHT-R7.3 | FRIGHT 4.1 | `.kiro/hooks/tests/run.mjs` (read-only run; result in `docs/hook-patches.md`) |
| FRIGHT-R7.4 | FRIGHT 4.1 | `.kiro/hooks/tests/run.mjs` (read-only run; result in `docs/hook-patches.md`) |
| FRIGHT-R7.5 | FRIGHT 0.1, FRIGHT 4.1 | result file `docs/hook-patches.md` (owner entry with the hook test output); `scripts/tests/fright-gate-order.test.mjs` asserts that this task is the first task of this file; `.kiro/hooks/tests/run.mjs` (read-only run; result in `docs/hook-patches.md`) |
| FRIGHT-R7.6 | FRIGHT 0.1 | result file `docs/hook-patches.md` (owner entry with the hook test output); `scripts/tests/fright-gate-order.test.mjs` asserts that this task is the first task of this file |
| FRIGHT-R8.1 | FRIGHT 1.5, FRIGHT 3.4 | `tests/property/DreadBudgetPropertyTest.ts`; `scripts/tests/dread-budget-verify.test.mjs` |
| FRIGHT-R8.2 | FRIGHT 1.5, FRIGHT 3.4 | `tests/property/DreadBudgetPropertyTest.ts`; `scripts/tests/dread-budget-verify.test.mjs` |
| FRIGHT-R8.3 | FRIGHT 1.5 | `tests/property/DreadBudgetPropertyTest.ts` |
| FRIGHT-R8.4 | FRIGHT 1.5 | `tests/property/DreadBudgetPropertyTest.ts` |
| FRIGHT-R8.5 | FRIGHT 1.6, FRIGHT 3.4 | `tests/property/MaxIntensityPropertyTest.ts`; `scripts/tests/dread-budget-verify.test.mjs` |
| FRIGHT-R8.6 | FRIGHT 1.5, FRIGHT 2.8 | `tests/property/DreadBudgetPropertyTest.ts`; `tests/unit/PeakWiringTest.ts` |
| FRIGHT-R8.7 | FRIGHT 1.5, FRIGHT 3.5 | `tests/property/DreadBudgetPropertyTest.ts`; result file `docs/decisions.md` (owner play-through entry) and `docs/evidence/qa/fright-tuning.md` |
| FRIGHT-R9.1 | READ 6.5, FRIGHT 2.9, FRIGHT 3.5 | `tests/e2e/settings-nightmare.spec.ts` (360x800 and 1440x900), `tests/unit/FrightLabelsTest.ts`; `tests/unit/NightmareLevelTest.ts`, `tests/property/MaxIntensityPropertyTest.ts`; result file `docs/decisions.md` (owner play-through entry) and `docs/evidence/qa/fright-tuning.md` |
| FRIGHT-R9.2 | FRIGHT 1.1, FRIGHT 2.9 | `tests/property/FrightPolicyPropertyTest.ts`; `tests/unit/NightmareLevelTest.ts`, `tests/property/MaxIntensityPropertyTest.ts` |
| FRIGHT-R9.3 | FRIGHT 1.1, FRIGHT 2.9 | `tests/property/FrightPolicyPropertyTest.ts`; `tests/unit/NightmareLevelTest.ts`, `tests/property/MaxIntensityPropertyTest.ts` |
| FRIGHT-R9.4 | FRIGHT 1.1, FRIGHT 1.6 | `tests/property/FrightPolicyPropertyTest.ts`; `tests/property/MaxIntensityPropertyTest.ts` |
| FRIGHT-R9.5 | FRIGHT 1.6 | `tests/property/MaxIntensityPropertyTest.ts` |
| FRIGHT-R9.6 | READ 6.5, FRIGHT 1.6, FRIGHT 2.9 | `tests/e2e/settings-nightmare.spec.ts` (360x800 and 1440x900), `tests/unit/FrightLabelsTest.ts`; `tests/property/MaxIntensityPropertyTest.ts`; `tests/unit/NightmareLevelTest.ts`, `tests/property/MaxIntensityPropertyTest.ts` |
| FRIGHT-R10.1 | FRIGHT 2.6 | `tests/unit/SoundFirstTest.ts` (fake `AudioContext` and panner), `tests/e2e/headphones-prompt.spec.ts` |
| FRIGHT-R10.2 | FRIGHT 2.6 | `tests/unit/SoundFirstTest.ts` (fake `AudioContext` and panner), `tests/e2e/headphones-prompt.spec.ts` |
| FRIGHT-R10.3 | FRIGHT 2.6 | `tests/unit/SoundFirstTest.ts` (fake `AudioContext` and panner), `tests/e2e/headphones-prompt.spec.ts` |
| FRIGHT-R10.4 | FRIGHT 2.6 | `tests/unit/SoundFirstTest.ts` (fake `AudioContext` and panner), `tests/e2e/headphones-prompt.spec.ts` |
| FRIGHT-R10.5 | FRIGHT 2.6 | `tests/unit/SoundFirstTest.ts` (fake `AudioContext` and panner), `tests/e2e/headphones-prompt.spec.ts` |
| FRIGHT-R10.6 | FRIGHT 2.6 | `tests/unit/SoundFirstTest.ts` (fake `AudioContext` and panner), `tests/e2e/headphones-prompt.spec.ts` |
| FRIGHT-R11.1 | FRIGHT 1.7, FRIGHT 2.8 | `tests/property/VibrationPropertyTest.ts`, `tests/unit/HapticsSwitchTest.ts` (spy on `navigator.vibrate`); `tests/unit/PeakWiringTest.ts` |
| FRIGHT-R11.2 | FRIGHT 1.7 | `tests/property/VibrationPropertyTest.ts`, `tests/unit/HapticsSwitchTest.ts` (spy on `navigator.vibrate`) |
| FRIGHT-R11.3 | FRIGHT 1.7 | `tests/property/VibrationPropertyTest.ts`, `tests/unit/HapticsSwitchTest.ts` (spy on `navigator.vibrate`) |
| FRIGHT-R11.4 | FRIGHT 1.7 | `tests/property/VibrationPropertyTest.ts`, `tests/unit/HapticsSwitchTest.ts` (spy on `navigator.vibrate`) |
| FRIGHT-R12.1 | FRIGHT 2.7 | `tests/unit/LampDeathTest.ts`, `tests/e2e/lamp-and-words.spec.ts` (360x800) |
| FRIGHT-R12.2 | FRIGHT 2.7 | `tests/unit/LampDeathTest.ts`, `tests/e2e/lamp-and-words.spec.ts` (360x800) |
| FRIGHT-R12.3 | FRIGHT 1.8 | `tests/property/WordDropPropertyTest.ts` |
| FRIGHT-R12.4 | FRIGHT 2.7 | `tests/unit/LampDeathTest.ts`, `tests/e2e/lamp-and-words.spec.ts` (360x800) |
| FRIGHT-R12.5 | FRIGHT 2.7 | `tests/unit/LampDeathTest.ts`, `tests/e2e/lamp-and-words.spec.ts` (360x800) |
| LIB-R1.1 | LIB 1.3, LIB 2.1, LIB 2.7 | `tests/property/ShelfPropertyTest.ts`, `tests/property/ContinuePropertyTest.ts`; `tests/e2e/shelf.spec.ts` (JavaScript disabled and enabled); `tests/e2e/shelf-stretch-coming.spec.ts` (JavaScript disabled and enabled) |
| LIB-R1.2 | LIB 1.3 | `tests/property/ShelfPropertyTest.ts`, `tests/property/ContinuePropertyTest.ts` |
| LIB-R1.3 | LIB 1.3 | `tests/property/ShelfPropertyTest.ts`, `tests/property/ContinuePropertyTest.ts` |
| LIB-R1.4 | LIB 1.3 | `tests/property/ShelfPropertyTest.ts`, `tests/property/ContinuePropertyTest.ts` |
| LIB-R1.5 | LIB 2.1 | `tests/e2e/shelf.spec.ts` (JavaScript disabled and enabled) |
| LIB-R1.6 | LIB 2.1 | `tests/e2e/shelf.spec.ts` (JavaScript disabled and enabled) |
| LIB-R1.7 | LIB 2.7 | `tests/e2e/shelf-stretch-coming.spec.ts` (JavaScript disabled and enabled) |
| LIB-R2.1 | LIB 2.2 | `tests/e2e/continue-tonight.spec.ts` |
| LIB-R2.2 | LIB 1.3, LIB 2.2 | `tests/property/ShelfPropertyTest.ts`, `tests/property/ContinuePropertyTest.ts`; `tests/e2e/continue-tonight.spec.ts` |
| LIB-R2.3 | LIB 1.3 | `tests/property/ShelfPropertyTest.ts`, `tests/property/ContinuePropertyTest.ts` |
| LIB-R2.4 | LIB 1.1 | `tests/unit/StorageTest.ts`, `tests/property/StoredRecordsPropertyTest.ts` |
| LIB-R2.5 | LIB 1.1 | `tests/unit/StorageTest.ts`, `tests/property/StoredRecordsPropertyTest.ts` |
| LIB-R3.1 | LIB 1.5 | `tests/unit/WorkbenchTest.ts` |
| LIB-R3.2 | LIB 1.5 | `tests/unit/WorkbenchTest.ts` |
| LIB-R3.3 | LIB 1.5 | `tests/unit/WorkbenchTest.ts` |
| LIB-R3.4 | LIB 1.4 | `tests/property/AnkiCsvPropertyTest.ts` |
| LIB-R3.5 | LIB 1.5 | `tests/unit/WorkbenchTest.ts` |
| LIB-R4.1 | LIB 1.1 | `tests/unit/StorageTest.ts`, `tests/property/StoredRecordsPropertyTest.ts` |
| LIB-R4.2 | LIB 1.2 | `tests/property/MigrationPropertyTest.ts` |
| LIB-R4.3 | LIB 1.1 | `tests/unit/StorageTest.ts`, `tests/property/StoredRecordsPropertyTest.ts` |
| LIB-R4.4 | LIB 2.3 | `tests/unit/ClearDataTest.ts` |
| LIB-R5.1 | LIB 3.1 | `scripts/tests/manifest.test.mjs` |
| LIB-R5.2 | LIB 3.2 | `tests/unit/ServiceWorkerTest.ts`, `tests/e2e/offline-shell.spec.ts` |
| LIB-R5.3 | LIB 3.2 | `tests/unit/ServiceWorkerTest.ts`, `tests/e2e/offline-shell.spec.ts` |
| LIB-R5.4 | LIB 3.2 | `tests/unit/ServiceWorkerTest.ts`, `tests/e2e/offline-shell.spec.ts` |
| LIB-R5.5 | LIB 3.2 | `tests/unit/ServiceWorkerTest.ts`, `tests/e2e/offline-shell.spec.ts` |
| LIB-R5.6 | LIB 3.2 | `tests/unit/ServiceWorkerTest.ts`, `tests/e2e/offline-shell.spec.ts` |
| LIB-R6.1 | LIB 4.2, LIB 4.5 | `tests/property/PackDownloadPropertyTest.ts`, `tests/unit/PackStateTest.ts`; `tests/property/LazyLoadPropertyTest.ts`, `tests/unit/SaveDataTest.ts` |
| LIB-R6.2 | LIB 4.2 | `tests/property/PackDownloadPropertyTest.ts`, `tests/unit/PackStateTest.ts` |
| LIB-R6.3 | LIB 4.2 | `tests/property/PackDownloadPropertyTest.ts`, `tests/unit/PackStateTest.ts` |
| LIB-R6.4 | LIB 4.1 | `scripts/tests/bundle-budget.test.mjs` |
| LIB-R6.5 | LIB 4.2 | `tests/property/PackDownloadPropertyTest.ts`, `tests/unit/PackStateTest.ts` |
| LIB-R6.6 | LIB 4.3 | `tests/unit/PackQuotaTest.ts` |
| LIB-R6.7 | LIB 4.3 | `tests/unit/PackQuotaTest.ts` |
| LIB-R7.1 | LIB 4.4 | `tests/e2e/offline-reading.spec.ts` |
| LIB-R7.2 | LIB 4.4 | `tests/e2e/offline-reading.spec.ts` |
| LIB-R7.3 | LIB 4.4 | `tests/e2e/offline-reading.spec.ts` |
| LIB-R8.1 | LIB 4.1 | `scripts/tests/bundle-budget.test.mjs` |
| LIB-R8.2 | LIB 4.5 | `tests/property/LazyLoadPropertyTest.ts`, `tests/unit/SaveDataTest.ts` |
| LIB-R8.3 | LIB 4.6 | `tests/e2e/lazy-missing.spec.ts` |
| LIB-R8.4 | LIB 4.5 | `tests/property/LazyLoadPropertyTest.ts`, `tests/unit/SaveDataTest.ts` |
| LIB-R8.5 | LIB 4.6 | `tests/e2e/lazy-missing.spec.ts` |
| LIB-R8.6 | LIB 4.5 | `tests/property/LazyLoadPropertyTest.ts`, `tests/unit/SaveDataTest.ts` |
| LIB-R9.1 | LIB 5.1 | `tests/unit/PortedIdsTest.ts` |
| LIB-R9.2 | LIB 5.2 | `tests/e2e/shelf-visual.spec.ts`, result file `docs/evidence/ui/library/review-library.md` (qa review and owner signature) |
| LIB-R9.3 | LIB 5.2 | `tests/e2e/shelf-visual.spec.ts`, result file `docs/evidence/ui/library/review-library.md` (qa review and owner signature) |
| LIB-R9.4 | LIB 5.3 | `tests/e2e/visual-parity-library.spec.ts`, result file `docs/evidence/ui/library/parity-library.md` |
| PACK-R1.1 | PACK 1.1 | `tests/property/PacketPropertyTest.ts` |
| PACK-R1.2 | PACK 1.1 | `tests/property/PacketPropertyTest.ts` |
| PACK-R1.3 | PACK 1.1 | `tests/property/PacketPropertyTest.ts` |
| PACK-R1.4 | PACK 1.2 | `tests/property/PacketMarkdownPropertyTest.ts` |
| PACK-R1.5 | PACK 1.1 | `tests/property/PacketPropertyTest.ts` |
| PACK-R2.1 | PACK 1.3 | `tests/e2e/print.spec.ts` |
| PACK-R2.2 | PACK 1.3 | `tests/e2e/print.spec.ts` |
| PACK-R2.3 | PACK 1.3 | `tests/e2e/print.spec.ts` |
| PACK-R3.1 | PACK 2.1 | `tests/e2e/exam-mode.spec.ts`, `tests/unit/ExamModeTest.ts` |
| PACK-R3.2 | PACK 2.1 | `tests/e2e/exam-mode.spec.ts`, `tests/unit/ExamModeTest.ts` |
| PACK-R3.3 | PACK 2.1 | `tests/e2e/exam-mode.spec.ts`, `tests/unit/ExamModeTest.ts` |
| PACK-R3.4 | PACK 2.1 | `tests/e2e/exam-mode.spec.ts`, `tests/unit/ExamModeTest.ts` |
| PACK-R4.1 | PACK 3.2 | `tests/e2e/share-card.spec.ts` |
| PACK-R4.2 | PACK 3.1 | `tests/property/ShareLayoutPropertyTest.ts` |
| PACK-R4.3 | PACK 3.1 | `tests/property/ShareLayoutPropertyTest.ts` |
| PACK-R4.4 | PACK 3.2 | `tests/e2e/share-card.spec.ts` |
| PACK-R4.5 | PACK 3.2 | `tests/e2e/share-card.spec.ts` |
| PACK-R5.1 | PACK 4.1 | `tests/unit/ReportFormTest.ts` |
| PACK-R5.2 | PACK 4.1 | `tests/unit/ReportFormTest.ts` |
| PACK-R5.3 | PACK 4.2, PACK 4.3 | `tests/property/OutboxPropertyTest.ts`; `tests/e2e/report-offline.spec.ts` |
| PACK-R5.4 | PACK 4.2 | `tests/property/OutboxPropertyTest.ts` |
| PACK-R5.5 | PACK 4.2 | `tests/property/OutboxPropertyTest.ts` |
| PACK-R5.6 | PACK 4.1, PACK 4.2 | `tests/unit/ReportFormTest.ts`; `tests/property/OutboxPropertyTest.ts` |
| PACK-R5.7 | PACK 4.3 | `tests/e2e/report-offline.spec.ts` |
| PACK-R6.1 | PACK 5.1 | `tests/unit/PortedInnerPagesTest.ts`, `tests/e2e/overflow-menu-clear.spec.ts` |
| PACK-R6.2 | PACK 5.2 | `tests/e2e/inner-pages-states.spec.ts` |
| PACK-R6.3 | PACK 5.3 | `tests/e2e/inner-pages-visual.spec.ts`, result file `docs/evidence/ui/inner/review-inner-pages.md` (qa review and owner signature) |
| PACK-R6.4 | PACK 5.1, PACK 5.3 | `tests/unit/PortedInnerPagesTest.ts`, `tests/e2e/overflow-menu-clear.spec.ts`; `tests/e2e/inner-pages-visual.spec.ts`, result file `docs/evidence/ui/inner/review-inner-pages.md` (qa review and owner signature) |
| PACK-R6.5 | PACK 5.4 | `tests/e2e/visual-parity-inner.spec.ts`, result file `docs/evidence/ui/inner/parity-inner-pages.md` |
| PACK-R6.6 | PACK 5.5 | `tests/e2e/dialogs-a11y.spec.ts` |
| JUDGE-R1.1 | JUDGE 1.2 | `tests/unit/TourStepsTest.ts` |
| JUDGE-R1.2 | JUDGE 2.1 | `tests/e2e/judges-tour.spec.ts` (360x800 and 1440x900) |
| JUDGE-R1.3 | JUDGE 1.1 | `scripts/tests/judge-facts.test.mjs` |
| JUDGE-R1.4 | JUDGE 1.1 | `scripts/tests/judge-facts.test.mjs` |
| JUDGE-R1.5 | JUDGE 2.1 | `tests/e2e/judges-tour.spec.ts` (360x800 and 1440x900) |
| JUDGE-R1.6 | JUDGE 2.1 | `tests/e2e/judges-tour.spec.ts` (360x800 and 1440x900) |
| JUDGE-R1.7 | JUDGE 1.3 | `tests/unit/TourStepsTest.ts` (end-step copy) and `scripts/tests/no-ten-tales.test.mjs` |
| JUDGE-R2.1 | JUDGE 2.2 | `tests/unit/SourcesPageTest.ts` |
| JUDGE-R2.2 | JUDGE 2.2 | `tests/unit/SourcesPageTest.ts` |
| JUDGE-R2.3 | JUDGE 2.2 | `tests/unit/SourcesPageTest.ts` |
| JUDGE-R2.4 | JUDGE 2.2 | `tests/unit/SourcesPageTest.ts` |
| JUDGE-R2.5 | JUDGE 2.2 | `tests/unit/SourcesPageTest.ts` |
| JUDGE-R2.6 | JUDGE 2.3 | `tests/e2e/sources-offline.spec.ts` |
| JUDGE-R3.1 | JUDGE 2.4 | `tests/property/WaitlistSchemaPropertyTest.ts`, `tests/unit/PricingPageTest.ts` |
| JUDGE-R3.2 | JUDGE 2.4 | `tests/property/WaitlistSchemaPropertyTest.ts`, `tests/unit/PricingPageTest.ts` |
| JUDGE-R3.3 | JUDGE 2.4 | `tests/property/WaitlistSchemaPropertyTest.ts`, `tests/unit/PricingPageTest.ts` |
| JUDGE-R3.4 | JUDGE 2.5 | `tests/e2e/pricing.spec.ts` |
| JUDGE-R3.5 | JUDGE 2.5 | `tests/e2e/pricing.spec.ts` |
| JUDGE-R3.6 | JUDGE 2.5 | `tests/e2e/pricing.spec.ts` |
| JUDGE-R4.1 | JUDGE 3.1 | `tests/unit/PortedJudgeDrawerTest.ts`, `tests/e2e/public-pages-layout.spec.ts` |
| JUDGE-R4.2 | JUDGE 3.1, JUDGE 3.2 | `tests/unit/PortedJudgeDrawerTest.ts`, `tests/e2e/public-pages-layout.spec.ts`; `tests/e2e/pricing-form-states.spec.ts` |
| JUDGE-R4.3 | JUDGE 3.3 | `tests/e2e/public-pages-visual.spec.ts`, result file `docs/evidence/ui/judges/review-public-pages.md` (qa review and owner signature) |
| JUDGE-R4.4 | JUDGE 3.3 | `tests/e2e/public-pages-visual.spec.ts`, result file `docs/evidence/ui/judges/review-public-pages.md` (qa review and owner signature) |
| JUDGE-R4.5 | JUDGE 3.4 | `tests/e2e/visual-parity-judges.spec.ts`, result file `docs/evidence/ui/judges/parity-judges.md` |
| JUDGE-R4.6 | JUDGE 3.4 | `tests/e2e/visual-parity-judges.spec.ts`, result file `docs/evidence/ui/judges/parity-judges.md` |
| MKT-R1.1 | MKT 1.1 | `scripts/tests/copy-lint.test.mjs`, `tests/unit/MarketingConfigSchemaTest.ts` |
| MKT-R1.2 | MKT 1.1 | `scripts/tests/copy-lint.test.mjs`, `tests/unit/MarketingConfigSchemaTest.ts` |
| MKT-R1.3 | MKT 1.1 | `scripts/tests/copy-lint.test.mjs`, `tests/unit/MarketingConfigSchemaTest.ts` |
| MKT-R1.4 | MKT 1.1 | `scripts/tests/copy-lint.test.mjs`, `tests/unit/MarketingConfigSchemaTest.ts` |
| MKT-R1.5 | MKT 1.3 | `tests/unit/MarketingLabelsTest.ts`, `tests/e2e/marketing-labels.spec.ts` |
| MKT-R1.6 | MKT 1.3 | `tests/unit/MarketingLabelsTest.ts`, `tests/e2e/marketing-labels.spec.ts` |
| MKT-R2.1 | MKT 4.1, MKT 4.2 | `tests/property/LampPositionPropertyTest.ts`; `tests/e2e/hero-lamp.spec.ts` (360x640 touch swipe outside and drag inside the stage) |
| MKT-R2.2 | MKT 4.1, MKT 4.2 | `tests/property/LampPositionPropertyTest.ts`; `tests/e2e/hero-lamp.spec.ts` (360x640 touch swipe outside and drag inside the stage) |
| MKT-R2.3 | MKT 4.3 | `tests/e2e/hero-fit.spec.ts` (360x640 and 390x844) |
| MKT-R2.4 | MKT 4.4 | `tests/e2e/hero-silent-by-default.spec.ts`, `tests/unit/HeroSoundCapTest.ts` |
| MKT-R2.5 | MKT 4.5 | `tests/e2e/hero-calm.spec.ts`, `tests/unit/FlashRateTest.ts` |
| MKT-R2.6 | MKT 4.3 | `tests/e2e/hero-fit.spec.ts` (360x640 and 390x844) |
| MKT-R2.7 | MKT 6.1 | `tests/e2e/home-sections.spec.ts`, `tests/unit/TiersModuleTest.ts` |
| MKT-R3.1 | MKT 5.1 | `tests/property/TrailerTimelinePropertyTest.ts` |
| MKT-R3.2 | MKT 5.1, MKT 5.2 | `tests/property/TrailerTimelinePropertyTest.ts`; `scripts/tests/trailer-assets.test.mjs`, `tests/unit/TrailerCaptionsTest.ts` |
| MKT-R3.3 | MKT 5.2, MKT 5.3 | `scripts/tests/trailer-assets.test.mjs`, `tests/unit/TrailerCaptionsTest.ts`; `tests/unit/TrailerSoundCuesTest.ts`, `scripts/tests/trailer-audio-sources.test.mjs` |
| MKT-R3.4 | MKT 5.1, MKT 5.2 | `tests/property/TrailerTimelinePropertyTest.ts`; `scripts/tests/trailer-assets.test.mjs`, `tests/unit/TrailerCaptionsTest.ts` |
| MKT-R3.5 | MKT 5.4 | `tests/e2e/trailer-player.spec.ts` |
| MKT-R3.6 | MKT 5.1, MKT 5.4 | `tests/property/TrailerTimelinePropertyTest.ts`; `tests/e2e/trailer-player.spec.ts` |
| MKT-R3.7 | MKT 5.5 | `scripts/tests/render-trailer.test.mjs` (result file `docs/evidence/ui/trailer-render.md`) |
| MKT-R3.8 | MKT 5.1 | `tests/property/TrailerTimelinePropertyTest.ts` |
| MKT-R4.1 | MKT 6.1 | `tests/e2e/home-sections.spec.ts`, `tests/unit/TiersModuleTest.ts` |
| MKT-R4.2 | MKT 6.2 | `tests/unit/TaleCardsCatalogueTest.ts` |
| MKT-R4.3 | MKT 6.1 | `tests/e2e/home-sections.spec.ts`, `tests/unit/TiersModuleTest.ts` |
| MKT-R4.4 | MKT 6.2 | `tests/unit/TaleCardsCatalogueTest.ts` |
| MKT-R5.1 | MKT 6.3 | `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts` |
| MKT-R5.2 | MKT 6.3 | `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts` |
| MKT-R5.3 | MKT 6.3 | `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts` |
| MKT-R5.4 | MKT 6.3 | `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts` |
| MKT-R5.5 | MKT 6.3 | `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts` |
| MKT-R6.1 | MKT 6.4 | `tests/unit/HowItsMadePageTest.ts` |
| MKT-R6.2 | MKT 6.4 | `tests/unit/HowItsMadePageTest.ts` |
| MKT-R6.3 | MKT 6.4 | `tests/unit/HowItsMadePageTest.ts` |
| MKT-R6.4 | MKT 6.4 | `tests/unit/HowItsMadePageTest.ts` |
| MKT-R6.5 | MKT 6.4 | `tests/unit/HowItsMadePageTest.ts` |
| MKT-R6.6 | MKT 6.4 | `tests/unit/HowItsMadePageTest.ts` |
| MKT-R6.7 | MKT 6.4 | `tests/unit/HowItsMadePageTest.ts` |
| MKT-R7.1 | MKT 6.5 | `tests/e2e/marketing-pricing.spec.ts` |
| MKT-R7.2 | MKT 3.2 | `tests/unit/WaitlistFormCompactTest.ts`, `tests/e2e/marketing-waitlist.spec.ts` |
| MKT-R7.3 | MKT 3.2, MKT 6.5 | `tests/unit/WaitlistFormCompactTest.ts`, `tests/e2e/marketing-waitlist.spec.ts`; `tests/e2e/marketing-pricing.spec.ts` |
| MKT-R7.4 | MKT 6.5 | `tests/e2e/marketing-pricing.spec.ts` |
| MKT-R8.1 | MKT 6.6 | `tests/unit/FaqPageTest.ts` |
| MKT-R8.2 | MKT 6.6 | `tests/unit/FaqPageTest.ts` |
| MKT-R8.3 | MKT 6.6 | `tests/unit/FaqPageTest.ts` |
| MKT-R8.4 | MKT 6.6 | `tests/unit/FaqPageTest.ts` |
| MKT-R9.1 | MKT 6.7 | `tests/unit/PressPageTest.ts` |
| MKT-R9.2 | MKT 6.8 | `tests/unit/ContestOnlyOnPressTest.ts`, `scripts/tests/press-material.test.mjs` |
| MKT-R9.3 | MKT 6.8 | `tests/unit/ContestOnlyOnPressTest.ts`, `scripts/tests/press-material.test.mjs` |
| MKT-R9.4 | MKT 6.7 | `tests/unit/PressPageTest.ts` |
| MKT-R9.5 | MKT 6.7 | `tests/unit/PressPageTest.ts` |
| MKT-R10.1 | MKT 3.3, MKT 6.7 | `tests/e2e/judges-unlinked.spec.ts`; `tests/unit/PressPageTest.ts` |
| MKT-R10.2 | MKT 3.1, MKT 3.3 | `tests/unit/MarketingLayoutTest.ts`, `tests/unit/MarketingTokensOnlyTest.ts`; `tests/e2e/judges-unlinked.spec.ts` |
| MKT-R10.3 | MKT 3.1, MKT 3.3 | `tests/unit/MarketingLayoutTest.ts`, `tests/unit/MarketingTokensOnlyTest.ts`; `tests/e2e/judges-unlinked.spec.ts` |
| MKT-R11.1 | MKT 6.9 | `tests/e2e/error-pages.spec.ts`, `tests/e2e/offline-page.spec.ts` |
| MKT-R11.2 | MKT 6.9 | `tests/e2e/error-pages.spec.ts`, `tests/e2e/offline-page.spec.ts` |
| MKT-R11.3 | MKT 6.9 | `tests/e2e/error-pages.spec.ts`, `tests/e2e/offline-page.spec.ts` |
| MKT-R11.4 | MKT 8.2 | `tests/e2e/marketing-visual.spec.ts`, result file `docs/evidence/qa/marketing-review.md` (qa review and owner signature) |
| MKT-R12.1 | MKT 7.1 | `tests/unit/SeoHeadTest.ts`, `scripts/tests/make-og.test.mjs` |
| MKT-R12.2 | MKT 7.1 | `tests/unit/SeoHeadTest.ts`, `scripts/tests/make-og.test.mjs` |
| MKT-R12.3 | MKT 7.2 | `tests/unit/SitemapRobotsJsonLdTest.ts` |
| MKT-R12.4 | MKT 7.2 | `tests/unit/SitemapRobotsJsonLdTest.ts` |
| MKT-R12.5 | MKT 7.3 | `tests/e2e/marketing-no-third-party.spec.ts` |
| MKT-R13.1 | MKT 7.4 | `scripts/tests/marketing-budget.test.mjs` |
| MKT-R13.2 | MKT 7.4, MKT 8.4 | `scripts/tests/marketing-budget.test.mjs`; `scripts/tests/marketing-verify-record.test.mjs` |
| MKT-R13.3 | MKT 7.5 | `tests/e2e/marketing-perf.spec.ts` (result file `docs/evidence/ui/marketing-perf.md`) |
| MKT-R13.4 | MKT 7.6 | `tests/e2e/marketing-a11y.spec.ts` |
| MKT-R13.5 | MKT 7.7 | `tests/e2e/marketing-reduced.spec.ts`, `scripts/tests/dvh-fallback.test.mjs` |
| MKT-R13.6 | MKT 7.6 | `tests/e2e/marketing-a11y.spec.ts` |
| MKT-R14.1 | MKT 7.8 | `tests/e2e/marketing-prerender-nojs.spec.ts`, `scripts/tests/prerender-output.test.mjs` |
| MKT-R14.2 | MKT 7.9 | `scripts/tests/wrangler-marketing.test.mjs` |
| MKT-R14.3 | MKT 7.8 | `tests/e2e/marketing-prerender-nojs.spec.ts`, `scripts/tests/prerender-output.test.mjs` |
| MKT-R14.4 | MKT 1.2, MKT 7.9 | `tests/unit/MarketingRoutesPinTest.ts`; `scripts/tests/wrangler-marketing.test.mjs` |
| MKT-R15.1 | MKT 3.1, MKT 8.3 | `tests/unit/MarketingLayoutTest.ts`, `tests/unit/MarketingTokensOnlyTest.ts`; `tests/e2e/visual-parity-marketing.spec.ts`, result file `docs/evidence/ui/marketing/parity-marketing.md` |
| MKT-R15.2 | MKT 3.1, MKT 8.1 | `tests/unit/MarketingLayoutTest.ts`, `tests/unit/MarketingTokensOnlyTest.ts`; `tests/e2e/marketing-layout.spec.ts` |
| MKT-R15.3 | MKT 8.1 | `tests/e2e/marketing-layout.spec.ts` |
| MKT-R15.4 | MKT 8.2, MKT 8.4 | `tests/e2e/marketing-visual.spec.ts`, result file `docs/evidence/qa/marketing-review.md` (qa review and owner signature); `scripts/tests/marketing-verify-record.test.mjs` |
| MKT-R15.5 | MKT 7.3, MKT 8.2 | `tests/e2e/marketing-no-third-party.spec.ts`; `tests/e2e/marketing-visual.spec.ts`, result file `docs/evidence/qa/marketing-review.md` (qa review and owner signature) |
| MKT-R15.6 | MKT 8.3 | `tests/e2e/visual-parity-marketing.spec.ts`, result file `docs/evidence/ui/marketing/parity-marketing.md` |
| MKT-R16.1 | MKT 2.1 | `scripts/tests/marketing-direction.test.mjs` (the file exists, says "ran" with at least one frame file or "not run" with a reason, and contains the caveat) |
| MKT-R16.2 | MKT 2.1 | `scripts/tests/marketing-direction.test.mjs` (the file exists, says "ran" with at least one frame file or "not run" with a reason, and contains the caveat) |
| MKT-R16.3 | MKT 2.2 | `scripts/tests/marketing-skill.test.mjs` |
| MKT-R16.4 | MKT 2.1 | `scripts/tests/marketing-direction.test.mjs` (the file exists, says "ran" with at least one frame file or "not run" with a reason, and contains the caveat) |
| MKT-R16.5 | MKT 2.2, MKT 5.2 | `scripts/tests/marketing-skill.test.mjs`; `scripts/tests/trailer-assets.test.mjs`, `tests/unit/TrailerCaptionsTest.ts` |
| MKT-R17.1 | MKT 4.4, MKT 5.4 | `tests/e2e/hero-silent-by-default.spec.ts`, `tests/unit/HeroSoundCapTest.ts`; `tests/e2e/trailer-player.spec.ts` |
| MKT-R17.2 | MKT 4.5, MKT 5.4 | `tests/e2e/hero-calm.spec.ts`, `tests/unit/FlashRateTest.ts`; `tests/e2e/trailer-player.spec.ts` |
| MKT-R17.3 | MKT 4.4, MKT 6.3 | `tests/e2e/hero-silent-by-default.spec.ts`, `tests/unit/HeroSoundCapTest.ts`; `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts` |
| MKT-R17.4 | MKT 6.3 | `tests/unit/TalePreviewPageTest.ts`, `tests/e2e/tale-preview.spec.ts` |
| DEPLOY-R1.1 | DEPLOY 5.1 | `tests/e2e/zero-errors.spec.ts` |
| DEPLOY-R1.2 | DEPLOY 5.1 | `tests/e2e/zero-errors.spec.ts` |
| DEPLOY-R1.3 | DEPLOY 5.2, DEPLOY 5.3 | `scripts/tests/deploy-guard.test.mjs`; result file `docs/deploy-log.md` (dated entry with URL, target, limits and smoke output) |
| DEPLOY-R2.1 | DEPLOY 1.3 | `scripts/tests/verify-script.test.mjs` |
| DEPLOY-R2.2 | DEPLOY 1.1 | `scripts/tests/check-pins.test.mjs` |
| DEPLOY-R2.3 | DEPLOY 1.2 | `tests/e2e/scaffold-blank.spec.ts`, `scripts/tests/no-secrets.test.mjs` |
| DEPLOY-R2.4 | DEPLOY 1.2 | `tests/e2e/scaffold-blank.spec.ts`, `scripts/tests/no-secrets.test.mjs` |
| DEPLOY-R3.1 | DEPLOY 3.1 | `tests/unit/TargetConfinementTest.ts` |
| DEPLOY-R3.2 | DEPLOY 3.1 | `tests/unit/TargetConfinementTest.ts` |
| DEPLOY-R3.3 | DEPLOY 4.1 | `scripts/tests/hosting-facts.test.mjs` |
| DEPLOY-R3.4 | DEPLOY 4.2 | `scripts/tests/check-headers.test.mjs` |
| DEPLOY-R3.5 | DEPLOY 4.2 | `scripts/tests/check-headers.test.mjs` |
| DEPLOY-R3.6 | DEPLOY 4.2 | `scripts/tests/check-headers.test.mjs` |
| DEPLOY-R4.1 | DEPLOY 4.3 | `scripts/tests/wrangler-config.test.mjs` |
| DEPLOY-R4.2 | DEPLOY 4.3 | `scripts/tests/wrangler-config.test.mjs` |
| DEPLOY-R4.3 | DEPLOY 4.3 | `scripts/tests/wrangler-config.test.mjs` |
| DEPLOY-R4.4 | DEPLOY 4.3 | `scripts/tests/wrangler-config.test.mjs` |
| DEPLOY-R4.5 | DEPLOY 4.3 | `scripts/tests/wrangler-config.test.mjs` |
| DEPLOY-R5.1 | DEPLOY 2.1 | `scripts/tests/routes.test.mjs` |
| DEPLOY-R5.2 | DEPLOY 2.1 | `scripts/tests/routes.test.mjs` |
| DEPLOY-R5.3 | DEPLOY 2.1 | `scripts/tests/routes.test.mjs` |
| DEPLOY-R5.4 | DEPLOY 2.1 | `scripts/tests/routes.test.mjs` |
| DEPLOY-R6.1 | DEPLOY 1.1 | `scripts/tests/check-pins.test.mjs` |
| DEPLOY-R6.2 | DEPLOY 1.2 | `tests/e2e/scaffold-blank.spec.ts`, `scripts/tests/no-secrets.test.mjs` |
| DEPLOY-R6.3 | DEPLOY 1.2 | `tests/e2e/scaffold-blank.spec.ts`, `scripts/tests/no-secrets.test.mjs` |
| DEPLOY-R6.4 | DEPLOY 1.1 | `scripts/tests/check-pins.test.mjs` |
| DEPLOY-R7.1 | DEPLOY 3.2 | `tests/property/ServerInputPropertyTest.ts` |
| DEPLOY-R7.2 | DEPLOY 3.2 | `tests/property/ServerInputPropertyTest.ts` |
| DEPLOY-R7.3 | DEPLOY 3.3 | `tests/property/RateLimitPropertyTest.ts` |
| DEPLOY-R7.4 | DEPLOY 3.2 | `tests/property/ServerInputPropertyTest.ts` |
| DEPLOY-R7.5 | DEPLOY 3.4 | `tests/unit/NoPersonalDataTest.ts` |
| DEPLOY-R7.6 | DEPLOY 3.4 | `tests/unit/NoPersonalDataTest.ts` |
| DEPLOY-R7.7 | DEPLOY 3.2 | `tests/property/ServerInputPropertyTest.ts` |
| DEPLOY-R8.1 | DEPLOY 5.2, DEPLOY 5.3 | `scripts/tests/deploy-guard.test.mjs`; result file `docs/deploy-log.md` (dated entry with URL, target, limits and smoke output) |
| DEPLOY-R8.2 | DEPLOY 5.3 | result file `docs/deploy-log.md` (dated entry with URL, target, limits and smoke output) |
| DEPLOY-R8.3 | DEPLOY 5.3 | result file `docs/deploy-log.md` (dated entry with URL, target, limits and smoke output) |
| DEPLOY-R8.4 | DEPLOY 5.2 | `scripts/tests/deploy-guard.test.mjs` |
| DEPLOY-R8.5 | DEPLOY 5.4 | result file `docs/deploy-log.md` (dated weekly checks) |
| DEPLOY-R9.1 | DEPLOY 1.4 | `scripts/tests/task-order.test.mjs` |
| DEPLOY-R9.2 | DEPLOY 1.4 | `scripts/tests/task-order.test.mjs` |
| DEPLOY-R9.3 | DEPLOY 1.4 | `scripts/tests/task-order.test.mjs` |
| DEPLOY-R9.4 | DEPLOY 1.5 | `scripts/tests/check-pins.test.mjs` |
| DEPLOY-R10.1 | DEPLOY 4.4 | `scripts/tests/check-headers.test.mjs`, `scripts/tests/host-limits.test.mjs` |
| DEPLOY-R10.2 | DEPLOY 4.4 | `scripts/tests/check-headers.test.mjs`, `scripts/tests/host-limits.test.mjs` |
| DEPLOY-R10.3 | DEPLOY 4.4 | `scripts/tests/check-headers.test.mjs`, `scripts/tests/host-limits.test.mjs` |
| DEPLOY-R10.4 | DEPLOY 4.4 | `scripts/tests/check-headers.test.mjs`, `scripts/tests/host-limits.test.mjs` |
| DEPLOY-R10.5 | DEPLOY 5.5 | `tests/e2e/heavy-tale-zero-errors.spec.ts` |
| IFACE-R1.1 | IFACE 1.1 | `scripts/tests/interfaces-doc.test.mjs` |
| IFACE-R1.2 | IFACE 1.1 | `scripts/tests/interfaces-doc.test.mjs` |
| IFACE-R1.3 | IFACE 1.2 | `scripts/tests/interfaces-hygiene.test.mjs` |
| IFACE-R1.4 | IFACE 1.2 | `scripts/tests/interfaces-hygiene.test.mjs` |
| IFACE-R1.5 | IFACE 1.2 | `scripts/tests/interfaces-hygiene.test.mjs` |
| IFACE-R2.1 | IFACE 2.1 | `tests/unit/TaleBlockPinTest.ts` |
| IFACE-R2.2 | IFACE 2.2 | `tests/unit/CatalogueBlockPinTest.ts` |
| IFACE-R2.3 | IFACE 2.2 | `tests/unit/CatalogueBlockPinTest.ts` |
| IFACE-R2.4 | IFACE 2.1 | `tests/unit/TaleBlockPinTest.ts` |
| IFACE-R3.1 | IFACE 3.1 | `scripts/tests/contract-block-pin.test.mjs` |
| IFACE-R3.2 | IFACE 3.2 | `scripts/tests/screens-ids.test.mjs` |
| IFACE-R3.3 | IFACE 3.1 | `scripts/tests/contract-block-pin.test.mjs` |
| IFACE-R4.1 | IFACE 4.1 | `tests/unit/MountStageBlockPinTest.ts` |
| IFACE-R4.2 | IFACE 4.2 | `tests/unit/HotspotBlockPinTest.ts` |
| IFACE-R5.1 | IFACE 5.1 | `scripts/tests/routes-block-pin.test.mjs` |
| IFACE-R5.2 | IFACE 5.2 | `tests/unit/ServerFunctionsBlockPinTest.ts` |
| IFACE-R6.1 | IFACE 6.1 | `tests/unit/ServiceWorkerBlockPinTest.ts` |
| IFACE-R6.2 | IFACE 6.2 | `scripts/tests/pack-block-pin.test.mjs` |
| IFACE-R6.3 | IFACE 6.3 | `tests/unit/StoresBlockPinTest.ts` |
| IFACE-R7.1 | IFACE 7.1 | `tests/unit/AudioBlockPinTest.ts` |
| IFACE-R7.2 | IFACE 7.2 | `scripts/tests/narration-block-pin.test.mjs` |
| IFACE-R8.1 | IFACE 8.1 | `scripts/tests/hooks-block-pin.test.mjs` |
| IFACE-R8.2 | IFACE 8.2 | `scripts/tests/cli-block-pin.test.mjs` |
| IFACE-R8.3 | IFACE 8.3 | `scripts/tests/mcp-block-pin.test.mjs` |
| IFACE-R9.1 | IFACE 9.1 | `tests/unit/DeployTargetBlockPinTest.ts` |
| IFACE-R9.2 | IFACE 9.2 | `tests/unit/EnvAndErrorsBlockPinTest.ts` |
| IFACE-R10.1 | IFACE 10.1 | `scripts/tests/screens-doc.test.mjs` |
| IFACE-R10.2 | IFACE 10.1 | `scripts/tests/screens-doc.test.mjs` |
| IFACE-R10.3 | IFACE 3.2 | `scripts/tests/screens-ids.test.mjs` |
| IFACE-R11.1 | IFACE 11.1 | `scripts/tests/interfaces-drift.test.mjs` |
| IFACE-R11.2 | IFACE 11.1 | `scripts/tests/interfaces-drift.test.mjs` |
| IFACE-R11.3 | IFACE 1.2 | `scripts/tests/interfaces-hygiene.test.mjs` |
| IFACE-R12.1 | IFACE 12.1 | `scripts/tests/interfaces-config.test.mjs` |
| IFACE-R12.2 | IFACE 12.2 | `scripts/tests/interfaces-d3-d11.test.mjs` |
| IFACE-R12.3 | IFACE 12.2 | `scripts/tests/interfaces-d3-d11.test.mjs` |
| IFACE-R12.4 | IFACE 12.2 | `scripts/tests/interfaces-d3-d11.test.mjs` |
| IFACE-R12.5 | IFACE 12.2 | `scripts/tests/interfaces-d3-d11.test.mjs` |

## Property to criteria to task

| Property | Validates | Tasks testing it |
|---|---|---|
| TATSU-P1 | TATSU-R2.1, TATSU-R2.2 | TATSU 1.3 |
| TATSU-P2 | TATSU-R1.1, TATSU-R1.2, TATSU-R1.3, TATSU-R1.7 | TATSU 1.2, TATSU 4.6 |
| TATSU-P3 | TATSU-R2.3 | TATSU 1.4 |
| TATSU-P4 | TATSU-R1.4, TATSU-R6.6 | TATSU 1.5 |
| TATSU-P5 | TATSU-R3.3 | TATSU 1.6 |
| TATSU-P6 | TATSU-R3.2, TATSU-R5.1 | TATSU 1.1 |
| TATSU-P7 | TATSU-R4.1, TATSU-R4.2, TATSU-R4.3 | TATSU 1.7 |
| TATSU-P8 | TATSU-R4.4 | TATSU 1.8 |
| TATSU-P9 | TATSU-R6.2 | TATSU 3.3 |
| TATSU-P10 | TATSU-R2.4 | TATSU 3.6 |
| TATSU-P11 | TATSU-R2.7, TATSU-R2.8 | TATSU 3.7 |
| TATSU-P12 | TATSU-R7.1, TATSU-R7.2 | TATSU 5.1 |
| TATSU-P13 | TATSU-R7.3 | TATSU 5.2, TATSU 5.3 |
| TATSU-P14 | TATSU-R7.5, TATSU-R7.6 | TATSU 5.5, TATSU 5.6 |
| CORP-P1 | CORP-R1.1, CORP-R1.2, CORP-R1.3, CORP-R1.5, CORP-R1.6 | CORP 3.3, CORP 9.11 |
| CORP-P2 | CORP-R1.4 | CORP 3.2, CORP 3.3 |
| CORP-P3 | CORP-R2.5, CORP-R2.6 | CORP 1.1, CORP 3.2 |
| CORP-P4 | CORP-R2.1, CORP-R2.2, CORP-R2.3 | CORP 3.1 |
| CORP-P5 | CORP-R2.4 | CORP 3.1 |
| CORP-P6 | CORP-R3.2, CORP-R3.4 | CORP 1.1, CORP 1.4 |
| CORP-P7 | CORP-R3.3 | CORP 1.3 |
| CORP-P8 | CORP-R3.5 | CORP 1.5 |
| CORP-P9 | CORP-R3.6, CORP-R4.1 | CORP 1.2, CORP 4.1 |
| CORP-P10 | CORP-R3.7, CORP-R2.7 | CORP 1.6, CORP 3.2 |
| CORP-P11 | CORP-R4.2, CORP-R4.3, CORP-R5.6 | CORP 4.2 |
| CORP-P12 | CORP-R5.2, CORP-R5.3, CORP-R5.4, CORP-R5.5 | CORP 4.3 |
| CORP-P13 | CORP-R7.1, CORP-R7.2, CORP-R7.3, CORP-R7.4, CORP-R7.5, CORP-R7.7 | CORP 2.1 |
| CORP-P14 | CORP-R7.8 | CORP 1.7 |
| CORP-P15 | CORP-R8.1, CORP-R8.2, CORP-R8.3, CORP-R8.4, CORP-R8.5 | CORP 5.1 |
| CORP-P16 | CORP-R9.1, CORP-R9.2, CORP-R9.3, CORP-R9.5 | CORP 5.2, CORP 5.3, CORP 5.4 |
| CORP-P17 | CORP-R10.1, CORP-R10.2, CORP-R10.3, CORP-R10.4, CORP-R10.6 | CORP 6.1, CORP 6.2 |
| CORP-P18 | CORP-R10.5 | CORP 6.3, CORP 9.7 |
| CORP-P19 | CORP-R10.7, CORP-R10.8, CORP-R3.3 | CORP 6.1, CORP 6.4 |
| CORP-P20 | CORP-R11.3, CORP-R11.4, CORP-R11.5, CORP-R11.6 | CORP 7.1, CORP 7.2, CORP 7.5 |
| CORP-P21 | CORP-R12.1, CORP-R12.2, CORP-R12.3, CORP-R12.5, CORP-R12.6 | CORP 9.0, CORP 9.1, CORP 9.2, CORP 9.3, CORP 9.4, CORP 9.5, CORP 9.6, CORP 9.7, CORP 9.8, CORP 9.9, CORP 9.10 |
| CORP-P22 | CORP-R1.7, CORP-R12.4 | CORP 9.7, CORP 9.11 |
| CORP-P23 | CORP-R13.1, CORP-R13.2, CORP-R13.3, CORP-R13.4 | CORP 8.1, CORP 8.2 |
| READ-P1 | READ-R1.1 | READ 2.1 |
| READ-P2 | READ-R1.2, READ-R1.3, READ-R1.4 | READ 2.2 |
| READ-P3 | READ-R2.1, READ-R2.2 | READ 2.3 |
| READ-P4 | READ-R3.1, READ-R3.2, READ-R3.5 | READ 1.1, READ 3.2 |
| READ-P5 | READ-R3.1 | READ 1.1 |
| READ-P6 | READ-R3.3, READ-R3.4 | READ 3.2 |
| READ-P7 | READ-R4.1, READ-R4.2, READ-R4.3, READ-R4.5 | READ 1.2, READ 3.1 |
| READ-P8 | READ-R4.4, READ-R4.6 | READ 3.1 |
| READ-P9 | READ-R5.1, READ-R5.2 | READ 3.3 |
| READ-P10 | READ-R5.3 | READ 1.3, READ 3.3 |
| READ-P11 | READ-R6.1, READ-R6.3, READ-R6.4 | READ 3.4 |
| READ-P12 | READ-R6.2 | READ 3.4 |
| READ-P13 | READ-R7.1, READ-R7.2, READ-R7.3, READ-R7.5, READ-R7.6 | READ 1.4, READ 3.5 |
| READ-P14 | READ-R7.4 | READ 3.5 |
| READ-P15 | READ-R8.1, READ-R8.2, READ-R8.3, READ-R8.4, READ-R1.5 | READ 4.1, READ 4.2 |
| READ-P16 | READ-R9.1, READ-R9.3, READ-R9.5 | READ 3.6 |
| READ-P17 | READ-R9.6 | READ 3.7 |
| READ-P18 | READ-R9.2, READ-R9.4, READ-R10.4 | READ 3.6 |
| READ-P19 | READ-R10.1, READ-R10.2, READ-R10.3 | READ 4.3 |
| READ-P20 | READ-R10.5 | READ 4.3 |
| READ-P21 | READ-R11.1, READ-R11.2, READ-R11.7 | READ 5.1 |
| READ-P22 | READ-R11.3, READ-R11.4, READ-R11.5 | READ 5.1, READ 5.2, READ 5.3 |
| READ-P23 | READ-R11.5, READ-R11.6 | READ 5.3 |
| READ-P24 | READ-R12.1, READ-R12.3, READ-R12.5 | READ 6.1 |
| READ-P25 | READ-R12.2, READ-R12.4, READ-R12.6 | READ 6.2, READ 6.3 |
| READ-P26 | READ-R13.1, READ-R13.2, READ-R13.3 | READ 6.4, READ 6.5 |
| READ-P27 | READ-R14.1, READ-R14.2, READ-R14.3 | READ 7.1 |
| READ-P28 | READ-R15.1, READ-R15.2, READ-R15.3 | READ 7.2 |
| READ-P29 | READ-R16.1, READ-R16.2, READ-R16.3 | READ 7.3 |
| READ-P30 | READ-R17.1, READ-R17.2, READ-R17.3 | READ 7.4 |
| READ-P31 | READ-R18.1, READ-R18.2, READ-R18.3, READ-R18.4, READ-R18.5, READ-R18.6, READ-R18.7 | READ 8.1, READ 8.2, READ 8.3, READ 8.4, READ 8.5, READ 8.6 |
| READ-P32 | READ-R18.8 | READ 8.2, READ 8.4 |
| READ-P33 | READ-R19.1, READ-R19.2, READ-R19.3, READ-R19.4, READ-R19.5 | READ 7.5, READ 7.6 |
| FRIGHT-P1 | FRIGHT-R1.1 | FRIGHT 1.1 |
| FRIGHT-P2 | FRIGHT-R1.2 | FRIGHT 1.1 |
| FRIGHT-P3 | FRIGHT-R8.3, FRIGHT-R8.4, FRIGHT-R8.6, FRIGHT-R1.4 | FRIGHT 1.5, FRIGHT 2.8 |
| FRIGHT-P4 | FRIGHT-R1.3, FRIGHT-R9.2, FRIGHT-R9.3, FRIGHT-R9.4 | FRIGHT 1.1 |
| FRIGHT-P5 | FRIGHT-R2.1, FRIGHT-R2.2, FRIGHT-R2.3 | FRIGHT 1.2 |
| FRIGHT-P6 | FRIGHT-R2.4, FRIGHT-R5.1 | FRIGHT 2.1 |
| FRIGHT-P7 | FRIGHT-R3.1, FRIGHT-R3.2, FRIGHT-R3.3, FRIGHT-R3.4, FRIGHT-R3.5 | FRIGHT 1.3 |
| FRIGHT-P8 | FRIGHT-R3.6, FRIGHT-R3.7 | FRIGHT 2.2 |
| FRIGHT-P9 | FRIGHT-R4.1 | FRIGHT 1.4 |
| FRIGHT-P10 | FRIGHT-R4.2, FRIGHT-R4.3, FRIGHT-R4.4 | FRIGHT 2.3 |
| FRIGHT-P11 | FRIGHT-R5.1, FRIGHT-R5.2, FRIGHT-R5.3, FRIGHT-R5.4, FRIGHT-R5.6 | FRIGHT 2.4 |
| FRIGHT-P12 | FRIGHT-R5.5, FRIGHT-R5.7 | FRIGHT 3.1 |
| FRIGHT-P13 | FRIGHT-R6.1, FRIGHT-R6.2, FRIGHT-R6.4 | FRIGHT 3.2 |
| FRIGHT-P14 | FRIGHT-R6.3 | FRIGHT 3.3 |
| FRIGHT-P15 | FRIGHT-R6.5 | FRIGHT 2.5 |
| FRIGHT-P16 | FRIGHT-R7.1, FRIGHT-R7.2, FRIGHT-R7.3, FRIGHT-R7.4, FRIGHT-R7.5 | FRIGHT 0.1, FRIGHT 4.1 |
| FRIGHT-P17 | FRIGHT-R7.6 | FRIGHT 0.1 |
| FRIGHT-P18 | FRIGHT-R8.1, FRIGHT-R8.2, FRIGHT-R8.5, FRIGHT-R8.7 | FRIGHT 1.5, FRIGHT 1.6, FRIGHT 3.4 |
| FRIGHT-P19 | FRIGHT-R9.1, FRIGHT-R9.5, FRIGHT-R9.6 | FRIGHT 1.6, FRIGHT 2.9 |
| FRIGHT-P20 | FRIGHT-R10.1, FRIGHT-R10.2, FRIGHT-R10.3, FRIGHT-R10.4, FRIGHT-R10.5, FRIGHT-R10.6 | FRIGHT 2.6 |
| FRIGHT-P21 | FRIGHT-R11.1, FRIGHT-R11.2, FRIGHT-R11.3, FRIGHT-R11.4 | FRIGHT 1.7, FRIGHT 2.8 |
| FRIGHT-P22 | FRIGHT-R12.1, FRIGHT-R12.2, FRIGHT-R12.3, FRIGHT-R12.4, FRIGHT-R12.5 | FRIGHT 1.8, FRIGHT 2.7 |
| FRIGHT-P23 | FRIGHT-R1.4 | FRIGHT 1.1, FRIGHT 2.8 |
| LIB-P1 | LIB-R1.1, LIB-R1.4 | LIB 1.3 |
| LIB-P2 | LIB-R1.2, LIB-R1.3, LIB-R1.7 | LIB 1.3, LIB 2.7 |
| LIB-P3 | LIB-R1.5 | LIB 2.1 |
| LIB-P4 | LIB-R1.6 | LIB 2.1 |
| LIB-P5 | LIB-R2.2, LIB-R2.3 | LIB 1.3 |
| LIB-P6 | LIB-R2.1, LIB-R2.4 | LIB 1.1, LIB 2.2 |
| LIB-P7 | LIB-R2.5, LIB-R4.1, LIB-R4.3 | LIB 1.1 |
| LIB-P8 | LIB-R3.1, LIB-R3.2, LIB-R3.3 | LIB 1.5 |
| LIB-P9 | LIB-R3.4 | LIB 1.4 |
| LIB-P10 | LIB-R3.5 | LIB 1.5 |
| LIB-P11 | LIB-R4.2 | LIB 1.2 |
| LIB-P12 | LIB-R4.4 | LIB 2.3 |
| LIB-P13 | LIB-R5.1 | LIB 3.1 |
| LIB-P14 | LIB-R5.2, LIB-R5.3, LIB-R5.4, LIB-R5.6 | LIB 3.2 |
| LIB-P15 | LIB-R5.5 | LIB 3.2 |
| LIB-P16 | LIB-R6.1, LIB-R6.2, LIB-R6.3 | LIB 4.2 |
| LIB-P17 | LIB-R6.4, LIB-R6.5 | LIB 4.1, LIB 4.2 |
| LIB-P18 | LIB-R6.6, LIB-R6.7 | LIB 4.3 |
| LIB-P19 | LIB-R7.1, LIB-R7.2, LIB-R7.3 | LIB 4.4 |
| LIB-P20 | LIB-R8.1, LIB-R8.2, LIB-R8.6 | LIB 4.5 |
| LIB-P21 | LIB-R8.3, LIB-R8.5 | LIB 4.6 |
| LIB-P22 | LIB-R6.1, LIB-R8.4, LIB-R8.5 | LIB 4.5, LIB 4.6 |
| LIB-P23 | LIB-R9.2, LIB-R9.3 | LIB 5.2 |
| LIB-P24 | LIB-R9.1, LIB-R9.4 | LIB 5.1, LIB 5.3 |
| PACK-P1 | PACK-R1.1, PACK-R1.2 | PACK 1.1 |
| PACK-P2 | PACK-R1.3 | PACK 1.1 |
| PACK-P3 | PACK-R1.4 | PACK 1.2 |
| PACK-P4 | PACK-R1.5, PACK-R4.3 | PACK 1.1, PACK 3.1 |
| PACK-P5 | PACK-R2.1, PACK-R2.2, PACK-R2.3 | PACK 1.3 |
| PACK-P6 | PACK-R3.1, PACK-R3.2, PACK-R3.3, PACK-R3.4 | PACK 2.1 |
| PACK-P7 | PACK-R4.2, PACK-R4.3 | PACK 3.1 |
| PACK-P8 | PACK-R4.1, PACK-R4.4, PACK-R4.5 | PACK 3.2 |
| PACK-P9 | PACK-R5.1, PACK-R5.2 | PACK 4.1 |
| PACK-P10 | PACK-R5.3, PACK-R5.4, PACK-R5.5, PACK-R5.6 | PACK 4.2 |
| PACK-P11 | PACK-R5.6 | PACK 4.1 |
| PACK-P12 | PACK-R5.7 | PACK 4.3 |
| PACK-P13 | PACK-R6.2, PACK-R6.3, PACK-R6.4 | PACK 5.1, PACK 5.2, PACK 5.3 |
| PACK-P14 | PACK-R6.1, PACK-R6.5 | PACK 5.1, PACK 5.4 |
| PACK-P15 | PACK-R6.6 | PACK 5.5 |
| JUDGE-P1 | JUDGE-R1.1 | JUDGE 1.2, JUDGE 1.3 |
| JUDGE-P2 | JUDGE-R1.2, JUDGE-R1.5 | JUDGE 2.1 |
| JUDGE-P3 | JUDGE-R1.3, JUDGE-R1.4 | JUDGE 1.1 |
| JUDGE-P4 | JUDGE-R1.6 | JUDGE 2.1 |
| JUDGE-P5 | JUDGE-R2.1, JUDGE-R2.2, JUDGE-R2.3 | JUDGE 2.2 |
| JUDGE-P6 | JUDGE-R2.4, JUDGE-R2.5 | JUDGE 2.2 |
| JUDGE-P7 | JUDGE-R2.6 | JUDGE 2.3 |
| JUDGE-P8 | JUDGE-R3.1 | JUDGE 2.4 |
| JUDGE-P9 | JUDGE-R3.2, JUDGE-R3.3 | JUDGE 2.4 |
| JUDGE-P10 | JUDGE-R3.4, JUDGE-R3.5 | JUDGE 2.5 |
| JUDGE-P11 | JUDGE-R3.6 | JUDGE 2.5 |
| JUDGE-P12 | JUDGE-R4.2, JUDGE-R4.3, JUDGE-R4.4 | JUDGE 3.1, JUDGE 3.3 |
| JUDGE-P13 | JUDGE-R4.2, JUDGE-R3.2 | JUDGE 3.2 |
| JUDGE-P14 | JUDGE-R4.1, JUDGE-R4.5, JUDGE-R4.6 | JUDGE 3.1, JUDGE 3.4 |
| MKT-P1 | MKT-R1.1, MKT-R1.2, MKT-R1.3 | MKT 1.1 |
| MKT-P2 | MKT-R1.4, MKT-R1.5, MKT-R3.2 | MKT 1.3, MKT 4.3 |
| MKT-P3 | MKT-R1.6, MKT-R3.8 | MKT 1.3, MKT 5.1 |
| MKT-P4 | MKT-R2.1, MKT-R2.2 | MKT 4.1, MKT 4.2 |
| MKT-P5 | MKT-R2.2, MKT-R2.6 | MKT 4.2 |
| MKT-P6 | MKT-R2.4, MKT-R2.5, MKT-R17.1, MKT-R17.2 | MKT 4.4, MKT 4.5 |
| MKT-P7 | MKT-R2.3, MKT-R2.6, MKT-R13.5 | MKT 4.3, MKT 7.7 |
| MKT-P8 | MKT-R2.7, MKT-R4.1, MKT-R4.3 | MKT 6.1 |
| MKT-P9 | MKT-R3.1, MKT-R3.2, MKT-R3.4, MKT-R3.6, MKT-R3.8 | MKT 5.1 |
| MKT-P10 | MKT-R3.3, MKT-R3.5 | MKT 5.2, MKT 5.3 |
| MKT-P11 | MKT-R3.4, MKT-R16.5 | MKT 2.2, MKT 5.2 |
| MKT-P12 | MKT-R3.5, MKT-R3.6, MKT-R17.1, MKT-R17.2 | MKT 5.4 |
| MKT-P13 | MKT-R3.7, MKT-R9.1 | MKT 5.5 |
| MKT-P14 | MKT-R4.2, MKT-R4.4, MKT-R5.4 | MKT 6.2, MKT 6.3 |
| MKT-P15 | MKT-R4.3, MKT-R7.3 | MKT 6.1 |
| MKT-P16 | MKT-R5.1, MKT-R5.2, MKT-R5.3, MKT-R5.5, MKT-R17.3, MKT-R17.4 | MKT 6.3 |
| MKT-P17 | MKT-R6.1, MKT-R6.2, MKT-R6.3, MKT-R6.4, MKT-R6.5, MKT-R6.6, MKT-R6.7 | MKT 6.4 |
| MKT-P18 | MKT-R7.1, MKT-R7.2, MKT-R7.3, MKT-R7.4 | MKT 3.2, MKT 6.5 |
| MKT-P19 | MKT-R8.1, MKT-R8.2, MKT-R8.3, MKT-R8.4 | MKT 6.6 |
| MKT-P20 | MKT-R9.1, MKT-R9.2, MKT-R9.3, MKT-R9.5 | MKT 6.7, MKT 6.8 |
| MKT-P21 | MKT-R9.4, MKT-R10.1 | MKT 6.7 |
| MKT-P22 | MKT-R10.1, MKT-R10.2, MKT-R10.3 | MKT 3.1, MKT 3.3 |
| MKT-P23 | MKT-R11.1, MKT-R11.2, MKT-R11.3 | MKT 6.9, MKT 8.2 |
| MKT-P24 | MKT-R12.1, MKT-R12.2 | MKT 7.1 |
| MKT-P25 | MKT-R12.3, MKT-R12.4 | MKT 7.2 |
| MKT-P26 | MKT-R12.5, MKT-R15.5 | MKT 7.3 |
| MKT-P27 | MKT-R13.1, MKT-R13.2 | MKT 7.4, MKT 8.4 |
| MKT-P28 | MKT-R13.3 | MKT 7.5 |
| MKT-P29 | MKT-R13.4, MKT-R13.6, MKT-R15.5 | MKT 7.6 |
| MKT-P30 | MKT-R13.5, MKT-R2.5 | MKT 4.5, MKT 7.7 |
| MKT-P31 | MKT-R14.1, MKT-R14.3 | MKT 7.8 |
| MKT-P32 | MKT-R14.2, MKT-R14.4 | MKT 1.2, MKT 7.9 |
| MKT-P33 | MKT-R15.1, MKT-R15.2 | MKT 3.1, MKT 8.1, MKT 8.3 |
| MKT-P34 | MKT-R15.3 | MKT 8.1 |
| MKT-P35 | MKT-R15.4, MKT-R11.4 | MKT 8.2, MKT 8.4 |
| MKT-P36 | MKT-R15.6 | MKT 8.3 |
| MKT-P37 | MKT-R16.1, MKT-R16.2, MKT-R16.3, MKT-R16.4 | MKT 2.1, MKT 2.2 |
| MKT-P38 | MKT-R17.3, MKT-R17.4 | MKT 4.4, MKT 6.3 |
| DEPLOY-P1 | DEPLOY-R1.1, DEPLOY-R1.2, DEPLOY-R1.3 | DEPLOY 5.1 |
| DEPLOY-P2 | DEPLOY-R2.1 | DEPLOY 1.3 |
| DEPLOY-P3 | DEPLOY-R2.2, DEPLOY-R6.1, DEPLOY-R6.4 | DEPLOY 1.1 |
| DEPLOY-P4 | DEPLOY-R2.3, DEPLOY-R2.4 | DEPLOY 1.2 |
| DEPLOY-P5 | DEPLOY-R3.1, DEPLOY-R3.2 | DEPLOY 3.1 |
| DEPLOY-P6 | DEPLOY-R3.4, DEPLOY-R3.5, DEPLOY-R3.6 | DEPLOY 4.2 |
| DEPLOY-P7 | DEPLOY-R3.3 | DEPLOY 4.1 |
| DEPLOY-P8 | DEPLOY-R4.1, DEPLOY-R4.2, DEPLOY-R4.3, DEPLOY-R4.4, DEPLOY-R4.5 | DEPLOY 4.3 |
| DEPLOY-P9 | DEPLOY-R5.1, DEPLOY-R5.2, DEPLOY-R5.3, DEPLOY-R5.4 | DEPLOY 2.1 |
| DEPLOY-P10 | DEPLOY-R6.2, DEPLOY-R6.3 | DEPLOY 1.2 |
| DEPLOY-P11 | DEPLOY-R7.2, DEPLOY-R7.4 | DEPLOY 3.2 |
| DEPLOY-P12 | DEPLOY-R7.3 | DEPLOY 3.3 |
| DEPLOY-P13 | DEPLOY-R7.1, DEPLOY-R7.5, DEPLOY-R7.6, DEPLOY-R7.7 | DEPLOY 3.2, DEPLOY 3.4 |
| DEPLOY-P14 | DEPLOY-R8.1 | DEPLOY 5.2 |
| DEPLOY-P15 | DEPLOY-R8.2, DEPLOY-R8.3, DEPLOY-R8.4, DEPLOY-R8.5 | DEPLOY 5.3 |
| DEPLOY-P16 | DEPLOY-R9.1, DEPLOY-R9.2, DEPLOY-R9.3 | DEPLOY 1.4 |
| DEPLOY-P17 | DEPLOY-R9.4 | DEPLOY 1.5 |
| DEPLOY-P18 | DEPLOY-R10.1, DEPLOY-R10.2, DEPLOY-R10.4 | DEPLOY 4.4 |
| DEPLOY-P19 | DEPLOY-R10.3 | DEPLOY 4.4 |
| DEPLOY-P20 | DEPLOY-R10.5 | DEPLOY 5.5 |
| IFACE-P1 | IFACE-R1.1, IFACE-R1.2 | IFACE 1.1 |
| IFACE-P2 | IFACE-R1.3, IFACE-R11.3 | IFACE 1.2 |
| IFACE-P3 | IFACE-R1.4 | IFACE 1.2 |
| IFACE-P4 | IFACE-R1.5 | IFACE 1.2 |
| IFACE-P5 | IFACE-R2.1, IFACE-R2.4 | IFACE 2.1 |
| IFACE-P6 | IFACE-R2.2, IFACE-R2.3 | IFACE 2.2 |
| IFACE-P7 | IFACE-R3.1, IFACE-R3.3 | IFACE 3.1 |
| IFACE-P8 | IFACE-R3.2, IFACE-R10.1, IFACE-R10.2, IFACE-R10.3 | IFACE 3.2, IFACE 10.1 |
| IFACE-P9 | IFACE-R4.1, IFACE-R4.2 | IFACE 4.1, IFACE 4.2 |
| IFACE-P10 | IFACE-R5.1, IFACE-R5.2 | IFACE 5.1, IFACE 5.2 |
| IFACE-P11 | IFACE-R6.1, IFACE-R6.2, IFACE-R6.3 | IFACE 6.1, IFACE 6.2, IFACE 6.3 |
| IFACE-P12 | IFACE-R7.1, IFACE-R7.2 | IFACE 7.1, IFACE 7.2 |
| IFACE-P13 | IFACE-R8.1, IFACE-R8.2, IFACE-R8.3 | IFACE 8.1, IFACE 8.2, IFACE 8.3 |
| IFACE-P14 | IFACE-R9.1, IFACE-R9.2 | IFACE 9.1, IFACE 9.2 |
| IFACE-P15 | IFACE-R11.1, IFACE-R11.2 | IFACE 11.1 |
| IFACE-P16 | IFACE-R12.1, IFACE-R12.2, IFACE-R12.3, IFACE-R12.4, IFACE-R12.5 | IFACE 12.1, IFACE 12.2 |

## Tasks whose proof is a result file, a run or a manual step

These tasks have no automated red test; their proof is a saved document or a dated run, and they are not claimed until that file exists.

- TATSU 1.9: result file `docs/hook-patches.md` and a recorded `kiro-ready` run from a sub-directory
- TATSU 2.2: a recorded green CI run (result file `docs/ci-run.md`)
- TATSU 3.5: result file `docs/art-review.md` (manual, owner-signed)
- TATSU 4.3: result file `docs/deploy-log.md` (dated checks of the public URL)
- TATSU 4.5: result file `docs/kiro-writeup.md` reviewed against `docs/kiro-usage-log.md` by an independent agent
- CORP 4.5: result file `docs/narration/spitch-listening-test.md` (dated, with the blind-panel scores of `spikes/spitch/results.json`)
- DEPLOY 5.3: result file `docs/deploy-log.md` (dated entry with URL, target, limits and smoke output)
- DEPLOY 5.4: result file `docs/deploy-log.md` (dated weekly checks)
- READ 4.4: result file `docs/evidence/qa/defects.md`
- READ 4.5: result file `docs/evidence/device/README.md`
- CORP 5.5: result file `docs/tales/auta-dodo.md` (measured pack bytes) and `docs/decisions.md` (dated owner entry)
- READ 6.3: result file `docs/evidence/device/README.md`
- FRIGHT 3.5: result file `docs/decisions.md` (owner play-through entry) and `docs/evidence/qa/fright-tuning.md`
- TATSU 5.7: result file `docs/MORNING-REPORT.md` (dated, with the ledger summary and the hooks self-check line)
- TATSU 5.9: result file `docs/kiro-usage-tracker.md`

## Counts

109 requirements, 550 acceptance criteria, 550 covered by at least one task; 220 properties, 220 cited by at least one task; 281 tasks, 0 ticked.

| Spec | Requirements | Criteria | Covered (any spec) | Properties | Cited | Tasks |
|---|---|---|---|---|---|---|
| tatsuniya (TATSU) | 7 | 43 | 43 | 14 | 14 | 34 |
| corpus-and-tale-pipeline (CORP) | 13 | 81 | 81 | 23 | 23 | 55 |
| reader-engine (READ) | 19 | 88 | 88 | 33 | 33 | 39 |
| fright-engine (FRIGHT) | 12 | 65 | 65 | 23 | 23 | 24 |
| library-offline-pwa (LIB) | 9 | 47 | 47 | 24 | 24 | 20 |
| class-packet-and-exam-mode (PACK) | 6 | 30 | 30 | 15 | 15 | 14 |
| judges-tour-and-pricing (JUDGE) | 4 | 25 | 25 | 14 | 14 | 12 |
| marketing-site (MKT) | 17 | 87 | 87 | 38 | 38 | 40 |
| deploy (DEPLOY) | 10 | 47 | 47 | 20 | 20 | 19 |
| interfaces (IFACE) | 12 | 37 | 37 | 16 | 16 | 24 |
