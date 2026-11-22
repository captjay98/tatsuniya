# Requirements: Reader engine

Ids: `READ-R<n>`, criteria `READ-R<n>.<m>`. Source: `docs/build-plan.md` R2, R4, design §1, §2, §4 (Ajami), Group 1 and 2B.3; `contract/stage-contract.json` (amendments 1 and 2); `mocks/theater/`; `.kiro/steering/stage-contract.md`, `domain-reader-engine.md`, `tech-and-budgets.md`. Where the build plan and this file differ, this file wins (`docs/spec-issues.md`).

## Introduction

The reader engine is the framework-free stage (`src/stage/*.js`) ported from `mocks/theater/` and `mocks/monster-compare/`, mounted once into `#stage-viewport` by the client-only reader route. It shows a tale's beats over a lamp-lit 2.5D plate with word-synchronised bilingual captions, tap-to-inspect glosses and a 1913/1914 source sheet. Fright effects are `fright-engine` (FRIGHT); saved words and packets are `library-offline-pwa` and `class-packet-and-exam-mode`.

## Glossary

- **Stage**: the DOM under `#theater-shell`, locked by the contract.
- **Plate**: a 1376x768 scene painting shown with `object-fit: cover`; **hotspot**: a pin positioned in plate coordinates.
- **Word token**: a focusable `<button class="word-token">` for one word of `beat.ha`.
- **Gate**: the opening ritual (Tsinke by day, "Ga ta nan" call at night).

## Requirements

### READ-R1: Token and DOM contract

_User story: As a maintainer, I want the stage's ids and tokens to be locked, so that ports and restyles cannot break the engine._

1. THE SYSTEM SHALL define `--soot`, `--lamp`, `--lx`, `--ly`, `--creep` and `--dawn` exactly once each on `:root` in `src/styles/tokens.css`, mirrored in `mocks/theater/motion-theater.css`, and drive the radial lamp aperture from `--lx` and `--ly`.
2. THE SYSTEM SHALL contain every id listed in `contract/stage-contract.json`, including the six ids Amendment 2 restored (`sub-boko`, `sub-boko-wrap`, `src-colonial-line`, `src-modern-line`, `src-corpus-note`, `note-pop-diff`).
3. THE SYSTEM SHALL add the ids `threshold-gate` and `player-bar` and record them in the contract as additions (TATSU-SI-4).
4. THE SYSTEM SHALL NOT include `chk-ajami` or `sub-ajami-wrap` in the reader stage (Option B).
5. THE SYSTEM SHALL initialise the engine exactly once per page and SHALL NOT let React render, diff or re-render any node under `#stage-viewport`.

### READ-R2: Self-hosted type, offline

_User story: As a Hausa reader offline, I want the hooked letters to render with no network, so that the text is correct anywhere._

1. THE SYSTEM SHALL self-host the mock's five font faces — Gentium Plus (400, 400 italic, 700) and Cormorant Garamond (500, 500 italic), ten `latin` and `latin-ext` `.woff2` files — under `public/fonts/` and set `font-src 'self'` (D33, TATSU-SI-65).
2. THE SYSTEM SHALL render `ɓ ɗ ƙ ƴ Ɓ Ɗ Ƙ Ƴ` from those files with zero external requests and zero console errors over HTTP and `file://`.

### READ-R3: Viewport-clamped hotspots and touch targets

_User story: As a phone reader, I want every pin and control to stay fully on screen and easy to tap, so that nothing is cut off or missed._

1. WHEN `positionHotspots()` runs at 360x800, 390x844 or 1440x900 THEN THE SYSTEM SHALL clamp each pin's centre X to `[ceil(pinW / 2) + 8, viewportW - ceil(pinW / 2) - 8]` and its centre Y to `[minSafeY + halfH, maxSafeY - halfH]` with `halfH = ceil(pinH / 2) + 4`.
2. THE SYSTEM SHALL keep every `.hotspot-pin` with `rect.left >= 8` and `rect.right <= viewportW - 8`.
3. THE SYSTEM SHALL recompute positions on resize, orientation change, scene change and font load.
4. THE SYSTEM SHALL make every interactive control inside `#player-bar` at least 44x44 px with `scrollWidth <= clientWidth`, and SHALL make every hotspot pin at least 44 px tall.
5. THE SYSTEM SHALL fall back to `pinW = 180` and `pinH = 38` when a pin has no measured size.

### READ-R4: Threshold gate

_User story: As a reader, I want a short opening custom that matches the time of day and never traps me, so that the theater feels like a place without blocking the tale._

