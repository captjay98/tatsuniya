---
inclusion: fileMatch
fileMatchPattern: ["mocks/theater/**", "src/reader/**", "src/routes/**"]
---
# Domain: the reader engine

## Layers (all ids are in the stage contract)
- `#stage-viewport` holds `#parallax-rig`, which holds `#plane-bg` (the painted plate in `#stage-art`, with `#stage-art-next` for crossfades), `#plane-mid` (the threat silhouette `#dodo-threat-plane`) and `#hotspot-plane`. Beside the rig: `#shadow-canvas` (embers and smoke), `#plane-fg` (the foreground frame), `#fitila-veil` (the lamp aperture) and `#stage-cue` (a live text cue for assistive tech).
- HUD: `#stage-hud`, the caption stack, `#stones-bar` (Seven Stones), `#steps` and the bottom bar (`#btn-prev`, `#btn-play`, `#btn-next`, `#btn-source`, `#btn-settings`, `#btn-more`).
- Dialogs: ritual, source, settings, share, packet and report (`<dialog>`); popovers: `#more-popover` and `#note-popover`.

## State and tokens
- `html[data-fright]` is `gentle`, `night`, `fulldark` or `nightmare` (D15). A tale's `fright.level` `full-dark` maps to `fulldark`; `nightmare` stays `nightmare`. `nightmare` uses the same six tokens as `fulldark`; what it adds is the score cap 5 (FRIGHT-R9.2), not a new token. `html[data-reduced-motion]` is `true` or `false`.
- `--soot` is the background, `--lamp` the lamp colour, `--lx` and `--ly` the lamp position, `--creep` how far the threat has crept, `--dawn` the closing light. The root also has `--dark` and `--flame`.

## Behaviour
- Camera: consecutive beats pan and zoom one plate through `artFocus` (`[x, y]` as fractions of the plate) and `artZoom`. Only compositor properties (transform, opacity) animate.
- The lamp follows the pointer or touch. In full-dark the threat plane is shown only inside the aperture (`data-lit`), and it creeps while unlit.
- Sound is a synthesised WebAudio bed. Nothing starts before the first tap, and the tale is complete with sound off. The lamp follows the narrator's voice level through an analyser node (`ensureVoiceGraph` in `motion-theater.js`), which writes the `--voice-glow` property each frame.
- Seven Stones is always skippable (`Skip to story`, at least 44 px). Gentle mode removes timers and the shock.
- Reduced motion (the media query or the in-app switch) forces gentle behaviour: no camera drift, no creeping, no flash.
- Engine files today: `tatsuniya-shadows.js` (canvas atmosphere), `tatsuniya-audio.js` (sound bed), `motion-theater.js` (state, beats, dialogs).

## Rules
- The engine never builds the stage markup from React. It receives the mounted element and a tale object, and returns a dispose function.
- Hotspot pins are positioned in plate coordinates inside the rig so they stay anchored while the plate pans and zooms.
