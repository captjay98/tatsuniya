---
inclusion: manual
---
# Art direction: soot and lamp

Include this file (`#art-direction`) when writing or reviewing a plate brief.

- Look: hand-painted gouache or woodcut warmth, ember amber on near-black soot. Not photoreal, not glossy, not cartoon. The palette follows the `:root` tokens of the reader (`--soot`, `--lamp`, `--dawn`).
- Format: wide 16:9 (1376x768 today). Keep the lower third dark and quiet so the caption stays legible.
- Threats are silhouettes and eyes in the dark, never gore, never a clear face. The monster is revealed by the lamp, not by the painting. A creature's shape follows its tale, not stock monster imagery: name the shape in the prompt and rule out the look you do not want in the negative prompt (the first Dodo cutout came back with branching deer antlers; the brief now asks for heavy curved bull or ram horns on a towering ogre shape), and the Hausa reader approves the shape. `baby-witch-town` acts are never drawn (see `fright-and-safety`).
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