1. WHEN a reader opens a tale THEN THE SYSTEM SHALL show `#threshold-gate` and keep `#stage` and `#player-bar` `inert` and masked (`opacity: 0; visibility: hidden`) until the gate is answered or skipped.
2. WHILE the local hour is at least 06 and before 18 THE SYSTEM SHALL show the Tsinke daytime reed-snap notice before the call-and-response "Ga ta nan, ga ta nan ku" with the reply "Ga ta nan, Let it come", and OTHERWISE SHALL show the call-and-response alone (TATSU-SI-23).
3. THE SYSTEM SHALL offer "Enter without ritual" on the gate, reachable by keyboard, and SHALL treat it as an answer.
4. WHERE the reader allows the microphone THE SYSTEM SHALL accept a spoken reply, and WHERE it is denied or unavailable THE SYSTEM SHALL accept a tap with no error.
5. THE SYSTEM SHALL read the hour from an injectable clock so a test can set it.
6. THE SYSTEM SHALL move focus to the gate's first control on open and back to the stage's play button when it closes.

### READ-R5: Word tokens

_User story: As a learner, I want every Hausa word to be a control that follows the voice, so that I can read along and ask about any word._

1. THE SYSTEM SHALL render every token of `beat.ha` as a keyboard-focusable `<button class="word-token">` bound to `beat.words[i]`, in order, with no token missing or duplicated.
2. THE SYSTEM SHALL underline with a dotted line the tokens that match an entry of `beat.notes[]`.
3. WHILE audio or the cadence preview plays THE SYSTEM SHALL mark the token whose `[t0, t1]` contains the playback time as current and SHALL NOT scroll the page.
4. THE SYSTEM SHALL expose the current token to assistive technology without announcing every token (one polite live region per beat, not per word).

### READ-R6: Gloss popover

_User story: As a learner, I want a word's meaning, spelling change and sound in one place, so that I can learn it._

1. WHEN a reader taps or presses Enter on an annotated token THEN THE SYSTEM SHALL open `#note-popover` with the headword, part of speech, English gloss and the `1913 -> Modern Boko` diff from `note-pop-diff`.
2. THE SYSTEM SHALL offer "Hear word" (seeking `[t0..t1]` on the beat audio, or Hausa speech synthesis if the browser has a Hausa voice, or nothing if neither exists, with the button hidden), "Save word" and "1913 page".
3. THE SYSTEM SHALL close the popover on Escape and return focus to the token.
4. IF a token has no note THEN THE SYSTEM SHALL open no popover.

### READ-R7: Source sheet and Option B

_User story: As a scholar, I want to see the printed page beside the modern text, so that the edition proves where each word came from._

1. WHEN the reader opens `#source-dialog` THEN THE SYSTEM SHALL show the two-up spread for the current beat: for Tremearne, `1914 Hausa p. <n> | 1913 English pp. <a>-<b>`; for Rattray, `Facing Ajami leaf | 1913 Romanised + English`.
2. THE SYSTEM SHALL draw a `<mark>` over the current beat's box on each leaf, using the `sourceSpread` percentages of the beat.
3. THE SYSTEM SHALL show the line diff `colonial1913` against `ha` (`src-colonial-line`, `src-modern-line`) and the corpus note (`src-corpus-note`).
4. THE SYSTEM SHALL link each scan to its Internet Archive page and SHALL NOT bundle any scan not listed in `docs/interfaces.md` section 7.
5. THE SYSTEM SHALL show the Ajami leaf only here (proof of origin) and never as a beat-level toggle.
6. THE SYSTEM SHALL label every scan with its volume, story and page.

### READ-R8: The engine seam

_User story: As a maintainer, I want one narrow seam between React and the engine, so that neither breaks the other._

1. THE SYSTEM SHALL expose `mountStage(el, tale, settings) -> { destroy, goTo, play, pause, setSettings, on }` as the only function React calls on the engine, and SHALL emit the events of `docs/interfaces.md` section 4.
2. WHEN `destroy()` is called THEN THE SYSTEM SHALL remove every listener, timer, animation frame, audio node and object URL it created.
3. IF `mountStage` is called twice for the same element without `destroy` THEN THE SYSTEM SHALL throw `StageAlreadyMounted` and change nothing.
4. IF `tale` fails the schema THEN THE SYSTEM SHALL throw `InvalidTale` naming the first failing key and SHALL render nothing.

### READ-R9: Captions and playback

_User story: As a listener, I want simple controls and a steady rhythm, so that I can follow a tale like a story told aloud._

