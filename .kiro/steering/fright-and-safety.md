---
inclusion: always
---
# Steering: Fright, Motion & Safety Rules

Rule in force from owner decision D5 (17 Nov 2026, `docs/decisions.md`): "as scary as possible", configurable. The one-shock-per-tale cap is replaced by a per-tale **dread budget**.

**Hook status (read this first).** The `fright-budget` and `silence-check` hooks still enforce the OLD one-shock rule. Hooks are owner-only. They remain in force, and will block a dread-budget tale with more than one shock, until the owner applies the replacement in `docs/hook-patches.md`. Do not edit a hook, a hook script, a fixture or a test to get past a block; say that the owner patch is pending, and keep the tale config inside the old rule until it is applied.

**Why the limits are the owner's choice.** The Kiroween rules contain no content restriction beyond a generic ban on inappropriate content. Every numeric limit below is therefore an owner decision, tunable in config, not a rule of the contest.

## Kept rules (not loosened)
- **Never autoplay sound.** No audio node starts before the user's first tap or click (browsers block it anyway). The story is 100% intelligible with sound off.
- **Flash limit.** Any flash stays under 3 per second (WCAG 2.3.1). This is seizure safety and is not configurable upward.
- **Always provide Gentle.** `Gentle (sauƙi)` widens the lamp, disables timers, creeping threat motion, peaks, vibration and Nightmare.
- **Reduced Motion is mandatory.** `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]` zero camera drift, creeping silhouettes, flicker, clips (poster frame shown) and vibration.
- **Content notes before a tale.** Killing, beating and death flags are shown as plain content notes before the tale starts, not as age brackets (`cultural-respect-and-content-safety`).
- **Interactive moments never block the story.** A visible `Skip to story` button (`>= 44x44px`) is always present.
- **No copyrighted music.** Sound is synthesised WebAudio plus the narration voice only, in the app and in the video.
- **Staging of `baby-witch-town`.** The throat-cutting of the witch's daughters, the eyes in the milk and the boiled daughter are told through darkness, sound and narration only; never drawn in a plate, silhouette, clip or hotspot (`FRIGHT-R6.1`, TATSU-SI-37, SI-41). Two reasons, both kept: it is scarier unseen, and it is a cultural-respect choice: a Hausa tale of child-killing is not turned into spectacle by a foreign-looking painter. A clip or sprite never shows these acts either.

## Dread budget (per tale, configurable)
A tale declares scored **scare events**; the budget is checked by the compiler and the fright-engine.
- **Scare event:** a beat, a kind (`sound`, `lamp`, `text`, `creature`, `clip`, `haptic`) and a **score from 1 to 5** (1 unease, 2 tension, 3 strong fear, 4 peak, 5 maximum peak).
- **Peak:** an event with score at or above `peakThreshold`.
- **Recovery silence:** after a peak, at least `minRecoverySeconds` with no event scoring 2 or more, and at least 2 beats.
- **Limits:** `maxPeaks` (number of peaks), `maxTotalScore` (sum of all scores), a quiet start (no peak in the first 20 percent) and a quiet close (no peak in the last beat; the `hikima` is quiet).
- **Global:** a `maxIntensity` setting (0 to 1, default 1) scales scores and can switch Nightmare off; it overrides any tale.
- All of the above are per-tale config clamped by the global setting. The compiler and `verify-tales` fail a tale that exceeds its own declared budget.

Owner-tunable starting values (decision D19, 18 Nov 2026, the table in `docs/decisions.md` is the source; the owner tunes after playing, FRIGHT 3.5):

| Key | Monster tales (`auta-dodo`, `baby-witch-town`, `dodo-magic-door`, `cheated-death`) | Other tales |
|---|---|---|
| `peakThreshold` | 4 | 4 |
| `maxPeaks` | 3 | 1 |
| `maxTotalScore` | 18 | 8 |
| `minRecoverySeconds` | 8 | 8 |
| vibration pulses | at most 2 | at most 2 |
| `maxIntensity` (global) | 1 | 1 |

## Intensity ladder
Gentle (sauƙi), Night (dare), Full Dark (duhu), Nightmare (tsoro). Ids `gentle`, `night`, `full-dark` (reader setting `fulldark`), `nightmare` (decision D15, 18 Nov 2026). The Hausa word `tsoro` (fear, dread) is pending the Hausa reviewer's glance and does not block; the id `nightmare` does not change if the Hausa label does. First-ever open on a device starts at Night (or the tale's level if lower); afterwards each tale's own `fright.level` applies, capped by the global `maxIntensity`; Reduced Motion forces Gentle (decision D16, closes SI-24). Nightmare can be turned off by `maxIntensity` or `topLevelEnabled`.

## Sound first
Fear is made by sound before pictures: heartbeat that rises with threat, breath, footsteps just outside the lamp, spatialised audio (panned toward the unseen threat), held silences before a peak, and a "best with headphones" prompt before a night tale. Optional phone vibration on a peak, never in Gentle or Reduced Motion, at most 2 pulses per tale. All of it is WebAudio synthesis plus the narration voice. Sound starts only after the first gesture.

## Light and text
The lamp flickers, shrinks and dies as the threat nears; words fade or drop as it comes close. Text stays available (tap to reveal) and complete; the tale works with sound off.

## Staging rules for the darkest tales
- A tale's content flags are shown as content notes before the tale starts. See `cultural-respect-and-content-safety`.
- `docs/interfaces.md` section 10 lists a `baby-witch-staging` hook that is not built yet. Until it is, `verify-tales` and the reviewer carry this rule.

## Default Lighting & Token Contract
- The six CSS tokens `--soot`, `--lamp`, `--lx`, `--ly`, `--creep`, and `--dawn` are defined once in `:root`. They serve all four levels; `html[data-fright="nightmare"]` (D15) reuses them and adds no token.
