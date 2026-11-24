# Implementation Plan: Judges' tour, sources and pricing

Implements `requirements.md` (JUDGE-R1 to JUDGE-R3) per `design.md` (properties JUDGE-P1 to JUDGE-P14). Conventions: red first; a task is ticked only after its test is green and the gate passes. Maps `docs/build-plan.md` Group 7. Order across specs: the owner's hook gate (FRIGHT 0.1) and the local scaffold (DEPLOY 1.1 to 1.3) come first; see `docs/build-plan.md` "Task order across specs".

## 1. Facts and tour data

- [x] 1.1 Test then implement `scripts/judge-facts.mjs` and `public/data/judge-facts.json`, with "not run" for any missing source.
  - _Requirements: JUDGE-R1.3, JUDGE-R1.4_
  - _Properties: JUDGE-P3_
  - _Test: `scripts/tests/judge-facts.test.mjs`_
- [x] 1.2 Test then implement `TOUR_STEPS` and `applyStep`.
  - _Requirements: JUDGE-R1.1_
  - _Properties: JUDGE-P1_
  - _Test: `tests/unit/TourStepsTest.ts`_
- [x] 1.3 Add the honest-count end of the tour (D22): the last step links to the shelf and says "Seven tales, with more to come"; a test that the tour copy never says "ten tales" and names the three free tales. Red first.
  - _Requirements: JUDGE-R1.7_
  - _Properties: JUDGE-P1_
  - _Test: `tests/unit/TourStepsTest.ts` (end-step copy) and `scripts/tests/no-ten-tales.test.mjs`_

## 2. Screens

- [x] 2.1 Build `/judges` and `#judge-drawer` with skip, escape, focus return, 44 px steps and the local flag.
  - _Requirements: JUDGE-R1.2, JUDGE-R1.5, JUDGE-R1.6_
  - _Properties: JUDGE-P2, JUDGE-P4_
  - _Test: `tests/e2e/judges-tour.spec.ts` (360x800 and 1440x900)_
- [x] 2.2 Build `/sources` with credits, licence, per-tale scan links, audio line and privacy facts, prerendered.
  - _Requirements: JUDGE-R2.1, JUDGE-R2.2, JUDGE-R2.3, JUDGE-R2.4, JUDGE-R2.5_
  - _Properties: JUDGE-P5, JUDGE-P6_
  - _Test: `tests/unit/SourcesPageTest.ts`_
- [x] 2.3 Verify `/sources` offline.
  - _Requirements: JUDGE-R2.6_
  - _Properties: JUDGE-P7_
  - _Test: `tests/e2e/sources-offline.spec.ts`_
- [x] 2.4 Build `/pricing` with the free tier, the two forms and the shared Zod schema.
  - _Requirements: JUDGE-R3.1, JUDGE-R3.2, JUDGE-R3.3_
  - _Properties: JUDGE-P8, JUDGE-P9_
  - _Test: `tests/property/WaitlistSchemaPropertyTest.ts`, `tests/unit/PricingPageTest.ts`_
- [x] 2.5 Verify no third-party request, no price commitment and the error states.
  - _Requirements: JUDGE-R3.4, JUDGE-R3.5, JUDGE-R3.6_
  - _Properties: JUDGE-P10, JUDGE-P11_
  - _Test: `tests/e2e/pricing.spec.ts`_

## 3. Inner pages as designed pages (D8)

- [x] 3.1 Port `#judge-drawer` from `mocks/theater/` and test that every mock id and token it uses exists; build the layout, hierarchy and tokens of `/judges`, `/sources` and `/pricing` at 360, 390 and 1440 px.
  - _Requirements: JUDGE-R4.1, JUDGE-R4.2_
  - _Properties: JUDGE-P14, JUDGE-P12_
  - _Test: `tests/unit/PortedJudgeDrawerTest.ts`, `tests/e2e/public-pages-layout.spec.ts`_
- [x] 3.2 Design and test every form state of the two forms (empty, typing, error, sending, success, offline, rate-limited) at 360x800 with the typed values kept on failure.
  - _Requirements: JUDGE-R4.2_
  - _Properties: JUDGE-P13_
  - _Test: `tests/e2e/pricing-form-states.spec.ts`_
- [ ] 3.3 Add the visual review gate: screenshots of the three pages at 360x800, 390x844 and 1440x900 in `docs/evidence/ui/judges/`, the overflow, clipping, 44 px, contrast and no-third-party checks, the qa agent's review against the art-direction steering and the owner's signature.
  - _Requirements: JUDGE-R4.3, JUDGE-R4.4_
  - _Properties: JUDGE-P12_
  - _Test: `tests/e2e/public-pages-visual.spec.ts`, result file `docs/evidence/ui/judges/review-public-pages.md` (qa review and owner signature)_
- [ ] 3.4 Add the visual-parity task for `#judge-drawer` and the tour steps against the mock, and a check that the polished pages still show only supported counts and the closed label list.
  - _Requirements: JUDGE-R4.5, JUDGE-R4.6_
  - _Properties: JUDGE-P14_
  - _Test: `tests/e2e/visual-parity-judges.spec.ts`, result file `docs/evidence/ui/judges/parity-judges.md`_