1. THE SYSTEM SHALL show the modern Boko line (`sub-boko`) first and the English line (`sub-en`) beneath it, and SHALL hide English when the English layer is off.
2. THE SYSTEM SHALL provide previous, play or pause, and next controls, a beat counter and per-beat step dots, each with an accessible name that includes the Hausa word (`baya`, `kunna karatu`, `gaba`).
3. WHEN a beat has no audio THEN THE SYSTEM SHALL play the text-cadence preview using the beat's `words` timings and SHALL say "Text preview" in the audio badge.
4. THE SYSTEM SHALL support playback speeds 0.75, 1 and 1.15 and a "Loop line" toggle.
5. THE SYSTEM SHALL show the `hikima` card only on the beat with `isHikima: true`.
6. THE SYSTEM SHALL start no sound before the first user gesture and SHALL keep the tale complete with sound off.

### READ-R10: Layout and accessibility

_User story: As a reader on any phone, I want the stage to fit and be readable, so that I never scroll sideways or squint._

1. THE SYSTEM SHALL have `scrollWidth === clientWidth` at 360x800, 390x844 and 1440x900 on every reader state and dialog.
2. THE SYSTEM SHALL set text no smaller than 12 px and WCAG AA contrast for body and control text.
3. THE SYSTEM SHALL NOT use colour alone to show a state; each state also has a label, shape or text.
4. THE SYSTEM SHALL provide a visible focus ring on every control and a reachable close button on every dialog.
5. THE SYSTEM SHALL keep every dialog and popover operable by keyboard alone and closable by Escape.

## Owner-decision requirements (D4, D6, D7, D8; 17 Nov 2026)

Build rule for all of the following: port the mock code (`mocks/theater/`) into the app and adapt it; do not regenerate a screen from this text. Where the mock lacks a behaviour (listen mode, idle lamp, `touch-action`, `vh` fallback) it is added on top of the ported code. Mock facts checked in code: pointer events move the lamp (`motion-theater.js` `pointermove` and `pointerdown` on the stage, lines 857 and 858); there is no `touch-action`, no pointer capture, no idle drift of the lamp, and `motion-theater.css` uses `100dvh` (line 197) and `min(88dvh, 820px)` (line 1127) with no `vh` fallback. Finger-drag on a phone is therefore unproven in the mock.

### READ-R11: Listen mode and reading density

_User story: As a reader of a night tale, I want art and sound to lead and the text to arrive word by word with the voice, with the text always one tap away, so that the tale is felt before it is read._

1. THE SYSTEM SHALL define three reading-density states: `reading` (the Hausa line and the English layer fully shown, as READ-R9.1), `listening` (the text recedes: smaller and lower contrast until a word is spoken, then each word appears with the narration, art and sound dominate) and `immersive` (the line hidden visually until the reader taps or presses a key), and SHALL define Listen mode as the `listening` density with the art-first layout and a reduced control bar.
2. THE SYSTEM SHALL default a tale of level `night` or above to `listening` and a `gentle` tale to `reading`, and SHALL let the reader change the density at any time from the settings and from one control on the stage.
3. WHILE the density is `listening` and audio plays THE SYSTEM SHALL reveal each word of `beat.ha` at its `words[i].t0` and keep it visible until the beat ends, using `tokenAt`, with every word token still in the DOM from the start.
4. WHILE the density is `listening` and there is no audio or sound is off THE SYSTEM SHALL reveal the words on the text-cadence preview (READ-R9.3) and, once the last word of the beat has appeared, keep the whole line visible until the beat changes, so the beat is fully intelligible with sound off.
5. THE SYSTEM SHALL keep the text always available: a "Show text" control of at least 44x44 px restores the full line in any density, assistive technology always reads the full line, and Listen mode SHALL NOT remove English or source access.
6. THE SYSTEM SHALL meet WCAG AA contrast for body text in `reading` density and for every word once revealed in `listening`; the receded state is a transient, reversible effect and not a contrast failure of READ-R10.2.
7. THE SYSTEM SHALL show no density effect in Gentle or under reduced motion beyond the plain `reading` density, and SHALL record the chosen density with the reader settings (`docs/interfaces.md` section 3).

### READ-R12: Full Dark first run and touch

_User story: As a phone reader entering Full Dark for the first time, I want the lamp to show me where the art is and to follow my finger, so that I am not left in a black screen._

