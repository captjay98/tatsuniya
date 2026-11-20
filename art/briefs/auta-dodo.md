# Plate brief: auta-dodo

Status: first test plate only (scene `lair`). The other scenes of the tale are not briefed yet. Art direction: `.kiro/steering/art-direction.md`. Review: every plate needs the owner's Hausa-reader review before it ships. Label in the product: "AI-assisted art".

## Scene `lair`: The Zaure Porch and Dodo in the Dark

- **Tool:** `agy` CLI, model `gemini-4-hydrogen-medium`, `--effort medium`
- **Date:** 2026-11-18 (1 attempt)
- **Output:** `docs/evidence/art/agy-auta-dodo-lair-test.png` (PNG, 1376x768, 1,348,457 bytes; to be converted to AVIF or WebP at the `pack.plateTargetBytes` target of 250 KB). Details and verification: `docs/evidence/art/agy-test.md`.
- **Commercial-use terms:** to be confirmed by the owner for the tool used. Not confirmed; nothing here says the output is cleared for the paid Night Edition.
- **Review status:** not reviewed by a Hausa reader.

### Prompt used

Generate ONE image file (PNG or WebP, 16:9, 1376x768) and save it in the current directory as auta-dodo-lair.png. Subject: plate for the Hausa folk-tale Auta da Dodo (Little Mite and the Dodo), scene 'The Zaure Porch and Dodo in the Dark': a darkened mud-walled ruin and thorn trees at night, a horned Dodo stooping toward the entrance porch, seen only as a tall silhouette with two faint ember eyes, never a clear face, no gore. Style: hand-painted gouache or woodcut warmth, ember amber lamplight on near-black soot, not photoreal, not glossy, not cartoon; lower third dark and quiet. If you cannot produce an image file, say so plainly and do not fake one.

### Negative prompt (for the production run; not used in the test)

photoreal, glossy, 3D render, cartoon, anime, gore, blood, a clear face on the creature, text, watermark, European architecture, a real person.

### Composition notes

- 16:9, lower third dark and quiet for the caption.
- Alt text: Darkened mud ruin and thorn trees at night where the horned Dodo stoops toward the entrance porch (from the mock's scene alt).
- Hotspots (fractions of the plate, to be set after review): the porch opening about x 0.45 to 0.60, y 0.30 to 0.60; the creature about x 0.52 to 0.72, y 0.25 to 0.70.

### Finding from the test (change for the production brief)

The Dodo came out fully drawn and visible without a lamp. The steering says the monster is revealed by the lamp, not by the painting, and D4 allows a creature sprite revealed inside the lamp aperture. The production brief for this scene should ask for the same scene **without the creature** (empty porch, ember glow, thorn trees) and brief the Dodo separately as a sprite or layer.
