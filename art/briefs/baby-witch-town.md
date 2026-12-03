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

## Empty plate and cutout split (updated for the render-plates step)

- Every scene s1 to s7 above is an EMPTY plate brief: setting, lamp and soot palette (D41), no creature, no text, no figure in an act. Render each as a plate only.
- Creature cutout briefs: NONE for any scene. The `witch` has no cutout (see "Creature `witch`"); violence is never drawn, silhouetted or hotspotted, darkness and sound only (FRIGHT-R6.1). A cutout request for this tale is a BLOCKED item for the owner, not a render.
- State of the compiled tale (checked 25 Nov 2026 in `public/data/tales/baby-witch-town.json`): `scenes` holds only `s1` ("Plate pending", `art/baby-witch-town/s1.avif`) and every beat points at `s1`. Scenes s2 to s7 are this brief's plan; the compiler must add them and re-derive beat `sceneId`, `artFocus` and hotspots (PL-9) before they render.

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

## Render log (plate-renderer, Wed Nov 25 19:18 WAT 2026; agent-checked, not reviewed)

Tool: `node scripts/render-plate.mjs`, gemini-nano-banana-2.1 (probe HTTP 200), kind plate, one image at a time, one attempt each. Prompt for every image: the D41 style block above + the scene prompt in its section (compacted, "No people, no creature." appended) + the common negative prompt. Orca: `orca status --json` ok, but no owner terminals were read; sequential path used. Budget: config/pack.json plateTargetBytes 250000, all files under. Scratch: build/art-scratch/baby-witch-town/<scene>/<scene>-plate.png (1376x768). Terms for every image: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).

| Scene | webp bytes | avif bytes | sha256 avif (12) | path |
|---|---|---|---|---|
| s1 | 120908 | 56513 | 697e626f84af | public/art/baby-witch-town/s1.{avif,webp} |
| s2 | 75528 | 39140 | 395db9a65afe | .../s2 |
| s3 | 172438 | 72757 | 6829d076236d | .../s3 |
| s4 | 129168 | 56363 | d40a5aa076e6 | .../s4 |
| s5 | 74146 | 40404 | 5f264a88e98c | .../s5 |
| s6 | 106912 | 49883 | c405f6125f5f | .../s6 |
| s7 | 88828 | 44231 | 70426d78c778 | .../s7 |

Cutouts: not run for any scene (the brief has none; the witch is never drawn, FRIGHT-R6.1). No creature appears in any plate.

Flags for visual-reviewer and the Hausa reader (none checked by a human):
- s2: sleeping platforms read as European bed frames with a rolled mat, not Hausa gado; the wall hole is present, no bodies.
- s3: a thin red line at the horizon (sunset), not blood; cow is a tiny silhouette.
- s4: house forms and brick parapet look somewhat Southwest adobe (PL-7); calabashes read as bowls, upturned and empty; dust whirl is pale and far.
- s5: three stones, ash, empty tipped pot, a woven board on the floor; a small oil lamp in a wall niche (not in the brief). Wall patterns look Hausa-like, unverified.
- s6: only the beams variant rendered; a small lantern sits on the beam (modern-looking, not in the brief; may be removed or masked); the fire/glow variant is not rendered.
- s7: sky is pale and bright, lower quarter is not fully dark; far silhouettes include tower forms that may read as a mosque (PL-7); scaffold poles, cloaks and cloths present, no people.
- Hotspots not re-derived from the shipped plates (PL-6). Beat/scene wiring: tale JSON still one scene, compiler to add s2 to s7. `node scripts/make-tale-previews.mjs`: not run.

## Render log, retry round 1 (plate-renderer, Wed Nov 25 2026, date from `date`; agent-checked, not reviewed)

Tool: `node scripts/render-plate.mjs`, gemini-nano-banana-2.1 (probe HTTP 200), kind plate, one attempt each, only the three scenes rejected in the first review (s2, s4, s6). Same D41 style block; the scene prompt was rewritten to answer the reviewer; the negative prompt was extended. Budget: plateTargetBytes 250000, all under. Scratch: build/art-scratch/baby-witch-town/<scene>/<scene>-plate-r2.png. Terms for every image: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). No cutouts (none in the brief).