1. WHEN a reader opens a tale at reader setting `fulldark` or above and reduced motion is off THEN THE SYSTEM SHALL drift the lamp on its own along a slow path for the first beat, until the reader first moves it.
2. THE SYSTEM SHALL show a short "Drag the lamp" hint (an English and a Hausa string in `lang`, the Hausa reviewed by the owner) at the first Full Dark open, and SHALL hide it for good after the first drag or tap on the stage.
3. WHILE no pointer, touch or key input has arrived for `idleSweepSeconds` (default 4) in Full Dark THE SYSTEM SHALL start a slow idle sweep of the lamp across the plate that stops on the next input, so the art shows with no input at all.
4. THE SYSTEM SHALL set `touch-action: none` on the stage viewport and capture the pointer on `pointerdown` (`setPointerCapture`) so that a finger drag moves the lamp and is not claimed by the browser as a scroll or pan, and SHALL release it on `pointerup` and `pointercancel`.
5. THE SYSTEM SHALL keep a visible ambient floor so the plate is never fully black at any lamp position (READ-R16.1), and, under reduced motion, SHALL NOT drift or sweep the lamp but SHALL show the plate at the ambient floor with a "Light the lamp" control (FRIGHT-R12.2).
6. THE SYSTEM SHALL be proved on a touch device or touch emulation, not by the mock alone (TATSU-SI-60): a drag across the stage at 360x800 moves `--lx` and `--ly` and does not scroll the page.

### READ-R13: First-run level

_User story: As a new reader, I want my first look to show me the art and the lamp before the darkest setting, so that I learn the interface first._

1. WHEN a reader opens a tale for the first time on a device THEN THE SYSTEM SHALL start the reader setting at `night` and offer a one-tap "Go darker" control; this default is decision D16 (18 Nov 2026, closes TATSU-SI-24; the owner may still change it) and SHALL be read from `config/fright.json` as `firstRunLevel`, not hard-coded.
2. WHEN the first tale has been opened and the reader has seen the first beat THEN THE SYSTEM SHALL record `firstRunDone` and from then on apply each tale's own `fright.level`, capped by the reader's last explicit choice if one exists.
3. THE SYSTEM SHALL never start above the tale's own level, SHALL apply each tale's own declared level after the first-ever open capped by the reader's global max intensity, and SHALL force Gentle whenever Reduced Motion is on, including on first run (D16).

### READ-R14: Viewport units with a fallback

_User story: As a reader on an older Android phone, I want the reader to show up, so that it is not a blank screen._

1. THE SYSTEM SHALL write every use of `dvh`, `svh` or `lvh` after a plain `vh` (or `%`) declaration of the same property in the same rule, so that a browser without dynamic viewport units uses the fallback; this covers `height: 100dvh` and `max-height: min(88dvh, 820px)` of the mock (`docs/evidence/device/README.md`: blank at 360x640 on Android 11 and Chrome 91).
2. THE SYSTEM SHALL render the stage, the header and the player bar at 360x640 in a browser that does not understand `dvh` (Chrome 91 class) and SHALL pass `scrollWidth === clientWidth` there.
3. THE SYSTEM SHALL fail the build when a built stylesheet has a `dvh`, `svh` or `lvh` declaration with no preceding fallback.

### READ-R15: Header at 360 px

_User story: As a phone reader, I want the header to stay compact and keep its labels, so that the tale is not pushed off screen._

1. THE SYSTEM SHALL keep the header to at most two lines at 360x640 and 360x800 with no wrapped brand and no horizontal overflow (the mock wraps to three lines).
2. THE SYSTEM SHALL keep the "(tsinke)" label visible at 360 px wherever it shows at 1440 px, shortening or reflowing other header text instead of dropping it.
3. THE SYSTEM SHALL keep the brand sub-line from overlapping the source line (QA-4 of `docs/evidence/qa/defects.md`).

### READ-R16: Legible plate and hotspots when dark

_User story: As a phone reader in a dark tale, I want to see the art and read the hotspot labels without hunting for them, so that the dark is a mood, not an obstacle._

1. THE SYSTEM SHALL keep an ambient floor of plate visibility (default `ambientFloor` 0.18 of full brightness, configurable) in every mode at every viewport, so the plate is never almost black at 360x800.
2. THE SYSTEM SHALL give every hotspot label a backing chip (solid or blurred `--soot` at no less than 0.82 opacity) so that label text meets WCAG AA contrast against the chip over any plate region, lit or unlit.
3. THE SYSTEM SHALL keep hotspot pins inside READ-R3 limits and tappable (44 px tall) regardless of the plate's brightness.

### READ-R17: Long beats and the overflow menu

_User story: As a phone reader, I want long lines to sit below a visible header and the menu not to hide the line I am reading._

