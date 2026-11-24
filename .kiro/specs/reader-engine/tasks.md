# Implementation Plan: Reader engine

Implements `requirements.md` (READ-R1 to READ-R18) per `design.md` (properties READ-P1 to READ-P32). Conventions: red first; a task is ticked only after its test is green and the gate passes. Maps `docs/build-plan.md` Group 1 (mock, not ticked here) and Group 2B.3. Order: pure functions, then DOM modules, then the seam, then the route port.

## 1. Pure functions

- [x] 1.1 Test then implement `clampPin` and `coverCrop` in `src/stage/stage.js`.
  - _Requirements: READ-R3.1, READ-R3.2, READ-R3.5_
  - _Properties: READ-P4, READ-P5_
  - _Test: `tests/property/ClampPinPropertyTest.ts`_
- [x] 1.2 Test then implement `chooseRitual(hour)` in `src/stage/gate.js` with the injectable clock.
  - _Requirements: READ-R4.2, READ-R4.5_
  - _Properties: READ-P7_
  - _Test: `tests/property/ChooseRitualPropertyTest.ts`_
- [x] 1.3 Test then implement `tokenAt(words, t)` in `src/stage/player.js`.
  - _Requirements: READ-R5.3_
  - _Properties: READ-P10_
  - _Test: `tests/property/TokenAtPropertyTest.ts`_
- [x] 1.4 Test then implement `markBox` and `diffLine` in `src/stage/source-sheet.js`.
  - _Requirements: READ-R7.2, READ-R7.3_
  - _Properties: READ-P13_
  - _Test: `tests/property/SourceSheetPropertyTest.ts`_

## 2. Tokens, contract and fonts

- [x] 2.1 Port the six tokens to `src/styles/tokens.css` and test that each is declared once on `:root` in both CSS files.
  - _Requirements: READ-R1.1_
  - _Properties: READ-P1_
  - _Test: `tests/unit/TokensDeclaredOnceTest.ts`_
- [x] 2.2 Test that every contract id exists in the reader DOM, the restored ids included, and the Option B ids are absent; add `threshold-gate` and `player-bar` and regenerate the contract with the owner's recorded approval.
  - _Requirements: READ-R1.2, READ-R1.3, READ-R1.4_
  - _Properties: READ-P2_
  - _Test: `tests/unit/StageContractTest.ts`_
- [x] 2.3 Self-host the ten mock font files (five faces, `latin` and `latin-ext`, D33), declare them with `font-display: swap`, and test glyph presence and zero external requests.
  - _Requirements: READ-R2.1, READ-R2.2_
  - _Properties: READ-P3_
  - _Test: `scripts/tests/font-glyphs.test.mjs`, `tests/e2e/fonts-offline.spec.ts`_

## 3. DOM modules

- [x] 3.1 Test then implement `gate.js`: `#threshold-gate`, inert masking, Tsinke and call-and-response, microphone optional, skip, focus handling.
  - _Requirements: READ-R4.1, READ-R4.3, READ-R4.4, READ-R4.6_
  - _Properties: READ-P7, READ-P8_
  - _Test: `tests/unit/GateTest.ts`, `tests/e2e/gate.spec.ts`_
- [x] 3.2 Test then implement `positionHotspots()` with resize, orientation, scene and font-load recompute and the 44 px pin height.
  - _Requirements: READ-R3.2, READ-R3.3, READ-R3.4_
  - _Properties: READ-P4, READ-P6_
  - _Test: `tests/e2e/hotspots.spec.ts` (360x800, 390x844, 1440x900)_
- [x] 3.3 Test then implement word tokens, the current-token marker and the single live region per beat.
  - _Requirements: READ-R5.1, READ-R5.2, READ-R5.3, READ-R5.4_
  - _Properties: READ-P9, READ-P10_
  - _Test: `tests/property/WordTokensPropertyTest.ts`, `tests/e2e/word-tokens.spec.ts`_