- s2 (reviewer: European bed frames). Prompt change: low raised mud benches with plain rolled reed mats, smooth plastered walls, timber joists under flat mud, no pillows, bed frames or posts; negative adds bedstead, pillow, headboard. Result looked at: mud benches, rolled mats, wall hole, lamp wedge, no bodies. Ceiling planking still reads somewhat timber (Hausa reader to confirm). public/art/baby-witch-town/s2.webp 144144 B, s2.avif 68908 B (sha256 avif 9295b8f3db1c), 1376x768, 1 attempt.
- s4 (reviewer: open calabashes, coursed blocks). Prompt change: smooth hand-plastered rounded walls with relief bands, all calabash halves upturned round side up; negative adds coursed bricks, stone blocks, masonry. Result looked at: calabashes all upturned, plastered walls, zigzag relief, dust whirl and empty road. Hausa reader to confirm the house form (somewhat Sahel-cube). s4.webp 169348 B, s4.avif 75763 B (sha256 avif a1896160fb2d), 1376x768, 1 attempt.
- s6 (reviewer: lantern, European truss). Prompt change: rough-hewn timber beams carrying a flat mud roof with laid poles, nothing on the beams, door-line of grey light; negative adds lantern, lamp, glass, truss, rafters, purlins. Result looked at: no lantern, flat pole-and-mud roof, door line at the bottom. s6.webp 127458 B, s6.avif 60295 B (sha256 avif 00a95e5ff9c6), 1376x768, 1 attempt.

Not run: `node scripts/make-tale-previews.mjs`; any browser capture; any Hausa-reader review. Tale JSON wiring (alt text, s2 to s7) is the compiler's.

### s4 calabash fix (PL-4, magick only, no re-render) - Wed Nov 25 2026, 19:40 WAT
- Why: visual-reviewer retry review rejected s4 because two calabashes on the near house wall top (about x 893-952, y 172-202 and x 953-1005, y 159-190 in the 1376x768 plate) sat open side up.
- Method: `magick` only. (1) Painted the two bowls out with sky texture shifted down 60 px from the same plate, through a feathered polygon mask that stops 2 px above the wall-top line. (2) Cloned one of the plate's own upturned dome calabashes (68x46 at +1006+140, half-ellipse mask) onto the wall top twice (full size at +888+158, 78% at +952+160). No new figure, no new object type; palette and hatching come from the plate itself. Nothing violent.
- Source for the fix: build/art-scratch/baby-witch-town/s4/s4-plate-r2.png (the retry render, sha256 d55904a49e4002a3b4a860dfa1bdce701e7fb1d88c7da95f5df68c6eff2c590a).
- Fixed master: build/art-scratch/baby-witch-town/s4/s4-plate-r3-fixed.png, sha256 b5aef5ac86b056dc1b4c515a0d694964861a0580655971d7ef8fc52ee8e5cf25.
- Shipped: public/art/baby-witch-town/s4.avif 100032 B, sha256 1f6e7a5f386dc9428833d9743f54cedb3c8df5c5c479aebcc6d99b906f115af7; public/art/baby-witch-town/s4.webp 202534 B, sha256 776cd1cce4fd586dcc2ba3af1bcec6d4ebd7298d41b393d428df6b826c5ce7a4; both 1376x768 (avif checked with sips), under plateTargetBytes 250000.
- Pre-fix files kept in build/art-scratch/baby-witch-town/s4/prefix/ (s4.avif sha256 a1896160fb2d2eafba71de1672452c2151f2765de90fbe08b79b0a0080baaf1b, s4.webp sha256 24d2c11d5c01efab864bec68f2abc0972a0bd7889d05fd2734ddc07ba0f29c67).
- Looked at: composite-full.png (1376 px) and composite-360.png (360 px wide), plus a 250% crop of the wall top. The near house now shows only upturned domes. The smaller calabashes on the middle house are distant and read as domes or tilted at full size (crop checked); left as they are. Agent-checked only; needs a visual-reviewer re-review and the Hausa reader. 
- Terms: AI-assisted art (Gemini Nano Banana 2.1 / agy) with a magick edit; commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).

## Update 27 Nov 2026: `hearth-horror` rejected; `s5` replacement HELD
- `hearth-horror` (untracked shelf plate) is moved, not deleted, to `build/art-scratch/baby-witch-town/rejected/`. Reason: it breaks the staging rule above (reviewer 27 Nov, owner ruling 5). The shelf and home card now use the existing `s5` plate, which is compliant.
- `s5` NOT replaced. The owner chose MAI-Image-2.7 `mkt-baby-witch-hearth-charcoal.png` (`build/art-scratch/mai-marketing/`), but that plate paints a clawed, grinning witch shadow on the wall. This brief says no creature appears in any plate and the witch is never drawn or silhouetted (FRIGHT-R6.1), and PL-1 forbids a visible mouth on a threat. The old `s5` is back in `public/art/baby-witch-town/`. Decision needed from the owner: keep the old `s5`, or re-render without the shadow. Pre-swap copies: `build/art-scratch/pre-mai-public/`.
- Terms for any MAI-Image-2.7 file: commercial-use terms NOT confirmed by the owner; no image is cleared for the paid edition (PL-10).

## Update 3 Dec 2026: MAI-Image-2.7 void set (all plates of this tale replaced)