1. THE SYSTEM SHALL keep the beat's text block below the header at every viewport, with the header height reserved by padding or scroll margin, so that no line runs under the header, and SHALL limit the text block to a share of the viewport height (default 45 percent in `reading` density) with internal scrolling for a long paragraph, so the art is not hidden (QA-5).
2. WHEN the overflow menu opens THEN THE SYSTEM SHALL place it so that its box does not intersect `#sub-boko` or `#sub-en` at 360x640, 360x800, 390x844 and 1440x900, using the free area (top-right, or a bottom sheet above the player bar) with an internal scroll if needed.
3. THE SYSTEM SHALL list in the overflow menu Share Quote Card, Class Packet and Wordbook, Bookmark and Report a Mistake, each a control of at least 44x44 px, closable by Escape and an outside tap.

### READ-R18: The animation layer

_User story: As a reader, I want the plates to move, breathe and sometimes erupt, as much as the story needs, within a budget I can trust, so that the theater feels alive without costing the phone._

1. THE SYSTEM SHALL support multi-plane parallax layers per scene (`layers[]` in the tale pack, each an image with a depth value), drifting with the lamp or the device, and frozen under reduced motion and Gentle.
2. THE SYSTEM SHALL support creature animation as a sprite or frame sequence (a WebP or AVIF atlas of 8 to 24 frames, `atlas` in the tale pack) revealed only inside the lamp aperture, and showing one still frame under reduced motion.
3. THE SYSTEM SHALL support Canvas, WebGL or shader fog, flicker, embers and soot dissolve, loaded as a lazy chunk outside the 200 KB reader bundle where it needs WebGL, with a Canvas 2D fallback where WebGL is missing.
4. THE SYSTEM SHALL support short looping video clips (WebM or AV1, at most `clipMaxBytes` each, configured, not hard-coded) for climax moments, lazy-loaded from inside the tale pack, composited through the lamp mask, independent of narration speed and of the Loop line, never with autoplaying sound, showing a poster frame under reduced motion and no clip in Gentle.
5. THE SYSTEM SHALL support at most one interactive moment per tale where it serves the tale (Seven Stones in `auta-dodo` is the model, FRIGHT-R3), always with a visible `Skip to story` control.
6. THE SYSTEM SHALL keep every flash below three per second (WCAG 2.3.1), start no sound before the first gesture, and keep the reader JavaScript at most 200 KB gzipped (`scripts/bundle-budget.mjs`), with shader, clip and atlas modules lazy-loaded and counted separately.
7. THE SYSTEM SHALL keep a tale fully readable and playable when an animation asset is missing, fails to decode or is blocked: the still plate and the text remain, and an `error` event with a code is emitted, never an exception.
8. THE SYSTEM SHALL show only stills or the poster frame in the `baby-witch-town` scenes named in FRIGHT-R6.1, and SHALL NOT use a clip, atlas frame or layer to draw those acts.

### READ-R19: The phone screen is not too full (owner review, 18 Nov 2026)

_User story: As a reader on a 360 px phone, I want the picture to stay the biggest thing on the screen, so that the tale is seen and felt first and the controls and text do not crowd it out._

1. THE SYSTEM SHALL, at a viewport width of 480 px or less, keep the plate visible over at least a configured share of the viewport height at every moment (default 50 percent in `listening` and `immersive` density, 40 percent in `reading` density), measured as the plate's visible rectangle not covered by the header, the text block, the English layer, the player bar or any open sheet.
2. THE SYSTEM SHALL, at that width, show the English layer collapsed behind one tap by default (a "Show English" control of at least 44x44 px that remembers the reader's choice), and SHALL keep the Hausa line, the provenance line and the English line from stacking into one tall block.
3. THE SYSTEM SHALL, at that width, show a single-line header (brand and one action), a provenance line of at most one line with the rest behind a tap, and a player bar of at most one row with play, previous, next and one "More" control; Source, Settings, Share, Class Packet, Bookmark and Report a Mistake live in one sheet opened from "More", never as extra buttons on the stage.
4. THE SYSTEM SHALL keep the chrome budget testable: the sum of the heights of every visible non-plate element is at most the configured share of the viewport (default 50 percent), and the pixel-diff gate of the D8 visual review compares the phone screenshots of the app against the mock only for the plate and lamp, not for chrome.
5. THE SYSTEM SHALL keep all of this working with no loss of access: nothing is removed, only collapsed, and each collapsed part is one tap and one control away, readable by assistive technology, with the full text still in the DOM (READ-R11.5).