- [x] 3.4 Test then implement the gloss popover with Hear word, Save word and 1913 page, Escape and focus return.
  - _Requirements: READ-R6.1, READ-R6.2, READ-R6.3, READ-R6.4_
  - _Properties: READ-P11, READ-P12_
  - _Test: `tests/unit/NotePopoverTest.ts`_
- [x] 3.5 Test then implement the source sheet with Option B, labels and links.
  - _Requirements: READ-R7.1, READ-R7.4, READ-R7.5, READ-R7.6_
  - _Properties: READ-P13, READ-P14_
  - _Test: `tests/unit/SourceSheetTest.ts`_
- [x] 3.6 Test then implement captions, playback controls, speeds, loop, hikima card and the cadence preview.
  - _Requirements: READ-R9.1, READ-R9.2, READ-R9.3, READ-R9.4, READ-R9.5_
  - _Properties: READ-P16, READ-P18_
  - _Test: `tests/unit/PlayerTest.ts`, `tests/e2e/playback.spec.ts`_
- [x] 3.7 Test then implement the no-sound-before-gesture rule and the sound-off completeness.
  - _Requirements: READ-R9.6_
  - _Properties: READ-P17_
  - _Test: `tests/unit/NoSoundBeforeGestureTest.ts`_

## 4. The seam and the route

- [x] 4.1 Test then implement `mountStage` with `StageAlreadyMounted`, `InvalidTale`, destroy cleanup and the events of `docs/interfaces.md` section 4.
  - _Requirements: READ-R8.1, READ-R8.2, READ-R8.3, READ-R8.4, READ-R1.5_
  - _Properties: READ-P15_
  - _Test: `tests/unit/MountStageTest.ts`, `tests/property/MountLeakPropertyTest.ts`_
- [x] 4.2 Port the stage into `src/stage/` and the route `/tales/$slug/read`; React renders nothing inside `#stage-viewport`.
  - _Requirements: READ-R1.5, READ-R8.1_
  - _Properties: READ-P15_
  - _Test: `tests/e2e/reader-matches-mock.spec.ts`_
- [x] 4.3 Verify layout and accessibility at the three viewports: no horizontal scroll, text size, contrast, focus rings, dialogs by keyboard.
  - _Requirements: READ-R10.1, READ-R10.2, READ-R10.3, READ-R10.4, READ-R10.5_
  - _Properties: READ-P19, READ-P20_
  - _Test: `tests/e2e/layout-a11y.spec.ts` (with axe)_
- [x] 4.4 Run `scripts/qa-matrix.mjs` against the built reader (not the mock) and fix every FAIL it reports; record UNVERIFIED rows.
  - _Requirements: READ-R10.1, READ-R10.2_
  - _Test: result file `docs/evidence/qa/defects.md`_
- [ ] 4.5 Repeat the Android dogfood (`device-dogfood` skill) on the built reader, including a viewport-unit fallback for browsers without `dvh`, and record findings.
  - _Requirements: READ-R10.1, READ-R3.1_
  - _Test: result file `docs/evidence/device/README.md`_

## 5. Listen mode and reading density (D6)

Red first for each; port the mock caption code and add the new states on top.

- [x] 5.1 Test then implement `densityFor` and `revealedCount` in `src/stage/density.js`.
  - _Requirements: READ-R11.1, READ-R11.2, READ-R11.3, READ-R11.4, READ-R11.7_
  - _Properties: READ-P21, READ-P22_
  - _Test: `tests/property/DensityPropertyTest.ts`_
- [x] 5.2 Test then implement Listen mode in the stage: word-by-word reveal with narration, the `immersive` density, the art-first layout and the reduced control bar, with every token in the DOM.
  - _Requirements: READ-R11.1, READ-R11.3, READ-R11.5_
  - _Properties: READ-P22_
  - _Test: `tests/unit/ListenModeTest.ts`, `tests/e2e/listen-mode.spec.ts`_
