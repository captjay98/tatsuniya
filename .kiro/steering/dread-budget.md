---
inclusion: fileMatch
fileMatchPattern: ["public/data/tales/**", "corpus/**", "src/fright/**", "src/audio/**", "src/reader/**", "src/routes/**", "mocks/theater/**", "config/**"]
---
# Steering: Dread budget, intensity ladder and sound

Detail for `fright-and-safety.md` (split out 20 Nov 2026 so the always-on file stays short). The never-bend rules stay there; this file is the model they use. The table in `docs/decisions.md` (D19) is the source of the numbers.

## Dread budget (per tale, configurable)
A tale declares scored **scare events**; the budget is checked by the compiler and the fright-engine.
- **Scare event:** a beat, a kind (`sound`, `lamp`, `text`, `creature`, `clip`, `haptic`) and a **score from 1 to 5** (1 unease, 2 tension, 3 strong fear, 4 peak, 5 maximum peak).
- **Peak:** an event with score at or above `peakThreshold`.
- **Recovery silence:** after a peak, at least `minRecoverySeconds` with no event scoring 2 or more, and at least 2 beats.
- **Limits:** `maxPeaks` (number of peaks), `maxTotalScore` (sum of all scores), a quiet start (no peak in the first 20 percent) and a quiet close (no peak in the last beat; the `hikima` is quiet).
- **Global:** a `maxIntensity` setting (0 to 1, default 1) scales scores and can switch Nightmare off; it overrides any tale.
- All of the above are per-tale config clamped by the global setting. The compiler and `verify-tales` fail a tale that exceeds its own declared budget.

Owner-tunable starting values (decision D19, 18 Nov 2026; the owner tunes after playing, FRIGHT 3.5):

| Key | Monster tales (`auta-dodo`, `baby-witch-town`, `dodo-magic-door`, `cheated-death`) | Other tales |
|---|---|---|
| `peakThreshold` | 4 | 4 |
| `maxPeaks` | 3 | 1 |
| `maxTotalScore` | 18 | 8 |
| `minRecoverySeconds` | 8 | 8 |
| vibration pulses | at most 2 | at most 2 |
| `maxIntensity` (global) | 1 | 1 |

## Intensity ladder
Gentle (sauƙi), Night (dare), Full Dark (duhu), Nightmare (tsoro). Ids `gentle`, `night`, `full-dark` (reader setting `fulldark`), `nightmare` (decision D15, 18 Nov 2026). The Hausa word `tsoro` (fear, dread) is pending the Hausa reviewer's glance and does not block; the id `nightmare` does not change if the Hausa label does. First-ever open on a device starts at Night (or the tale's level if lower); afterwards each tale's own `fright.level` applies, capped by the global `maxIntensity`; Reduced Motion forces Gentle (D16, closes SI-24). Nightmare can be turned off by `maxIntensity` or `topLevelEnabled`.

## Sound first
Fear is made by sound before pictures: heartbeat that rises with threat, breath, footsteps just outside the lamp, spatialised audio (panned toward the unseen threat), held silences before a peak, and a "best with headphones" prompt before a night tale. Optional phone vibration on a peak, never in Gentle or Reduced Motion, at most 2 pulses per tale. All of it is WebAudio synthesis plus the narration voice. Sound starts only after the first gesture.

## Light and text
The lamp flickers, shrinks and dies as the threat nears; words fade or drop as it comes close. Text stays available (tap to reveal) and complete; the tale works with sound off.
