# cheated-death/s7 re-render (3 Dec 2026)

- Tool: MAI-Image-2.7 (Azure), one call, 1344x768, HTTP 200. Date: 2026-12-03T16:08:16Z (shell `date` 17:06 WAT). Script: `art/tools/mai-cd-s7.mjs`.
- Post: PNG resized to 1376x768 (about 2% horizontal stretch; the model returns 1344 wide, so there was nothing to crop), cwebp q62, avifenc q40 s4.
- Supersedes: the committed s7 file, which was a 14-thumbnail contact sheet (old sizes: s7.webp 76306 B, s7.avif 51619 B).
- New files: `public/art/cheated-death/s7.avif` 25264 B (sha256 1281e06dc9010785367040f48c34101f568d17078ad987bc56ab1ccdee0c22a4), `s7.webp` 38636 B (sha256 aaa0fedaffc2e0ce447f22eacbddef6fee28cb3933250c9450f7c4525b660fc5). Budget: plateTargetBytes 250000 in config/pack.json, cap 240000 used; both under.
- Terms: Commercial-use terms NOT confirmed. AI-assisted; no Hausa reader has reviewed this plate (agent-checked by eye only).
- Cutout: no s7-creature file ships in public/art/cheated-death/ and the tale JSON scene s7 has `layers: []`. Nothing to composite; the composite is the plate itself: `docs/drafts/cheated-death-s7-3dec-composite.jpg` (decoded from the shipped AVIF).

## Prompt (verbatim)

One single full-frame painting, a wide view of an open dusty square at the very first grey hint of dawn in a 1913 Northern Nigerian Hausa town. Behind the square at the right stands a large carved wooden double door set in a thick plastered mud-brick wall of a council compound (fada), with low flat-roofed cracked mud-brick walls around the square. The ground in front is smooth, bare, empty swept earth, with no marks. A thin dull ember-amber band of dawn lies low on the horizon under an almost black sky. No person, no animal, no horse, no figure, no creature. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No grid, no collage, no contact sheet, no multiple panels, no borders, no cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture.",

## What the model added that the prompt did not ask for

- A lit clay oil-lamp (fitila) on a stepped plinth by the door. The prompt only allowed it as a light source.
- Carved geometric relief and a pointed-arch frame round the door, studded door panels, a stepped wall in the right foreground.
- Oil-paint brushwork look rather than photographic grain.
- The dawn band is an ember-orange line low on the left horizon, not at the door.
- No person, animal, text, grid or panel borders. Ground is smooth and empty. The relief and pointed arch read Hausa-like but are unverified (PL-7); the Hausa reader must check them.

## Alt text

The current alt in the tale JSON still fits. Optional replacement: "An empty dusty square before a large carved double door in a mud-brick wall, a small clay lamp burning on a step beside it and a thin amber line of dawn on the far horizon."