- [x] 5.3 Test then implement the sound-off path of Listen mode (cadence reveal, whole line kept after the last word) and the "Show text" control with a 44 px target and contrast checks.
  - _Requirements: READ-R11.4, READ-R11.5, READ-R11.6_
  - _Properties: READ-P22, READ-P23_
  - _Test: `tests/e2e/listen-sound-off.spec.ts` (with axe)_

## 6. Full Dark first run, touch and first-run level (D7)

- [x] 6.1 Test then implement `firstBeatPath` and `idleSweep` in `src/stage/lamp-motion.js` and the idle timer, with the reduced-motion branch.
  - _Requirements: READ-R12.1, READ-R12.3, READ-R12.5_
  - _Properties: READ-P24_
  - _Test: `tests/property/LampMotionPropertyTest.ts`_
- [x] 6.2 Test then implement `touch-action: none` and pointer capture on the stage, and the "Drag the lamp" hint with its hide-after-first-drag rule.
  - _Requirements: READ-R12.2, READ-R12.4_
  - _Properties: READ-P25_
  - _Test: `tests/e2e/touch-drag.spec.ts` (touch emulation, 360x800)_
- [ ] 6.3 Verify finger drag, the first-beat drift and the idle sweep on a real phone with the `device-dogfood` skill and record the result; the mock alone is not evidence (TATSU-SI-60).
  - _Requirements: READ-R12.6_
  - _Properties: READ-P25_
  - _Test: result file `docs/evidence/device/README.md`_
- [x] 6.4 Test then implement `startLevel` and the `firstRunLevel` config key (default `night`, decision D16: the first-ever open starts at the lower of Night and the tale's level, later opens use the tale's own level capped by the global `maxIntensity`, Reduced Motion forces Gentle), the "Go darker" control and `firstRunDone`.
  - _Requirements: READ-R13.1, READ-R13.2, READ-R13.3_
  - _Properties: READ-P26_
  - _Test: `tests/property/FirstRunLevelPropertyTest.ts`, `tests/e2e/first-run.spec.ts`_
- [x] 6.5 Test then implement the Nightmare level in the reader's UI: the settings segmented control gains `data-set-fright="nightmare"` labelled "Nightmare (tsoro)" beside "Gentle (sauƙi)", "Night (dare)" and "Full Dark (duhu)", the mode chip names it (shelf and landing badges deferred to `library-offline-pwa` / `marketing-site` per D34 / TATSU-SI-67), "Go darker" can reach it from Full Dark, a disabled option states its reason in text, and the control stays usable at 360 px with 44 px targets. Red first.
  - _Requirements: READ-R13.1, FRIGHT-R9.1, FRIGHT-R9.6_
  - _Properties: READ-P26_
  - _Test: `tests/e2e/settings-nightmare.spec.ts` (360x800 and 1440x900), `tests/unit/FrightLabelsTest.ts`_

## 7. Viewport and 360 px findings (D7)

- [x] 7.1 Test then implement the `vh` fallback for every `dvh`, `svh` and `lvh` use and `scripts/check-viewport-units.mjs`, and render at 360x640 with `dvh` removed.
  - _Requirements: READ-R14.1, READ-R14.2, READ-R14.3_
  - _Properties: READ-P27_
  - _Test: `scripts/tests/viewport-units.test.mjs`, `tests/e2e/no-dvh-360x640.spec.ts`_
- [x] 7.2 Test then fix the header at 360 px: at most two lines, "(tsinke)" kept, brand sub-line clear of the source line.
  - _Requirements: READ-R15.1, READ-R15.2, READ-R15.3_
  - _Properties: READ-P28_
  - _Test: `tests/e2e/header-360.spec.ts`_
