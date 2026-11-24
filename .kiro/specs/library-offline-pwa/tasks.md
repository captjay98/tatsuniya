# Implementation Plan: Library, offline packs and PWA

Implements `requirements.md` (LIB-R1 to LIB-R7) per `design.md` (properties LIB-P1 to LIB-P24). Conventions: red first; a task is ticked only after its test is green and the gate passes. Maps `docs/build-plan.md` Groups 5 and 6.1 (wordbook). Runs after the scaffold (DEPLOY 1.1 to 1.3) and after the owner's hook gate (FRIGHT 0.1); order across specs is in `docs/build-plan.md` "Task order".

## 1. Storage and pure logic

- [x] 1.1 Test then implement `storage.ts` with IndexedDB, the `localStorage` fallback and schema-checked reads.
  - _Requirements: LIB-R2.4, LIB-R2.5, LIB-R4.1, LIB-R4.3_
  - _Properties: LIB-P6, LIB-P7_
  - _Test: `tests/unit/StorageTest.ts`, `tests/property/StoredRecordsPropertyTest.ts`_
- [x] 1.2 Test then implement the mock-key migration.
  - _Requirements: LIB-R4.2_
  - _Properties: LIB-P11_
  - _Test: `tests/property/MigrationPropertyTest.ts`_
- [x] 1.3 Test then implement `groupByTier`, `badgeFor` and `continueCandidate`.
  - _Requirements: LIB-R1.1, LIB-R1.2, LIB-R1.3, LIB-R1.4, LIB-R2.2, LIB-R2.3_
  - _Properties: LIB-P1, LIB-P2, LIB-P5_
  - _Test: `tests/property/ShelfPropertyTest.ts`, `tests/property/ContinuePropertyTest.ts`_
- [x] 1.4 Test then implement `toAnkiCsv` with BOM, header, quoting and hooked letters.
  - _Requirements: LIB-R3.4_
  - _Properties: LIB-P9_
  - _Test: `tests/property/AnkiCsvPropertyTest.ts`_
- [x] 1.5 Test then implement `addWord` and `toggleBookmark`, idempotent, with the saved-count badge.
  - _Requirements: LIB-R3.1, LIB-R3.2, LIB-R3.3, LIB-R3.5_
  - _Properties: LIB-P8, LIB-P10_
  - _Test: `tests/unit/WorkbenchTest.ts`_

## 2. Shelf screens

- [x] 2.1 Build the Edition Shelf route with the filters, badges, free marker, Family Mode and preference persistence, prerendered.
  - _Requirements: LIB-R1.1, LIB-R1.5, LIB-R1.6_
  - _Properties: LIB-P3, LIB-P4_
  - _Test: `tests/e2e/shelf.spec.ts` (JavaScript disabled and enabled)_
- [x] 2.2 Wire progress saving into the reader events and the "Continue tonight" banner.
  - _Requirements: LIB-R2.1, LIB-R2.2_
  - _Properties: LIB-P6_
  - _Test: `tests/e2e/continue-tonight.spec.ts`_
- [x] 2.3 Add "Clear my data" and test that everything is removed.
  - _Requirements: LIB-R4.4_
  - _Properties: LIB-P12_
  - _Test: `tests/unit/ClearDataTest.ts`_
