# Design: Reader engine

Implements `requirements.md` (READ-R1 to READ-R19). Cites TATSU-R1, TATSU-R6, CORP-R3, FRIGHT-R5, `docs/spec-issues.md` TATSU-SI-4, SI-16, SI-23, SI-24, SI-33, `docs/ui/screens.md` screens S2 to S9.

## Overview

The reader is a client-only island. The route `/tales/$slug/read` mounts `mountStage` once; React owns page chrome and dialog open state only. The engine owns every node under `#stage-viewport` and the stage HUD. The mock in `mocks/theater/` is the visual and DOM baseline: its ids are locked; its classes (for example `.sub-word`) are not (TATSU-SI-16).

## Architecture

```mermaid
flowchart TD
  ROUTE[routes/tales/slug/read] -->|mountStage(el, tale, settings)| MOUNT[stage/mount.js]
  MOUNT --> GATE[gate.js]
  MOUNT --> STAGE[stage.js: parallax, hotspots, lamp]
  MOUNT --> PLAYER[player.js: audio or cadence, word sync]
  MOUNT --> SRC[source-sheet.js]
  STAGE --> MON[monster-25d.js]
  PLAYER --> AUD[audio.js sound bed]
  MOUNT -- events --> ROUTE
```

## Components

- **`mount.js`**: validates the tale (shared schema), builds nothing outside `el`, wires the modules, returns the handle; guards double mount with a `WeakSet`.
- **`gate.js`**: `chooseRitual(hour) -> "tsinke+call" | "call"`; pure; the hour comes from `settings.clock()`.
- **`stage.js`**: `coverCrop(plate, view, focus, zoom) -> {x, y, scale}`, `clampPin(px, py, pinW, pinH, view, safe) -> {px, py}` (pure, unit-tested), `positionHotspots()`.
- **`player.js`**: `tokenAt(words, t) -> index | -1` (pure), cadence timer, `Audio` element, speed and loop.
- **`source-sheet.js`**: `markBox(spread) -> style`, `diffLine(colonial, modern) -> segments` (pure).
- **Contract check**: `tests/unit/StageContractTest.ts` reads the contract JSON, parses the built HTML and the CSS.

## Data models

`settings` and the events are in `docs/interfaces.md` sections 3 and 4. The tale shape is section 1. Hotspot positions are stored in plate coordinates `x`, `y`, `r` in `[0, 1]` (tale JSON) and converted by `coverCrop`.

## Correctness properties

- **P1: Tokens are declared once.** For the built `tokens.css` and the mock CSS, each of the six tokens appears in exactly one declaration, inside `:root`. Validates: READ-R1.1.
- **P2: Contract ids survive.** Every contract id (restored ones included) is present in the rendered reader DOM, and the two Option B ids `chk-ajami` and `sub-ajami-wrap` are absent. Validates: READ-R1.2, READ-R1.3, READ-R1.4.
- **P3: Fonts are local.** For every `@font-face`, the `src` is a same-origin `.woff2`, the files contain the eight hooked-letter glyphs, and no request leaves the origin while rendering a hooked string. Validates: READ-R2.1, READ-R2.2.
- **P4: Pins never leave the viewport.** For any generated viewport width in `[320, 1920]`, pin size in `[40, 320] x [30, 80]`, plate focus in `[0, 1]^2` and zoom in `[1, 1.6]`, `clampPin` returns a pin whose box lies inside `[8, W - 8]` horizontally and inside the safe band vertically, and is the identity when the unclamped pin already fits. Validates: READ-R3.1, READ-R3.2, READ-R3.5.
- **P5: Clamp is idempotent.** `clampPin(clampPin(p)) === clampPin(p)`. Validates: READ-R3.1.
- **P6: Controls meet the target size.** In the built page at the three viewports, every control in `#player-bar` and every `.hotspot-pin` measures at least 44 px in the target dimension and has `scrollWidth <= clientWidth`. Validates: READ-R3.3, READ-R3.4.
- **P7: Gate choice is a function of the hour.** For every hour 0..23, `chooseRitual` is `tsinke+call` exactly when `6 <= hour < 18`; the stage is `inert` and masked until the gate is answered or skipped; "Enter without ritual" always answers. Validates: READ-R4.1, READ-R4.2, READ-R4.3, READ-R4.5.
- **P8: Gate never traps.** For any sequence of gate actions (microphone denied, unavailable, tap, skip, Escape), the stage becomes interactive after at most one answering action and focus returns to play. Validates: READ-R4.4, READ-R4.6.
- **P9: Tokens mirror the words.** For any tale beat, the rendered token buttons equal `beat.ha.split(/\s+/)` in order, one per `words[i]`, none missing or duplicated; annotated tokens are exactly those matching a note. Validates: READ-R5.1, READ-R5.2.
- **P10: Current token is unique and correct.** For any non-decreasing `words` and any time `t`, `tokenAt` returns at most one index, the one whose `[t0, t1)` contains `t`, and -1 outside. Validates: READ-R5.3.
- **P11: Popover shows what the note says.** For any note, the popover text contains its headword, POS, gloss and diff; opening on an unannotated token does nothing; Escape closes it and returns focus. Validates: READ-R6.1, READ-R6.3, READ-R6.4.
- **P12: Hear-word degrades.** With audio absent and no Hausa voice, "Hear word" is hidden; with audio, the seek range equals `[t0, t1]`. Validates: READ-R6.2.
- **P13: Source sheet is consistent.** For any beat, the sheet's page labels equal `sourcePage`, the `<mark>` box equals `sourceSpread` boxes, the diff lines equal `colonial1913` and `ha`, and no Ajami toggle exists. Validates: READ-R7.1, READ-R7.2, READ-R7.3, READ-R7.5, READ-R7.6.
- **P14: Scans are listed.** Every `src` or `href` to a scan matches a path in `docs/interfaces.md` section 7 or an Internet Archive URL from the tale's `source.scans`. Validates: READ-R7.4.
- **P15: Mount is single and clean.** Mounting, destroying and mounting again leaves zero leaked listeners, timers, frames, audio nodes and object URLs; a second mount without destroy throws `StageAlreadyMounted`; an invalid tale throws `InvalidTale` and renders nothing. Validates: READ-R8.1, READ-R8.2, READ-R8.3, READ-R8.4, READ-R1.5.
- **P16: Captions follow the layers.** For any layer settings, Hausa shows first, English follows only when on, the hikima card shows only on the flagged beat, and a beat without audio plays the cadence preview with the "Text preview" badge. Validates: READ-R9.1, READ-R9.3, READ-R9.5.
- **P17: No sound before a gesture.** Until the first user gesture, no audio context starts and no media element plays; with sound off the tale still plays to the end. Validates: READ-R9.6.
- **P18: Controls are named.** Every control has an accessible name, and the three nav controls include their Hausa word. Validates: READ-R9.2, READ-R9.4, READ-R10.4.
- **P19: Layout is stable.** At the three viewports and in every dialog state, `scrollWidth === clientWidth`; no text is below 12 px; contrast is at least AA for body and control text. Validates: READ-R10.1, READ-R10.2, READ-R10.3.
- **P20: Everything is keyboard-operable.** Every dialog and popover opens, closes by Escape and returns focus, and every control is reachable by Tab. Validates: READ-R10.5.