Owner ruling 3 Dec 2026: every scene plate re-rendered in the `void` direction (pitch black, one dying clay lamp ember, no moon, no blue). Tool for every plate below: **MAI-Image-2.7** (Azure AI Foundry), text-to-image, 1344x768, one attempt each unless a line says otherwise, then scaled to 1376 wide and centre-cropped to 768 high (`magick`) and encoded to WebP + AVIF. Prompts are the verbatim strings sent, copied from `prompts.json` in the scratch folder named per plate. The `*-creature` cutouts were not touched.

- Commercial-use terms: NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Model is in preview.
- Review: no Hausa reader has seen any of these plates (PL-7: mud architecture, dress and the zaure need that check). Not yet looked at by the visual-reviewer.
- Labelled "AI-assisted art" in the reader (UI-3).

### `s1`
- Date: 2026-12-03T02:28:56.551Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/baby-witch-town__s1.png`.
- Shipped: `public/art/baby-witch-town/s1.webp` 49796 B, `public/art/baby-witch-town/s1.avif` 42896 B, 1376x768.
- Prompt (verbatim): "A small mud-walled Hausa compound with a thatched entrance hut stands alone among dry thorn scrub at night, almost invisible in the black. Its doorway is a black mouth with one faint ember glow deep inside, and a footpath runs back into total dark. No person or figure anywhere. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s2`
- Date: 2026-12-03T02:09:15.253Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/baby-witch-town__s2.png`.
- Shipped: `public/art/baby-witch-town/s2.webp` 53042 B, `public/art/baby-witch-town/s2.avif` 44061 B, 1376x768.
- Prompt (verbatim): "A dark mud room seen from its doorway at night, nearly black. Low raised mud benches with rolled reed mats stand along the left wall, heavy timber beams run overhead, one patch of dying lamplight lies on the floor and a low hole opens at the foot of the far wall into absolute black. The room is empty: no person, no figure, no shadow shaped like a person. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s3`
- Date: 2026-12-03T02:09:54.300Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/baby-witch-town__s3.png`.
- Shipped: `public/art/baby-witch-town/s3.webp` 53120 B, `public/art/baby-witch-town/s3.avif` 41709 B, 1376x768.
- Prompt (verbatim): "One huge bare tree with twisted roots on open dry cracked ground under a black sky, with one dull ember line at the horizon. Far off at the right edge of the faint light, the small dark shape of a cow. No person or figure. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s4`
- Date: 2026-12-03T02:10:32.925Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/baby-witch-town__s4.png`.
- Shipped: `public/art/baby-witch-town/s4.webp` 53358 B, `public/art/baby-witch-town/s4.avif` 40578 B, 1376x768.
- Prompt (verbatim): "The edge of a Hausa town at dusk slipping into pitch night. Plastered mud houses with zigzag bands and flat roofs stand beside an empty dusty road, with upturned calabashes along the wall tops. Far down the road a column of dust turns under a black sky, one dull ember line at the horizon. No person or figure. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s5`
- Date: 2026-12-02T22:14:21.075Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/creatures/witch-crouch-horror-r2.png`.
- Shipped: `public/art/baby-witch-town/s5.webp` 41340 B, `public/art/baby-witch-town/s5.avif` 37302 B, 1376x768.
- Prompt (verbatim): "The inside of a smoke-darkened round Hausa mud hut at midnight, almost entirely black. At the very bottom a low clay hearth holds a few dying red embers, the only light. Across the near-black cracked mud wall behind it, three tall, ragged, vertical smears of deeper black lean and bend at the top like crooked necks, far too tall for the room, with nobody standing in the room to cast them. They are formless smudges of darkness only: no heads, no profiles, no noses, no chins, no shoulders, no eyes, no hands, no outlines of people. The wall is plain cracked mud with no niche, no window, no stains and no warm wash of light. Pure pitch-black soot darkness, about ninety-five percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila). Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, distorted anatomy half-swallowed by the dark, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light."

### `s6`
- Date: 2026-12-03T02:11:09.571Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/baby-witch-town__s6.png`.
- Shipped: `public/art/baby-witch-town/s6.webp` 80934 B, `public/art/baby-witch-town/s6.avif` 60506 B, 1376x768.
- Prompt (verbatim): "Heavy rough timber beams under a flat roof of laid poles and mud, in a smoke-black Hausa house, the corners swallowed by the dark. A narrow door at the bottom of the frame shows a thin line of grey light. The room is empty: nothing hangs from the beams, no figure, no body, no face, no eyes. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s7`
- Date: 2026-12-03T02:11:48.980Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/baby-witch-town__s7.png`.
- Shipped: `public/art/baby-witch-town/s7.webp` 55100 B, `public/art/baby-witch-town/s7.avif` 45156 B, 1376x768.
- Prompt (verbatim): "A Hausa town at first light, still mostly dark. A long new mud wall with lashed scaffold poles stands along its edge, with a gate opening in it, and stacks of folded cloaks and cloths lie on the ground in the foreground under a black sky with one thin dull ember line at the horizon. No person or figure. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

