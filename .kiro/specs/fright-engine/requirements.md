# Requirements: Fright engine

Ids: `FRIGHT-R<n>`, criteria `FRIGHT-R<n>.<m>`. Source: `docs/build-plan.md` R3, R1.1 (staging rule), design §4; `docs/product-and-architecture-plan.md` §8; `docs/decisions.md` D4, D5, D6, D7, D15, D16, D19; `.kiro/steering/fright-and-safety.md`, `art-direction.md`; the three fright hook rules (`fright-budget`, `silence-check`, `reduced-motion-fallback`); `mocks/theater/motion-theater.js`, `tatsuniya-audio.js`, `tatsuniya-shadows.js`, `mocks/monster-compare/`. Owner decision D5 (17 Nov 2026) replaces the one-shock cap with the dread budget and adds the intensity ladder, sound-first design, haptics and the lamp and word rules. Where the build plan and this file differ, this file wins (`docs/spec-issues.md`).

## Introduction

Fright is a first-class, adult-first feature with a budget, as scary as the owner allows and configurable: a dread budget of scored scare events, an intensity ladder with a level above Full Dark, sound that leads, a lamp that narrows, flickers, shrinks and dies, words that fade or drop as the threat nears, optional phone vibration on a peak, a creature that creeps while the reader leaves it unlit, held silence, and the playable Seven Stones climax of `auta-dodo`. Every effect has a safe off switch. Reader layout, Listen mode and the animation layer are `reader-engine` (READ).

**Rule in force (read first).** The `fright-budget` and `silence-check` hooks still enforce the OLD one-shock rule until the owner applies `docs/hook-patches.md` (owner action; hooks are owner-only; `docs/spec-issues.md` TATSU-SI-57). Until then FRIGHT-R7.1 to R7.4 are the rule in force for tale JSON: a tale must pass the old rule, and the dread budget (FRIGHT-R8) is specified and built behind it. Task 0.1 of this spec is the gate that precedes every other task.

## Glossary

- **Level**: `fright.level`, one of `gentle`, `night`, `full-dark`, and `nightmare`, the top level above Full Dark. English label **Nightmare**, Hausa **tsoro** (fear, dread), shown as "Nightmare (tsoro)"; the id `nightmare` is fixed, the Hausa word is pending the Hausa reviewer's glance and does not block (`docs/decisions.md` D15). The shelf tier (Dusk, Evening, Late Night) is the separate `night` number 1 to 3 (TATSU-SI-5).
- **Dread**: `fright.dread[i]`, a number in `[0, 1]` for beat `i + 1`.
- **Scare event**: `{ beat, kind, score }` in `fright.events[]`; `kind` is `sound`, `lamp`, `text`, `creature`, `clip` or `haptic`; `score` is an integer 1 to 5 (1 unease, 2 tension, 3 strong fear, 4 peak, 5 maximum peak).
- **Peak**: a scare event whose score is at least `peakThreshold`.
- **Dread budget**: the per-tale limits `peakThreshold`, `maxPeaks`, `maxTotalScore`, `minRecoverySeconds` and `maxVibrationPulses`, clamped by the global `maxIntensity`.
- **Max intensity**: a number in `[0, 1]`, default 1, set in `config/fright.json` for the build and lowered (never raised) by the reader.
- **Creep**: the `--creep` scalar in `[0, 1]`; **lamp**: the pointer or touch-tracked aperture at `--lx`, `--ly`.
- **Flash**: any luminance change of the whole stage or a creature, for example a crimson peak flash; limited by FRIGHT-R5.3.
- **Reader setting**: the fright mode the reader chose (`gentle`, `night`, `fulldark`, or `nightmare`), distinct from the tale's `fright.level` which caps it.

## Requirements

### FRIGHT-R1: The lamp, the silence and the cap

_User story: As a reader, I want fear to be shaped, not random, so that the tale builds and then releases._

