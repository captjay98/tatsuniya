# Steering: Fright, Motion & Safety Rules

## What We Do Not Do
- **No gore.** Fear comes from what is outside the *fitila* lamp aperture, creeping silhouettes (`--creep`), WebAudio tension, and held silence — never graphic violence.
- **At most one shock per tale.** A monster tale may declare at most one shock (`fright.shock.once === true`). Trickster and wisdom tales have `shock: null`.
- **Never autoplay sound.** No audio node may start before the user's first tap or click. The story must be 100% intelligible with sound off.
- **Always provide a Gentle path.** `Gentle (sauƙi)` widens the lamp, disables timers, disables creeping threat motion, and disables shock/vibration.
- **Reduced Motion is mandatory.** Both `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]` must zero spatial camera drift, creeping silhouettes, and flashes. Any flash must stay well under 3 flashes per second (WCAG 2.3.1).
- **Interactive modules never block the story.** Any interactive climax (such as `seven-stones` on Story 86) must include a visible `Skip to story` button (`>= 44x44px`).

## Default Lighting & Token Contract
- Each tale's `fright.level` (`full-dark` -> `fulldark`, `night` -> `night`, `gentle` -> `gentle`) sets the initial stage lighting on load unless Reduced Motion is active.
- The six CSS tokens `--soot`, `--lamp`, `--lx`, `--ly`, `--creep`, and `--dawn` are defined once in `:root`.
