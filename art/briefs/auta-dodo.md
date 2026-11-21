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

### Render log (API proof renders, 21 Nov 2026 23:44 UTC)

Run by the owner's session with `scripts/render-plate.mjs` from the commands in the D29 addendum of `docs/decisions.md`; I verified the files and the cache, not the exact prompt text. One attempt each. Terms for both: Gemini API Additional Terms (read 21 Nov 2026): Google claims no ownership, outputs are not exclusive; the owner approved commercial use on 22 Nov 2026 (D29); AI-assisted art; not yet reviewed by a Hausa reader.

- **Plate, scene `lair`.** Tool and model: `scripts/render-plate.mjs`, `gemini-nano-banana-2.1`, Gemini API. Date from the cache: 2026-11-21T23:44:27Z. File: `build/art-scratch/auta-dodo/lair/lair-plate.png`, 1,400,025 bytes, 1376x768, sha256 `17e0fc84ff6fd7c7ff96cdf0a2ce881d503f3eebf7789034899287a1627a8413`, cost $0.0508. The scene is empty (no creature).
- **Cutout, scene `lair`.** Same tool and model. Date: 2026-11-21T23:44:38Z. File: `build/art-scratch/auta-dodo/lair/lair-creature.png`, 834,023 bytes, 1376x768 RGBA, sha256 `cdc0b544c25563c4f27bc8a828d33b81e82aeb694e73eae064d810809ae88fbb`, cost $0.0419, 87.1 % transparent. Note for the reviewer: the creature has branching stag-like antlers, not horns.

## Creature `dodo` (production prompt, 22 Nov 2026)

Why this block exists: the first API cutout (21 Nov, render log above) asked for a "horned" creature and came back with branching stag-like antlers. A stag shape is not the brief and may not belong to a Dodo, so the prompt now names the horns and rules the antlers out. The Hausa reader still approves the final shape; "horned" comes from the mock and this brief, not from a quoted line of the source text.

- **Prompt (cutout):** The Dodo of the Hausa folk-tale Auta da Dodo: a towering giant ogre shape, tall and heavy, stooping forward, a solid near-black silhouette with two faint ember amber eyes, never a clear face, no gore. On its head a pair of heavy, thick, smoothly curved bull or ram horns sweeping outward and forward from the skull, each a single unbranched curve tapering to a point. No antlers, no branching, no tines, nothing stag-like, deer-like or tree-like. Hand-painted gouache or woodcut warmth.
- **Negative prompt:** deer antlers, stag antlers, branching antlers, tines, tree-like or branch-like horns, photoreal, 3D render, cartoon, anime, gore, blood, a clear face, text, watermark, a real person.
- **Run (owner's shell, key loaded; writes a new file and does not overwrite the antlered one):**

```
set -a; . ./.env; set +a
node scripts/render-plate.mjs --tale auta-dodo --scene lair --kind cutout --out build/art-scratch/auta-dodo/lair/lair-creature-horns.png --prompt "The Dodo of the Hausa folk-tale Auta da Dodo: a towering giant ogre shape, tall and heavy, stooping forward, a solid near-black silhouette with two faint ember amber eyes, never a clear face, no gore. On its head a pair of heavy, thick, smoothly curved bull or ram horns sweeping outward and forward from the skull, each a single unbranched curve tapering to a point. No antlers, no branching, no tines, nothing stag-like, deer-like or tree-like. Hand-painted gouache or woodcut warmth" --negative "deer antlers, stag antlers, branching antlers, tines, tree-like or branch-like horns, photoreal, 3D render, cartoon, anime, gore, blood, a clear face, text, watermark, a real person"
```

- **Check before it counts:** the horns are single curves (no branches), the eyes are the only light, the edge is clean on a light and a dark background, and the Hausa reader accepts the shape. Record the result in the render log; if antlers come back, change the prompt and say so here.