## Error handling

- Stage errors never reach React as exceptions after mount; they emit `error` events with `code` and a short `message`, and the stage keeps showing the last good beat.
- A missing plate shows the `soot` ground and the alt text; the beat still plays.
- A denied microphone, a missing Hausa voice or a blocked autoplay is not an error.

## Testing strategy

Pure functions (`clampPin`, `coverCrop`, `tokenAt`, `chooseRitual`, `markBox`, `diffLine`) are property-tested. DOM behaviour is tested with Vitest and a DOM environment; layout and target size with Playwright at the three viewports; the contract with the JSON and the built HTML. Every Playwright test fails on any console error or external request.

## Owner-decision additions (D4, D6, D7, D8)

Implements READ-R11 to READ-R18. Build rule: port the mock, add the new behaviour on top; do not regenerate. Cites `docs/decisions.md` D4, D6, D7, D8, D15, D16, `docs/spec-issues.md` TATSU-SI-24, SI-34, SI-60, `docs/evidence/device/README.md`, `docs/evidence/qa/defects.md`, FRIGHT-R9, FRIGHT-R12.

- **`density.js`**: `densityFor(level, setting) -> "reading" | "listening" | "immersive"` and `revealedCount(words, t, density, soundOn) -> n` (pure). In `listening` with sound off or no audio, `revealedCount` follows the cadence timings and returns `words.length` after the last word, so the line stays whole.
- **`lamp-motion.js`**: `firstBeatPath(t) -> {x, y}` and `idleSweep(t, bounds) -> {x, y}` (pure, in `[0, 1]`), plus the input-idle timer. `stage.js` sets `touch-action: none` on `#stage-viewport` and calls `setPointerCapture` in `pointerdown`.
- **`first-run.js`**: `startLevel(firstRunDone, taleLevel, readerChoice, cfg, reducedMotion) -> level`, pure (D16: the lower of Night and the tale level on the first-ever open, the tale level afterwards, Gentle under Reduced Motion); `firstRunLevel` comes from `config/fright.json` (default `night`, owner-changeable, closed by D16).
- **CSS**: every `dvh` use is written after a `vh` fallback; `scripts/check-viewport-units.mjs` (new) fails the build on a bare `dvh`.
- **Header and menu**: the header contract is tested in the browser at 360 px; `placeMenu(menuRect, captionRects, view) -> rect` is pure.
- **Animation layer** (`src/stage/layers.js`, `atlas.js`, lazy `fog.js`, `clips.js`): modules obey the fright policy and the reduced-motion switch and read their assets from the tale pack; `clips.js` composites the clip through the lamp mask on a canvas and is not driven by the narration `playbackRate`. The creature cutout renderer stays at 5 KB gzipped without WebGL (FRIGHT-R6.5); fog may use WebGL in its own lazy chunk. This reconciles a clash between FRIGHT-R6.5 as first written ("no WebGL context") and D4(c): the 5 KB rule binds only the cutout renderer.
- **Tension to resolve in play, not in code:** text recession (READ-R11, FRIGHT-R12.3) lowers contrast on purpose. It is transient and reversible and never applies in `reading` density, Gentle or reduced motion; READ-R10.2 (AA contrast) is judged on the revealed and `reading` states.

