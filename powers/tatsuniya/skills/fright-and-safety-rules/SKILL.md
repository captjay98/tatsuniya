---
name: "fright-and-safety-rules"
description: "Apply Tatsuniya's fright, motion and content-safety rules to a tale, a scene, an animation or a plate: no gore, a per-tale dread budget, Gentle path, reduced motion, no autoplay sound, skippable interactives. Use when designing or reviewing anything that frightens, moves, flashes or plays sound."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository. Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Fright and safety rules

- No gore. Fear comes from what the lamp aperture does not light, creeping silhouettes (`--creep`), synthesised sound tension and held silence. Threats are silhouettes and eyes, never a clear face.
- A per-tale dread budget of scored scare events (`docs/decisions.md` D5; until the owner runs `TATSU_OWNER_EDIT=1 bash scripts/owner-apply-patches.sh --apply` the hooks still enforce the old rule: `fright.shock.once === true`, at most one shock); trickster and wisdom tales have none. A run of more than 4 beats above dread 0.7 needs a `silenceBefore` in it. `dread.length` equals the beat count.
- Four levels (D15): `gentle` (sauƙi), `night` (dare), `full-dark` (duhu), `nightmare` (tsoro; label "Nightmare (tsoro)"). Score caps 0 / 3 / 4 / 5; Nightmare only where the tale declares it and the reader's max intensity allows; Gentle and Reduced Motion switch it off. First run opens at Night (D16); each tale's own level applies afterwards.
- Starting dread budget (D19): `peakThreshold` 4, `minRecoverySeconds` 8, at most 2 vibration pulses; monster tales `maxPeaks` 3 and `maxTotalScore` 18, other tales 1 and 8. Source of truth: the table in `docs/decisions.md`.
- Never start audio before the user's first tap; the tale is complete with sound off.
- Always offer a Gentle path: wider lamp, no timers, no creeping, no shock, no vibration.
- Reduced motion is mandatory through both `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]`: no camera drift, creeping or flash. No flash faster than 3 per second (WCAG 2.3.1).
- An interactive climax (Seven Stones) never blocks the story: a visible "Skip to story" of at least 44x44 px.
- `baby-witch-town`: the throat-cutting, the eyes in the milk and the boiled daughter are told through darkness, sound and narration only, never drawn, silhouetted or hotspotted.
- Show plain content notes (killing, beating, death) before a tale starts; do not print age brackets as safety claims. The product is adults first.
- Every control at least 44x44 px, text at least 12 px, WCAG AA contrast, 360x800 with no horizontal scroll.