1. WHEN a tale's `fright.level` is `full-dark` or `nightmare` and the reader setting is at least `fulldark` THEN THE SYSTEM SHALL narrow the lamp aperture on every beat whose `dread[i]` is at least 0.7.
2. WHEN a beat is listed in `fright.silenceBefore` THEN THE SYSTEM SHALL hold 900 ms of silence (no sound bed, no cue) before that beat's text appears.
3. THE SYSTEM SHALL cap the effective fright mode at the tale's `fright.level`: a `gentle` tale never exceeds `gentle` regardless of the reader's setting.
4. THE SYSTEM SHALL treat a reader setting of `night` as lamp narrowing and sound bed with scare events capped at score 3, so that no peak, no flash and no vibration occurs at `night`.

### FRIGHT-R2: The unlit creep loop

_User story: As a reader in Full Dark, I want to feel the creature come closer when I leave it in the dark, so that the lamp matters._

1. WHILE the reader setting is `fulldark` or `nightmare`, reduced motion is off and the beat's `dread[i]` is at least 0.5, THE SYSTEM SHALL run a frame loop that advances `--creep` at 1.35 times the base rate whenever the lamp is farther than the monster hotspot's radius from it.
2. WHEN the lamp is held over the monster hotspot THEN THE SYSTEM SHALL halt `--creep` and push it back.
3. THE SYSTEM SHALL keep `--creep` in `[0, 1]` and reset it to 0 on beat change.
4. THE SYSTEM SHALL stop the loop and force `--creep: 0` while Gentle or reduced motion is active, while the tab is hidden and when the stage is destroyed.

### FRIGHT-R3: Seven Stones

_User story: As a reader of `auta-dodo`, I want to throw the stones myself and also be able to skip, so that the climax is play, not a gate._

1. WHEN the reader reaches the beat with `interactive: "seven-stones"` (Beat 4 of `auta-dodo`, text "har duwatsu bakwai suka ƙare") THEN THE SYSTEM SHALL show `#stones-bar` with seven stone dots, `#btn-throw-stone` and `#btn-skip-stones`.
2. WHILE the lamp is held over the monster, `#btn-throw-stone` SHALL throw one stone, mark one dot used, and play the sizzle.
3. WHEN the seventh stone is thrown THEN THE SYSTEM SHALL set `--dawn` to 1, play the dawn chord and unlock the morning transition to the next beat.
4. THE SYSTEM SHALL always provide `#btn-skip-stones` and SHALL, when pressed, mark all seven stones thrown and release the dawn without any fright effect.
5. IF the lamp is not over the monster THEN THE SYSTEM SHALL tell the reader to hold the lamp over Dodo and SHALL NOT count a throw.
6. THE SYSTEM SHALL make the throw and skip buttons at least 44x44 px and operable by keyboard, and SHALL expose the stone count as text ("3 of 7").
7. THE SYSTEM SHALL persist the number of stones thrown with the resume record (LIB-R2).

### FRIGHT-R4: The synthesised sound bed

_User story: As a reader who turns sound on, I want a room tone and a heartbeat that follow the dread, with no downloaded audio, so that it is light and offline._