### Correctness properties (additions)

- **P21: Density follows the level and the setting.** `densityFor` returns `reading` for a gentle tale and `listening` for `night` or above by default, honours any reader choice, and returns `reading` under Gentle or reduced motion. Validates: READ-R11.1, READ-R11.2, READ-R11.7.
- **P22: Words appear with the voice and never vanish.** For any non-decreasing `words` and time `t`, `revealedCount` is non-decreasing in `t`, equals the number of words with `t0 <= t`, and with sound off it reaches `words.length` by the end of the beat and stays there; every token remains in the DOM and the full line is readable by assistive technology. Validates: READ-R11.3, READ-R11.4, READ-R11.5.
- **P23: Listening is contrast-honest.** In `reading` density and for every revealed word in `listening`, body text meets AA contrast, and "Show text" is at least 44x44 px and restores the line. Validates: READ-R11.5, READ-R11.6.
- **P24: The first-run lamp is always on screen.** For any time `t` and plate bounds, `firstBeatPath` and `idleSweep` return a point in `[0, 1]^2`; the sweep starts only after `idleSweepSeconds` without input and stops on the next input; under reduced motion neither runs and the ambient floor with a "Light the lamp" control shows. Validates: READ-R12.1, READ-R12.3, READ-R12.5.
- **P25: Touch drag moves the lamp.** On the built stage in touch emulation at 360x800, `touch-action` is `none`, a drag changes `--lx` and `--ly` and does not scroll the page, the pointer is captured on down and released on up and cancel, and the "Drag the lamp" hint hides after the first drag. Validates: READ-R12.2, READ-R12.4, READ-R12.6.
- **P26: First run starts at Night and then follows the tale.** `startLevel` returns `night` (or the configured `firstRunLevel`) when `firstRunDone` is false, the tale's level afterwards capped by the reader's choice, never above the tale's level, and honours Gentle and reduced motion. Validates: READ-R13.1, READ-R13.2, READ-R13.3.
- **P27: Every dynamic viewport unit has a fallback.** In every built stylesheet each `dvh`, `svh` or `lvh` declaration is preceded in its rule by a `vh` or `%` declaration of the same property, and the reader renders at 360x640 with `dvh` removed. Validates: READ-R14.1, READ-R14.2, READ-R14.3.
- **P28: The header stays compact and keeps its labels.** At 360x640 and 360x800 the header is at most two lines, the "(tsinke)" label is present, nothing overflows, and the brand sub-line does not intersect the source line. Validates: READ-R15.1, READ-R15.2, READ-R15.3.
- **P29: Dark plates stay legible.** At 360x800 the mean plate luminance is at least the ambient floor with the lamp anywhere, and every hotspot label meets AA contrast against its chip. Validates: READ-R16.1, READ-R16.2, READ-R16.3.
- **P30: Long beats and the menu do not collide.** For any beat length, the text block starts below the header and is at most the configured share of the viewport height, and `placeMenu` returns a box that intersects neither caption rect at the four viewports. Validates: READ-R17.1, READ-R17.2, READ-R17.3.
- **P31: Animation assets obey the switches and the budget.** With Gentle or reduced motion no layer drifts, no atlas animates, no clip plays and the poster frame shows; clips are lazy, at most `clipMaxBytes`, masked by the lamp and unaffected by speed and Loop line; at most one interactive moment per tale with a Skip control; the reader bundle is at most 200 KB gzipped; a missing asset leaves the still plate and an `error` event. Validates: READ-R18.1, READ-R18.2, READ-R18.3, READ-R18.4, READ-R18.5, READ-R18.6, READ-R18.7.
- **P32: The baby-witch scenes stay still.** For `baby-witch-town`, no layer, atlas frame, clip or poster draws the acts named in FRIGHT-R6.1. Validates: READ-R18.8.
- **P33: The plate keeps its share on a phone.** For any beat length, density, and open sheet at widths from 320 to 480 px, `visiblePlateShare(layout)` is at least the configured share for the density; the English layer starts collapsed; the sum of non-plate heights is at most the chrome budget; every collapsed part has a control of at least 44x44 px and its text is still in the DOM. Validates: READ-R19.1, READ-R19.2, READ-R19.3, READ-R19.4, READ-R19.5.
