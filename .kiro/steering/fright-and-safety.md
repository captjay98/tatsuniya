---
inclusion: always
---
# Steering: Fright, Motion & Safety Rules

Rule in force from owner decision D5 (17 Nov 2026, `docs/decisions.md`): "as scary as possible", configurable. The one-shock-per-tale cap is replaced by a per-tale **dread budget**. The scoring model, the starting values, the intensity ladder (Gentle, Night, Full Dark, Nightmare) and the sound design live in `dread-budget.md`, which loads when you touch tale data, fright code, audio or the reader. The `fright-budget` and `silence-check` hooks enforce the dread-budget rules (owner patch 6, applied 18 Nov 2026, `docs/hook-patches.md`). Do not edit a hook, a hook script, a fixture or a test to get past a block.

**Why the limits are the owner's choice.** The Kiroween rules contain no content restriction beyond a generic ban on inappropriate content. Every numeric limit is an owner decision, tunable in config, not a rule of the contest.

## Kept rules (not loosened)
- **Never autoplay sound.** No audio node starts before the user's first tap or click (browsers block it anyway). The story is 100% intelligible with sound off.
- **Flash limit.** Any flash stays under 3 per second (WCAG 2.3.1). This is seizure safety and is not configurable upward.
- **Always provide Gentle.** `Gentle (sauƙi)` widens the lamp, disables timers, creeping threat motion, peaks, vibration and Nightmare.
- **Reduced Motion is mandatory.** `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]` zero camera drift, creeping silhouettes, flicker, clips (poster frame shown) and vibration. Reduced Motion forces Gentle (D16).
- **Content notes before a tale.** Killing, beating and death flags are shown as plain content notes before the tale starts, not as age brackets (`cultural-respect-and-content-safety`).
- **Interactive moments never block the story.** A visible `Skip to story` button (at least 44x44 px) is always present.
- **No copyrighted music.** Sound is synthesised WebAudio plus the narration voice only, in the app and in the video.
- **Staging of `baby-witch-town`.** The throat-cutting of the witch's daughters, the eyes in the milk and the boiled daughter are told through darkness, sound and narration only; never drawn in a plate, silhouette, clip, sprite or hotspot (`FRIGHT-R6.1`, TATSU-SI-37, SI-41). It is scarier unseen, and a Hausa tale of child-killing is not turned into spectacle by a foreign-looking painter. `docs/interfaces.md` section 10 lists a `baby-witch-staging` hook that is not built yet; until it is, `verify-tales` and the reviewer carry this rule.
- **Tokens.** The six CSS tokens `--soot`, `--lamp`, `--lx`, `--ly`, `--creep` and `--dawn` are defined once in `:root` and serve all four levels; `html[data-fright="nightmare"]` reuses them and adds none.
