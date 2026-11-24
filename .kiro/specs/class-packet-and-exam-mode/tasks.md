# Implementation Plan: Class packet, exam mode, share card and mistake report

Implements `requirements.md` (PACK-R1 to PACK-R5) per `design.md` (properties PACK-P1 to PACK-P15). Conventions: red first; a task is ticked only after its test is green and the gate passes. Maps `docs/build-plan.md` Group 6.1. Order across specs: the owner's hook gate (FRIGHT 0.1) and the local scaffold (DEPLOY 1.1 to 1.3) come first; see `docs/build-plan.md` "Task order across specs".

## 1. Packet and print

- [x] 1.1 Test then implement `buildPacket` and the `prompts` field in the schema.
  - _Requirements: PACK-R1.1, PACK-R1.2, PACK-R1.3, PACK-R1.5_
  - _Properties: PACK-P1, PACK-P2, PACK-P4_
  - _Test: `tests/property/PacketPropertyTest.ts`_
- [x] 1.2 Test then implement `packetToMarkdown` and the `.md` download.
  - _Requirements: PACK-R1.4_
  - _Properties: PACK-P3_
  - _Test: `tests/property/PacketMarkdownPropertyTest.ts`_
- [x] 1.3 Add `src/styles/print.css` and the print-emulation test on A4 and Letter.
  - _Requirements: PACK-R2.1, PACK-R2.2, PACK-R2.3_
  - _Properties: PACK-P5_
  - _Test: `tests/e2e/print.spec.ts`_

## 2. Exam mode

- [ ] 2.1 Test then implement Exam Mode with blur, hidden underlines, Reveal, accessibility-tree hiding and persistence.
  - _Requirements: PACK-R3.1, PACK-R3.2, PACK-R3.3, PACK-R3.4_
  - _Properties: PACK-P6_
  - _Test: `tests/e2e/exam-mode.spec.ts`, `tests/unit/ExamModeTest.ts`_

## 3. Share card

- [ ] 3.1 Test then implement `layoutShareCard` with the font floor and the attribution rule.
  - _Requirements: PACK-R4.2, PACK-R4.3_
  - _Properties: PACK-P7, PACK-P4_
  - _Test: `tests/property/ShareLayoutPropertyTest.ts`_
- [ ] 3.2 Test then implement `drawShareCard`, the preview, the download name and the font wait.
  - _Requirements: PACK-R4.1, PACK-R4.4, PACK-R4.5_
  - _Properties: PACK-P8_
  - _Test: `tests/e2e/share-card.spec.ts`_

## 4. Mistake report

- [ ] 4.1 Test then implement the report form validation and the five-field body.
  - _Requirements: PACK-R5.1, PACK-R5.2, PACK-R5.6_
  - _Properties: PACK-P9, PACK-P11_
  - _Test: `tests/unit/ReportFormTest.ts`_
- [ ] 4.2 Test then implement the outbox reducer and its retry timing.
  - _Requirements: PACK-R5.3, PACK-R5.4, PACK-R5.5, PACK-R5.6_
  - _Properties: PACK-P10_
  - _Test: `tests/property/OutboxPropertyTest.ts`_
- [ ] 4.3 Verify the sheet at 360x800 offline and online, with the status line announced.
  - _Requirements: PACK-R5.3, PACK-R5.7_
  - _Properties: PACK-P12_
  - _Test: `tests/e2e/report-offline.spec.ts`_

## 5. Inner pages as designed pages (D8)

- [ ] 5.1 Port the overflow menu, source sheet, packet and wordbook dialog, share dialog and report sheet from `mocks/theater/` into the app; test that every mock id and token they use exists and that the overflow menu does not cover `#sub-boko` or `#sub-en` at four viewports.
  - _Requirements: PACK-R6.1, PACK-R6.4_
  - _Properties: PACK-P14, PACK-P13_
  - _Test: `tests/unit/PortedInnerPagesTest.ts`, `tests/e2e/overflow-menu-clear.spec.ts`_
- [ ] 5.2 Build the empty, loading, error and success states and the shared visual language of these pages, with the 44 px close control and the Hausa labels where the mock has them.
  - _Requirements: PACK-R6.2_
  - _Properties: PACK-P13_
  - _Test: `tests/e2e/inner-pages-states.spec.ts`_
- [ ] 5.3 Add the visual review gate for each inner page: screenshots at 360x800, 390x844 and 1440x900 in `docs/evidence/ui/inner/`, the overflow, clipping and 44 px checks, the qa agent's review against the art-direction steering and the owner's signature.
  - _Requirements: PACK-R6.3, PACK-R6.4_
  - _Properties: PACK-P13_
  - _Test: `tests/e2e/inner-pages-visual.spec.ts`, result file `docs/evidence/ui/inner/review-inner-pages.md` (qa review and owner signature)_
- [ ] 5.4 Add the visual-parity task: screenshot each inner page in the app and in the mock at the three viewports and record every difference as accepted or fixed.
  - _Requirements: PACK-R6.5_
  - _Properties: PACK-P14_
  - _Test: `tests/e2e/visual-parity-inner.spec.ts`, result file `docs/evidence/ui/inner/parity-inner-pages.md`_
- [ ] 5.5 Test every dialog with reduced motion, Gentle, sound off and a screen reader path (focus trap, Escape, focus return, `aria-live`).
  - _Requirements: PACK-R6.6_
  - _Properties: PACK-P15_
  - _Test: `tests/e2e/dialogs-a11y.spec.ts`_