- [x] 7.3 Test then implement the ambient floor and the hotspot label chips so dark plates and labels are legible at 360x800.
  - _Requirements: READ-R16.1, READ-R16.2, READ-R16.3_
  - _Properties: READ-P29_
  - _Test: `tests/e2e/dark-plate-legibility.spec.ts` (with axe and a luminance sample)_
- [x] 7.4 Test then fix the long-beat block under the header and implement `placeMenu` so the overflow menu never covers `#sub-boko` or `#sub-en`, with the four menu entries.
  - _Requirements: READ-R17.1, READ-R17.2, READ-R17.3_
  - _Properties: READ-P30_
  - _Test: `tests/property/PlaceMenuPropertyTest.ts`, `tests/e2e/long-beat-and-menu.spec.ts`_
- [x] 7.5 Test then implement `visiblePlateShare` and the phone composition: English collapsed behind "Show English", a one-line header, a one-line provenance line, one player-bar row with a "More" sheet, and the chrome budget as configuration (`config/reader.json`: `plateShare`, `chromeShare`).
  - _Requirements: READ-R19.1, READ-R19.2, READ-R19.3, READ-R19.4, READ-R19.5_
  - _Properties: READ-P33_
  - _Test: `tests/property/PlateShareProperty.test.ts`, `tests/e2e/phone-not-too-full.spec.ts` (360x640, 360x800, 390x844; every beat of `auta-dodo`; each density; with the sheet open)_
- [ ] 7.6 Add the phone-composition screenshots (every beat of `auta-dodo` at 360x800 in each density) to the D8 visual review gate and have the owner sign them as the named reviewer.
  - _Requirements: READ-R19.1, READ-R19.4_
  - _Properties: READ-P33_
  - _Test: `scripts/tests/visual-review-manifest.test.mjs`_

## 8. The animation layer (D4)

- [x] 8.1 Test then implement parallax `layers[]` with the reduced-motion and Gentle freeze.
  - _Requirements: READ-R18.1_
  - _Properties: READ-P31_
  - _Test: `tests/unit/ParallaxLayersTest.ts`_
- [x] 8.2 Test then implement the sprite atlas creature (8 to 24 frames) revealed only inside the lamp aperture, with the reduced-motion still frame.
  - _Requirements: READ-R18.2, READ-R18.8_
  - _Properties: READ-P31, READ-P32_
  - _Test: `tests/unit/AtlasCreatureTest.ts`_
- [x] 8.3 Test then implement lazy canvas and shader fog, flicker, embers and soot dissolve with the Canvas 2D fallback, outside the 200 KB reader bundle.
  - _Requirements: READ-R18.3, READ-R18.6_
  - _Properties: READ-P31_
  - _Test: `tests/unit/FogFallbackTest.ts`, `scripts/tests/bundle-budget.test.mjs`_
- [x] 8.4 Test then implement looping video clips composited through the lamp mask: lazy, `clipMaxBytes` configured, independent of speed and Loop line, poster frame under reduced motion, none in Gentle.
  - _Requirements: READ-R18.4, READ-R18.8_
  - _Properties: READ-P31, READ-P32_
  - _Test: `tests/unit/ClipMaskTest.ts`, `tests/e2e/clips-reduced-motion.spec.ts`_
- [x] 8.5 Test then implement the one-interactive-moment-per-tale rule with the `Skip to story` control, and the missing-asset degrade path with an `error` event.
  - _Requirements: READ-R18.5, READ-R18.7_
  - _Properties: READ-P31_
  - _Test: `tests/unit/InteractiveMomentTest.ts`, `tests/unit/AnimationDegradeTest.ts`_
- [x] 8.6 Measure the reader bundle (200 KB gzipped) with the animation layer in and the flash rate under 3 per second.
  - _Requirements: READ-R18.6_
  - _Properties: READ-P31_
  - _Test: `scripts/tests/bundle-budget.test.mjs`, `tests/property/FlashRatePropertyTest.ts`_