1. WHEN ambient sound is enabled after a user gesture THEN THE SYSTEM SHALL synthesise a sub-bass drone (55, 55.9 and 82.4 Hz), night wind, a heartbeat of 50 to 140 bpm scaled by dread, stone sizzle and a dawn triad (D3, A3, F#4) with WebAudio only.
2. THE SYSTEM SHALL ramp gain with a time constant so no click occurs on start, stop or beat change, and SHALL ramp to silence for a silence beat.
3. IF the browser has no WebAudio THEN THE SYSTEM SHALL hide the sound switch and the tale SHALL remain complete.
4. THE SYSTEM SHALL fetch no audio file for the sound bed and SHALL use no copyrighted music anywhere in the app or the video; sound is synthesised WebAudio plus the Spitch voice.

### FRIGHT-R5: Reduced motion, Gentle and the kept rules

_User story: As a reader who is sensitive to motion or fear, I want everything to stop on request, so that I can read in peace._

1. WHEN `prefers-reduced-motion: reduce` is active or the reader selects Gentle THEN THE SYSTEM SHALL force `--creep` to 0, disable timers, scare events at or above score 2, flicker, lamp death, word fade and drop, and vibration, freeze parallax drift, show a clip's poster frame instead of the clip, and disable the ember and eye animation.
2. THE SYSTEM SHALL honour both the media query and the in-app switch, and a change of either SHALL take effect without a reload.
3. THE SYSTEM SHALL keep any flashing below three flashes per second at every intensity level and any single flash at most 150 ms (WCAG 2.3.1); this limit SHALL NOT be configurable upward.
4. THE SYSTEM SHALL keep the tale complete and the monster visible as a still image (not hidden) under reduced motion where the beat needs it.
5. THE SYSTEM SHALL let Family Mode hide every `full-dark` and `nightmare` tale from the shelf (LIB-R1.4) and cap any opened tale at Gentle.
6. THE SYSTEM SHALL start no sound before the reader's first gesture and SHALL show a visible `Skip to story` button of at least 44x44 px on every interactive moment.
7. THE SYSTEM SHALL always offer Gentle (sauƙi) and SHALL show a tale's content notes before it starts (FRIGHT-R6.3).

### FRIGHT-R6: Staging rule and content notes

_User story: As a reader and as a Hausa community member, I want the worst of a tale told, not pictured, so that it is frightening without being gratuitous._

1. THE SYSTEM SHALL tell the throat-cutting of the witch's daughters, the eyes in the milk and the boiled daughter of `baby-witch-town` through darkness, sound and narration only, and SHALL NOT draw them in any plate, silhouette, sprite, clip or hotspot, at any intensity level.
2. THE SYSTEM SHALL give every hotspot a `label` and `note` and SHALL reject, in `verify-tales`, any hotspot, plate, clip or sprite description of `baby-witch-town` that names those events. This staging is kept under owner decision D5 for two reasons: it is scarier unseen, and it is a cultural-respect choice (a Hausa tale of child-killing is not made into spectacle).
3. THE SYSTEM SHALL show a tale's `contentNotes` on its landing page and again, as a one-tap notice, the first time the reader enters a `full-dark` or `nightmare` tale.
4. THE SYSTEM SHALL source each creature from the art brief (`docs/art/<slug>.md`) and SHALL NOT use a real person's likeness or a sacred image.
5. THE SYSTEM SHALL treat the creature medium as the 2.5D painted cutout with Canvas 2D `source-atop` lighting, with the cutout renderer at most 5 KB gzipped and creating no WebGL context, plus one WebP sprite per creature or, where a creature animates, one WebP or AVIF atlas of 8 to 24 frames revealed only inside the lamp aperture (READ-R18). Shader fog and clips are READ-R18 modules, not part of this 5 KB renderer (owner decision D4).

### FRIGHT-R7: Hook-enforced invariants and the rule in force

_User story: As the owner, I want the fright rules checked before code lands, and I want to know which rule is in force, so that a tale cannot exceed its budget by mistake._

1. WHILE the owner has not applied `docs/hook-patches.md` THE SYSTEM SHALL treat the old rule as in force: the `fright-budget` hook blocks a tale JSON write that has more than one shock, a `dread` value outside `[0, 1]`, a `silenceBefore` or `shock.beat` outside `1..N`, or a `full-dark` level without a fright block, and a tale authored in this period SHALL carry at most one scare event at or above `peakThreshold` and at most one legacy `shock`.
2. WHILE the old rule is in force THE SYSTEM SHALL make the `silence-check` hook block a tale JSON write with a run of more than four consecutive beats of `dread` above 0.7 and no `silenceBefore` beat inside the run.
3. THE SYSTEM SHALL make the `reduced-motion-fallback` hook block a stage CSS or JS write that adds an animation, `requestAnimationFrame` loop, vibration, clip or shader loop without a reduced-motion branch.
4. THE SYSTEM SHALL allow a write that fixes or leaves untouched an existing violation and block only violations a write introduces.
5. WHEN the owner has applied `docs/hook-patches.md` THEN THE SYSTEM SHALL make the `fright-budget` and `silence-check` hooks enforce the dread budget (FRIGHT-R8.1 to R8.4) instead of the one-shock rule, with a violating and a compliant fixture for each rule.
6. THE SYSTEM SHALL NOT edit a hook, a hook script, a fixture, a hook test or the hook manifest to get past a block; the first task of this spec is the owner's gate (task 0.1) and no fright task starts before it is recorded as applied or as consciously deferred by the owner.

### FRIGHT-R8: The dread budget

_User story: As the owner, I want fear measured and limited per tale in config, so that it can be as scary as I choose and still be paced._

1. THE SYSTEM SHALL describe a tale's scares as `fright.events[]` of `{ beat, kind, score }`, with `beat` in `1..N`, `kind` one of `sound`, `lamp`, `text`, `creature`, `clip`, `haptic` and `score` an integer in `1..5`.
2. THE SYSTEM SHALL declare per tale a budget `{ peakThreshold, maxPeaks, maxTotalScore, minRecoverySeconds, maxVibrationPulses }`; the starting values (decision D19, 18 Nov 2026, the one table in `docs/decisions.md`) are `peakThreshold` 4, `minRecoverySeconds` 8 and `maxVibrationPulses` 2 for every tale, and `maxPeaks` 3 with `maxTotalScore` 18 for the monster tales (`auta-dodo`, `baby-witch-town`, `dodo-magic-door`, `cheated-death`) against `maxPeaks` 1 with `maxTotalScore` 8 for the others. They are per tale and owner-tunable, and untested until played.
3. THE SYSTEM SHALL count a peak as an event with `score >= peakThreshold` and SHALL require, after each peak, at least `minRecoverySeconds` of reading time and at least 2 beats with no event scoring 2 or more.
4. THE SYSTEM SHALL require no peak in the first 20 percent of the beats and none in the last beat, and SHALL keep the `hikima` beat quiet.
5. THE SYSTEM SHALL fail `verify-tales` and the compiler for a tale whose events exceed its own declared `maxPeaks`, `maxTotalScore`, recovery or quiet-start and quiet-close rules, and for a declared budget looser than the site ceilings in `config/fright.json` (`maxPeaks`, `maxTotalScore` or `maxVibrationPulses` above them, or `peakThreshold` or `minRecoverySeconds` below them; D19).
6. WHEN the reader's session would play an event that breaks the budget (a revisit, a seek or a skip) THEN THE SYSTEM SHALL drop that event rather than queue it, and SHALL count each event at most once per read-through of the tale.
7. THE SYSTEM SHALL carry every number of FRIGHT-R8.2 as per-tale config, not as a constant in code, and SHALL record the tuned values in `docs/decisions.md` after the owner has played the tale.

### FRIGHT-R9: The intensity ladder and max intensity

_User story: As a reader, I want a ladder of fear with a clear top and a limit I can lower, so that I choose how scared to be._

1. THE SYSTEM SHALL offer the levels Gentle (sauƙi), Night (dare), Full Dark (duhu) and Nightmare (tsoro) (id `nightmare`; the Hausa word pending the Hausa reviewer's glance, D15), ordered gentle < night < full-dark < nightmare.
2. THE SYSTEM SHALL cap the highest event score played by level: Gentle 0 (ambient only, no scare event), Night 3, Full Dark 4 and Nightmare 5.
3. THE SYSTEM SHALL compute the effective mode as the lowest of the tale's `fright.level`, the reader setting and the level allowed by the global `maxIntensity`; the starting thresholds (D19) are 0.9 for `nightmare`, 0.5 for Full Dark and 0.2 for Night, owner-tunable, and below 0.2 only Gentle remains.
4. THE SYSTEM SHALL scale each event's played strength by `maxIntensity` and SHALL NOT let the reader raise `maxIntensity` above the value in `config/fright.json`.
5. THE SYSTEM SHALL start the first-ever open on a device at Night (the lower of Night and the tale's own `fright.level`), and from then on SHALL apply each tale's own declared level capped by the reader's global max intensity and the reader's explicit choice if one exists (decision D16, 18 Nov 2026, closes TATSU-SI-24; behaviour in READ-R13). The start level is read from `config/fright.json` `firstRunLevel` (default `night`). While Reduced Motion is on (system preference or setting) the effective mode SHALL be Gentle, on first run and afterwards; the text, the plates and any audio the reader has started remain available.
6. THE SYSTEM SHALL show Nightmare only when the tale declares it and the global `maxIntensity` allows it, and SHALL tell the reader why a level is unavailable.

### FRIGHT-R10: Sound-first design

_User story: As a reader who wears headphones, I want fear to come from sound before pictures, so that the dark feels occupied._

1. WHEN a tale of level `night` or above is about to start THEN THE SYSTEM SHALL show a "Best with headphones" prompt with a sound-on button, and SHALL start no sound until the reader taps it.
2. THE SYSTEM SHALL synthesise, with WebAudio only, a heartbeat that speeds with dread, breath, and footsteps just outside the lamp, and SHALL spatialise footsteps and breath with a panner so they sit toward the unseen threat.
3. THE SYSTEM SHALL hold silences (FRIGHT-R1.2) before each peak and SHALL ramp them in and out without a click.
4. THE SYSTEM SHALL give every peak event a sound component and a non-sound counterpart (lamp, text or still image), so that with sound off the beat is still frightening and still intelligible.
5. THE SYSTEM SHALL keep the sound bed and cues independent of the Spitch narration stream, so that muting the voice keeps the bed and muting the bed keeps the voice.
6. THE SYSTEM SHALL provide a separate switch for sound and for vibration and SHALL remember them.

### FRIGHT-R11: Haptics

_User story: As a reader on a phone, I want an optional buzz on the worst moment and never a surprise buzz, so that I can opt in._

1. THE SYSTEM SHALL call `navigator.vibrate` only on a peak event (score at least `peakThreshold`), only when the reader has turned vibration on, only at reader setting `fulldark` or `nightmare`, and never when reduced motion or Gentle is active.
2. THE SYSTEM SHALL limit vibration to `maxVibrationPulses` per tale, 2 by default, and each pulse SHALL be at most 400 ms.
3. THE SYSTEM SHALL leave vibration off until the reader switches it on and SHALL hide the vibration switch where `navigator.vibrate` is missing (for example iOS Safari).
4. THE SYSTEM SHALL fire no vibration on revisit, seek or skip of a beat whose event has already played.

### FRIGHT-R12: The lamp and the words under threat

_User story: As a reader, I want the light and the text themselves to fail as the threat comes, so that the dark is felt, not only heard._

1. WHILE the effective mode is `fulldark` or `nightmare` and reduced motion is off THE SYSTEM SHALL flicker the lamp, shrink its aperture as `--creep` or `dread[i]` rises, and, at a `lamp` event of score 4 or more, put it out for at most `lampOutMs` (default 2500) before it relights.
2. THE SYSTEM SHALL never leave the reader without light: the lamp relights on the reader's tap or key press at once, a visible "Light the lamp" control of at least 44x44 px is present while it is out, and the plate keeps a minimum ambient floor so the art is never fully black.
3. THE SYSTEM SHALL fade, or visually drop to a placeholder, the words of the current line as the threat nears, at most `maxDroppedWords` (default 3) words per beat and only at `dread[i]` of at least 0.7, and SHALL leave every word in the DOM, readable by assistive technology and restorable by a tap.
4. THE SYSTEM SHALL keep text always available: a "Show text" control restores the beat's full line at any time, and the receded state never applies in Gentle or under reduced motion.
5. THE SYSTEM SHALL keep every flicker and lamp-out within FRIGHT-R5.3 (under three flashes per second) at any contrast.
