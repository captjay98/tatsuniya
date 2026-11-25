---
inclusion: manual
---
# Art direction: soot and lamp

Include this file (`#art-direction`) when writing or reviewing a plate brief.

- Look (D41 — Blood & Ash Northern Folk-Horror): visceral folk-horror dread inspired by Francisco Goya's Black Paintings, dark scratchboard woodcut engraving, and stark chiaroscuro etching. Heavy suffocating shadows, cracked soot-stained clay walls, abyssal void blacks (`#030304`), cold ash bone (`#e2dcd2`), dried blood-ember reds (`#a61e17`), and faint dying tallow light (`#c87d32`). Zero cozy warmth, zero storybook gouache, zero gloss, zero cartoon, zero photorealism.
- Format: wide 16:9 (1376x768 today). Keep the lower quarter pitch-dark and quiet so typography cuts cleanly.
- Threats & Monsters (D41): terrifying, uncanny, towering folk-horror presence — NEVER flat grey paper-blob cutouts and NEVER cheap gore. A creature's shape follows its tale with gnarled horn/bark/bone/sinew texture, oppressive scale stooping under doorways or looming in bush darkness, long crooked fingers gripping clay frames, and its face swallowed in deep hollow shadow save for two tiny, unblinking pale-ash pinpoint eyes (and the faintest glint of teeth in the dark) revealed inside the trembling lamp edge. For Dodo: heavy scarred black ram horns scraping the mud arch, never branching deer antlers. `baby-witch-town` acts are never drawn (see `fright-and-safety`).
- Gentle / Dusk trickster tales (`gizo-greedy-birds`, `lion-leopard`): keep the same dark-ink scratchboard woodcut engraving lineage (charred dusk ink and amber-ash sky, never bright cartoon) while staying free of nightmare creature terror.
- Hausa places and people are drawn with care: compound architecture, dress and objects that fit the tale and its period. No caricature. Every plate must be reviewed by a Hausa reader (the owner) before it ships.
- Each scene yields: a prompt, a negative prompt, composition notes, alt text, and suggested hotspots as fractions of the plate.
- Never depict a real, identifiable person.

## Scene rule (D3)
- One scene per location or dread shift, not per paragraph. Guideline 5 to 9 scenes per tale; monster tales more. This replaces the earlier "4 to 7" and "3 to 5". A tale is not forced to reuse a plate across a change of place.
- Pack size is a configured budget, not a hard-coded cap: `pack.maxBytes` default 8 MB per tale pack, `pack.plateTargetBytes` default 250 KB per plate (AVIF or WebP). Both are owner-tunable; the compiler and quality gate enforce the configured numbers.

## Animation allowance (D4)
Allowed: (a) multi-plane parallax layers; (b) creature sprite or frame sequences (WebP or AVIF atlas, 8 to 24 frames) revealed only inside the lamp aperture; (c) Canvas, WebGL or shader fog, flicker, embers and soot dissolve; (d) short looping WebM or AV1 clips (configured maximum bytes; proposal: at most 2 per monster tale, 1 MB each, none on trickster tales), lazy-loaded inside the pack, composited through the lamp mask, independent of narration speed and Loop line, poster frame for Reduced Motion, disabled in Gentle; (e) one interactive moment per tale where it serves the tale (Seven Stones is the model).
What the old exclusions protected, and how it is kept: pack size (clips are few, short, byte-budgeted, lazy); lamp discovery (clips are masked by the lamp, so you still sweep to find them); playback speed and Loop line (clips are decoupled from narration); performance and thermals (no full 3D; reader JS stays within 200 KB gzipped, so shader and clip code is small or lazy); Reduced Motion, the flash limit and Gentle (unchanged).

## Generation workflow (D11, D28, D29)
- Primary tool: `node scripts/render-plate.mjs` calling **`models/gemini-nano-banana-2.1`** via `GEMINI_API_KEY` (one image at a time, SHA-256 prompt cache, `--max-usd` cap, stopping cleanly on `402`/`429`), plus `magick` flat-backdrop alpha extraction for transparent creature cutouts (`~40–60` scenes / `~55–80` images across the 7 launch tales; reuse creature cutouts across tales such as `dodo` in `auta-dodo` & `dodo-magic-door`).
- Fallback tool (if `GEMINI_API_KEY` is unavailable): `agy` CLI (`--model gemini-4-hydrogen-high --effort high --print-timeout 300s --mode accept-edits`), testing ONE plate first in `docs/evidence/art/`.
- Briefs live in `art/briefs/<tale-id>.md`: tool/model, prompt, date and commercial-use terms (`AI-assisted art`; owner review required).
- Plates are labelled AI-assisted in the product. Every plate gets the owner's Hausa-reader review before it ships.
- Orca CLI can monitor owner-started parallel plate terminals, and its embedded browser does visual checks (see `design-quality`).
- Mock code is PORTED into the app, never regenerated (see `design-quality`).