- [x] 2.7 Add the stretch cards to the shelf (D22): seven playable tales in build order, then three "Coming" cards (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`) with no Read link or download; test red first.
  - _Requirements: LIB-R1.1, LIB-R1.7_
  - _Properties: LIB-P2_
  - _Test: `tests/e2e/shelf-stretch-coming.spec.ts` (JavaScript disabled and enabled)_

## 3. Service worker and manifest

- [x] 3.1 Add the manifest and icons and test its members.
  - _Requirements: LIB-R5.1_
  - _Properties: LIB-P13_
  - _Test: `scripts/tests/manifest.test.mjs`_
- [x] 3.2 Test then implement `public/sw.js`: precache, cache-first, POST bypass, activate pruning and the offline fallback.
  - _Requirements: LIB-R5.2, LIB-R5.3, LIB-R5.4, LIB-R5.5, LIB-R5.6_
  - _Properties: LIB-P14, LIB-P15_
  - _Test: `tests/unit/ServiceWorkerTest.ts`, `tests/e2e/offline-shell.spec.ts`_

## 4. Packs

- [ ] 4.1 Generate `public/data/packs.json` per tale (with `bytes`, `kind` and `lazy` per file, clips and atlases included) and make the pack-size check in `scripts/bundle-budget.mjs` read `config/pack.json`; raising the config number changes the verdict with no code change.
  - _Requirements: LIB-R6.4, LIB-R8.1_
  - _Properties: LIB-P17_
  - _Test: `scripts/tests/bundle-budget.test.mjs`_
- [x] 4.2 Test then implement `packs.ts` download, resume, remove and the card state text.
  - _Requirements: LIB-R6.1, LIB-R6.2, LIB-R6.3, LIB-R6.5_
  - _Properties: LIB-P16, LIB-P17_
  - _Test: `tests/property/PackDownloadPropertyTest.ts`, `tests/unit/PackStateTest.ts`_
- [x] 4.3 Test the full-storage and persistent-storage paths.
  - _Requirements: LIB-R6.6, LIB-R6.7_
  - _Properties: LIB-P18_
  - _Test: `tests/unit/PackQuotaTest.ts`_
- [ ] 4.4 Verify that a downloaded tale reads end to end offline at 360x800 with zero failed requests, and that an uncached tale shows the notice.
  - _Requirements: LIB-R7.1, LIB-R7.2, LIB-R7.3_
  - _Properties: LIB-P19_
  - _Test: `tests/e2e/offline-reading.spec.ts`_

- [ ] 4.5 Test then implement lazy loading: the `lazy` flag, fetch within `lazyAheadBeats`, no clip before the first gesture, none beyond the poster in Gentle and reduced motion, and the data-saving question before clips.
  - _Requirements: LIB-R8.2, LIB-R8.4, LIB-R8.6, LIB-R6.1_
  - _Properties: LIB-P20, LIB-P22_
  - _Test: `tests/property/LazyLoadPropertyTest.ts`, `tests/unit/SaveDataTest.ts`_
- [ ] 4.6 Test the degraded paths: any missing lazy file shows the still or poster with the text, emits `error` code `image`, and the pack reads `partial`; a cached lazy file makes no request.
  - _Requirements: LIB-R8.3, LIB-R8.5_
  - _Properties: LIB-P21, LIB-P22_
  - _Test: `tests/e2e/lazy-missing.spec.ts`_

## 5. Shelf and settings as designed pages (D8)

- [x] 5.1 Port the shelf, landing page, settings sheet and pack controls from `mocks/theater/` and adapt them; test that every mock id and token they use exists in the built pages.
  - _Requirements: LIB-R9.1_
  - _Properties: LIB-P24_
  - _Test: `tests/unit/PortedIdsTest.ts`_
- [ ] 5.2 Add the screenshots at 360x800, 390x844 and 1440x900 for each of these pages, the no-overflow and 44 px checks, and the qa agent's review file; the owner signs the gate.
  - _Requirements: LIB-R9.2, LIB-R9.3_
  - _Properties: LIB-P23_
  - _Test: `tests/e2e/shelf-visual.spec.ts`, result file `docs/evidence/ui/library/review-library.md` (qa review and owner signature)_
- [ ] 5.3 Add the visual-parity run that screenshots the app shelf and settings beside the mock and records the accepted differences.
  - _Requirements: LIB-R9.4_
  - _Properties: LIB-P24_
  - _Test: `tests/e2e/visual-parity-library.spec.ts`, result file `docs/evidence/ui/library/parity-library.md`_
