# Plate brief: baby-witch-town

Status: scene briefs written 25 Nov 2026 (date from the audit step's `date -u`, Wed Nov 25 13:06:57 UTC 2026; I have no shell and did not re-run it). Not rendered. No tool has been run for this tale, so tool, model and commercial-use terms are blank. Render-plates is on the owner's art-direction hold (D41 overhaul): prompts below follow the D41 look in `.kiro/steering/art-direction.md` and must be re-read against it before any render. Label in the product: "AI-assisted art".

Source: Rattray, *Hausa Folk-Lore* (1913), vol 1, no. 8, "The Baby Who Outwitted the Witch and Built the First Walled Town" (HA pp. 162-184, 12 paragraphs, 45 beats in `public/data/tales/baby-witch-town.json`; the transcript is agent-checked, not human-proofread). Content notes: killing, beating, death. Dread level in the tale file: full-dark; fright block not yet written.

Beat ranges are given by printed page (each beat's own `sourcePage`). Re-derive the exact beat numbers from the compiled JSON before wiring `sceneId`; I could not list all 45 beat boundaries and do not invent them.

## Staging rule (never relaxed, any intensity level)

The acts of the tale are told through darkness, sound and narration only (`fright-and-safety`, FRIGHT-R6.1, TATSU-SI-37, SI-41). They are never drawn, silhouetted, hinted by a prop, clipped or hotspotted, and no prompt, alt text, label, note or file name may name them. It is scarier unseen, and a Hausa tale of child-killing is not turned into spectacle by a foreign-looking painter. `node scripts/verify-tales.mjs` enforces it for this slug (the `staging` check).

A plate may show: places (the bush, a town gate and wall, a compound at night, a doorway, a dark room seen from the doorway), dust, trees, the dark, objects that do not carry the act, the lamp.
A plate must not show: any person or figure in an act, any wound, blood, weapon, any vessel with contents, milk, a boiling pot, a body or a part of one, a face.
Cooking and water vessels appear only empty and upside down or out of frame. The three staged beats (throats, eyes in the milk, the boiled daughter) get plates that show only the dark, a doorway, the lamp edge or a cold empty hearth. No plate may be the "answer" to those beats.

## Creature `witch`

- Shape: none drawn. No sprite, atlas, cutout or clip. The witch is a presence in sound and narration. Where a plate needs her, at most a thrown shadow on a mud wall or a very small far figure at the lamp's edge, back turned, no face, not in an act. If a later task wants a sprite, the owner decides and this brief is amended first.
- Her disguises in the tale (a magaria tree, a Fulani woman with milk, a whirlwind) are shown only as the place: a lone tree, an empty road, a dust-whirl. Never the woman with milk.

## Common style block (prepend to every prompt)

D41 Blood & Ash Northern Folk-Horror: dark scratchboard woodcut engraving, stark chiaroscuro etching, in the lineage of Goya's Black Paintings. Heavy suffocating shadow, cracked soot-stained mud walls, abyssal near-black `#030304`, cold ash bone `#e2dcd2`, faint dying tallow light `#c87d32`, dried ember red `#a61e17` used sparingly. 16:9, 1376x768. Lower quarter pitch-dark and quiet for the caption. No people in the foreground.

## Common negative prompt

people in an act, any figure with a visible face, blood, wounds, severed anything, weapon, knife, cooking pot with contents, bowl or calabash with liquid, milk, bones, corpse, gore, photoreal, glossy, cartoon, anime, storybook gouache, cozy warmth, European or Southwest adobe or mosque architecture, text, lettering, watermark, modern objects, a real person, caricature.

## Scenes

Scene count is 7 (guideline 5 to 9; monster tale). Fractions are of the plate, origin top left.

### s1 The compound in the bush (HA p. 162; the tale's opening)
- Beats: the opening beats on p. 162. Quote: "A certain old woman had children, nine girls, and she went far into the bush and lived (there)." and "Now some boys, youths, there were nine of them too, set out from their village and went to the house of the witch, where the girls were."
- Prompt: [style block] A lone mud-walled Hausa compound far out in thick bush at night, a low entrance hut (zaure) with a dark doorway, thorn scrub pressing on the walls, one faint tallow light in the doorway, a footpath running back into the black. No people.
- Composition: compound mid-plane, right of centre; path leading in from lower left; lamp-point at the doorway; upper left deep black bush. Lower quarter black.
- Lamp (`--lx`, `--ly`): 0.62, 0.52. Threat: none visible; the unease is distance and the dark behind the walls.
- Camera: `artFocus` [0.6, 0.52], `artZoom` 1.0 to 1.1, a slow push toward the doorway across the scene.
- Alt text: "A mud-walled compound alone in dark bush at night, a faint light in its doorway."
- Hotspots: (0.62, 0.52, 0.06) "The doorway"; (0.30, 0.66, 0.07) "The footpath".

### s2 The sleeping house (HA pp. 164-166; the night in the girls' house and the morning after)
- Beats: the night and morning beats on pp. 164-166. Quote: "The time for sleep came, when for each and all his maiden prepared his couch, and they lay down and were sleeping." and "When day dawned the old woman came."
- This plate is the staged scene. It shows the dark only.
- Prompt: [style block] The view from the doorway into a dark windowless mud room at night: bare sleeping platforms and rolled mats pushed against the wall, empty, in near-total black; a single thin edge of lamplight on the floor; at the base of the far wall a low dark hole in the mud. No people, no cloth shapes that read as bodies, nothing on the floor but dust.
- Composition: doorway frame at left and top in solid black; the lamp edge cuts a wedge of floor at lower centre; the hole low at centre right, barely lit. Keep the lower quarter black.
- Lamp: 0.40, 0.62. Threat: none drawn; the black beyond the lamp wedge is the threat. In the "dawn" beats the same plate is read with the lamp lowered and a grey seep of light under the door.
- Camera: `artFocus` [0.5, 0.6], `artZoom` 1.0 holding still; a held silence suits it.
- Alt text: "A dark mud room seen from its doorway at night, empty sleeping platforms, a thin edge of lamplight on the floor and a low hole at the foot of the far wall."
- Hotspots: (0.64, 0.74, 0.05) "A low hole in the wall"; (0.30, 0.60, 0.07) "Empty sleeping platform".

### s3 The tree and the bush (HA pp. 166-168; the magaria tree, the cow, the calf)
- Beats: p. 166 from "Another day she went into the town (of the young men)" and p. 168 up to the calabashes. Quote: "(And) she turned herself into a magaria tree" and "He went off to the bush, (and) he saw this old woman's cow".
- Prompt: [style block] A single large magaria tree standing alone in open bush at dusk, spreading dark crown, roots gripping cracked dry ground, nothing in the branches, a far flat horizon of ash-grey sky; in the black far distance a cow's low shape grazing, a silhouette with no detail, side-on.
- Composition: tree left of centre, taller than the frame's upper edge; the cow tiny at right, at the edge of the light. Lamp lights the trunk from the right.
- Lamp: 0.55, 0.45. Threat: the tree itself, wrongly still.
- Camera: `artFocus` [0.35, 0.45], `artZoom` 1.0 then 1.15 drifting right toward the cow.
- Alt text: "A lone tree in open dry bush at dusk, and far off at the edge of the light, the shape of a cow."
- Hotspots: (0.35, 0.45, 0.09) "The magaria tree"; (0.80, 0.62, 0.05) "A cow in the distance".

### s4 The town at the edge of dark (HA pp. 168-172; the broken calabashes, the whirlwind, the return)
- Beats: p. 168 to p. 172, to "He remained" before the witch's house. Quote: "put them in the sun to dry, then the cow's calf jumped and fell on them and smashed them" and "turned into a whirlwind".
- Prompt: [style block] The edge of a Hausa town at dusk: mud house walls with flat roofs, a doorway, a few empty calabashes upturned to dry on a wall top, a dusty open road running away empty; a tall column of dust turning on the road far off in the last light. No people; no vessel holding anything; no milk.
- Composition: wall and calabashes at left third in the lamp; road runs to the right horizon where the dust-whirl stands small and ash-pale. Lower quarter black.
- Lamp: 0.28, 0.50. Threat: the dust-whirl, far, unexplained.
- Camera: `artFocus` [0.3, 0.5] to [0.7, 0.45], `artZoom` 1.0, a slow pan following the road.
- Alt text: "The edge of a town at dusk, upturned calabashes drying on a wall, and an empty road with a column of dust turning in the distance."
- Hotspots: (0.25, 0.46, 0.06) "Calabashes drying on the wall"; (0.72, 0.44, 0.06) "A whirl of dust".

### s5 The witch's house, the pit and the hearth (HA pp. 172-180)
- Beats: pp. 172-180: the disguise, the pit, the waiting, the quiet house. Quote: "She lifted up the water-pot (and) turned her back." and "put him in a hole, (and) covered (him) up". The cooking beats on pp. 176-180 (the boiled daughter) are staged: this plate stays on the cold empty hearth and the covered ground only.
- Prompt: [style block] The inside of a smoke-black mud house at night: a cold hearth of three stones with grey ash and nothing on it, an empty upturned water-pot by the door, a flat wooden cover lying on the dirt floor, roof beams lost in black overhead, one tiny lamp-point. No people.
- Composition: hearth lower centre in the lamp edge; cover at right on the floor, half in shadow; beams above, darkest. Lower quarter black.
- Lamp: 0.50, 0.58. Threat: the oppressive roof and the covered ground.
- Camera: `artFocus` [0.5, 0.6], `artZoom` 1.0 to 1.2 slowly, the lamp narrowing in the scene's later beats.
- Alt text: "A smoke-blackened mud house at night, a cold hearth of three stones, an empty water-pot by the door and a board lying on the floor."
- Hotspots: (0.50, 0.66, 0.06) "The cold hearth"; (0.82, 0.70, 0.06) "A board on the floor"; (0.15, 0.55, 0.05) "The water-pot".

### s6 The roof beam and the burning (HA pp. 180-182; the flight, the return for the slipper, the beam, the fire)
- Beats: p. 180 from "Then he ran off, and went home" and p. 182 to "The old woman was burned." Quote: "he climbed on to the top of the house and caught hold of a beam" and "set fire to the house".
- Prompt: [style block] Looking up inside a dark mud house at heavy bare roof beams in black, a thin line of grey light at a doorway below; second variant: a mud compound wall from outside at night with a low orange glow behind it and thin smoke rising against a black sky. No people, no figure in either variant.
- Composition: the first variant for the beam beats (beams filling the upper two thirds, door-line at the bottom, lamp edge on the nearest beam); the second for the fire beat, glow at centre right, wall in front in black. If only one plate is rendered, use the beams plate.
- Lamp: 0.45, 0.35 (beams); 0.65, 0.50 (glow). Threat: the dark above and the unseen woman below.
- Camera: `artFocus` [0.45, 0.35], `artZoom` 1.1; then [0.65, 0.5] `artZoom` 1.0.
- Alt text: "Heavy roof beams in the dark inside a mud house, a thin line of grey light at the doorway." (variant: "A mud compound wall at night with a low orange glow behind it and smoke rising.")
- Hotspots: (0.45, 0.32, 0.07) "A roof beam"; (0.65, 0.50, 0.06) "The glow behind the wall" (variant only).

### s7 The first walled town (HA pp. 182-184; the chief, the gifts, the wall; the quiet close)
- Beats: p. 182 from "Then he went and told the chief" to the end, p. 184. Quote: "Let a wall be built before the people have dispersed." and "that was the origin of walled towns".
- Prompt: [style block, dawn variant] A Hausa town at first light, a long raw new mud wall rising along the edge of the town with timber scaffold poles against it, a gate gap, stacked folded cloaks and rolled cloths on the ground in the foreground, the sky a thin ash-pale grey with a line of faint amber at the horizon (`--dawn`). A few tiny far silhouettes with their backs turned may stand along the wall top, at distance, doing no act.
- Composition: wall running across the middle third, gate gap at centre; the stacked cloths in the lamp at lower left. The one plate that is not afraid of light; the lower quarter still dark.
- Lamp: 0.30, 0.65, fading into dawn. Threat: none; the close is quiet (no peak in the last beat).
- Camera: `artFocus` [0.5, 0.5], `artZoom` 1.0 to 0.95, a slow pull back to show the whole wall.
- Alt text: "A town at first light with a new mud wall rising along its edge, scaffold poles against it, a gap for a gate and stacks of folded cloth in the foreground."
- Hotspots: (0.50, 0.50, 0.08) "The gate gap"; (0.22, 0.70, 0.07) "Stacked cloths and cloaks"; (0.70, 0.40, 0.07) "The new wall".

## Cultural and architecture notes for the reviewer
- Compound shape, roof, zaure entrance, mat and platform forms, calabash and water-pot forms and the town wall must fit a Hausa compound or town of the 1910s (PL-7): mud walls, flat or domed mud roofs, no mosque front or Southwest adobe. Flag any doubtful form for the Hausa reader.
- Magaria is a tree named in the print; I give it an ordinary savannah tree shape and have not checked which species the reader would recognise.
- Cloaks and trousers in s7 are from the tale ("one hundred cloaks, one hundred trousers"); keep the dress plain and unadorned, no caricature.

## Provenance (fill when rendered)

- Tool and model: to be filled by whoever generates (primary named in `art-direction`: `models/gemini-nano-banana-2.1` via `scripts/render-plate.mjs`; not run for this tale).
- Prompt: the scene prompts above with the style block and negative prompt; date of render: none yet.
- Commercial-use terms: unverified (PL-10). No image is cleared for the paid edition until the owner confirms.
- Labelled "AI-assisted art" in the product (UI-3).
- Not run: render-plates (owner hold), any image, any alt-text visual check, any hotspot measurement (hotspots are suggestions, to be re-derived from the shipped plate, PL-6).

Not reviewed by a Hausa reader.
