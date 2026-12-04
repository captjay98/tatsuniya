# Plate brief: gizo-greedy-birds

Revised 25 Nov 2026 (not from a shell `date`; this lane has no shell. The first version was written 24 Nov 2026, from the audit step's `date -u` output, Tue Nov 24 23:30:39 UTC 2026). Not rendered. Tool: to be filled by whoever generates (the pipeline default in `.kiro/steering/art-direction.md` is `scripts/render-plate.mjs` with `models/gemini-nano-banana-2.1`; not run). Label in the product: "AI-assisted art".

Source: Tremearne, *Hausa Superstitions and Customs* (1913), story 36, EN pp. 265-266; Hausa text in *Hausa Folk-Tales* (1914), HA pp. 88-89. Title: "The Greedy Spider and the Birds" (Gizo da Tsuntsaye). Content note: death. Fright level: gentle, dread all 0, no events. Trickster tale: no threat figure and no clip. The drowning at the end is never drawn: the last plate shows still water and rings.

The compiled tale (`public/data/tales/gizo-greedy-birds.json`) still has one scene (`s1`, "Plate pending", alt "Plate not yet made."). The scene guideline is 5 to 9 (D3), so this brief proposes five scenes (`s1` to `s5`) for the compiler to split into. The beat mapping is a proposal; the tale JSON has not been changed.

## How each scene is built (two images)

Each scene has two briefs:
1. An EMPTY plate: setting, lamp and soot palette only. No creature, no figure, no text. Objects (fruit, twig, doorway) are allowed because the print names them.
2. A creature CUTOUT: transparent background (generate on flat chroma green and key it, PL-5), one creature, one pose, silhouette with no facial detail. The engine places it in plate coordinates (PL-2); lay the figure out inside its 1376x768 canvas, composite over the plate and check the bounding box (PL-3). Fix position by rescale and move, not re-render (PL-4).

Style for every plate: hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9 (1376x768), lower third dark and quiet for the caption. Not photoreal, glossy or cartoon. Gentle tale: the lamp sits wide and warm, not a creeping dark.

Shared negative prompt (plates): gore, blood, any creature, any figure, human or animal face, a drowned body, real person, text, lettering, logo, watermark, modern objects, plastic, tin roof, caricature, cartoon eyes, anime, photoreal, glossy 3D, mosque front, Southwest adobe, castle, European cottage.

Shared negative prompt (cutouts): background scenery, ground shadow, second creature, face detail, eyes drawn as a cartoon, text, watermark, gore, blood, caricature, photoreal, glossy 3D, green fringe on the edge.

Characters, as the print gives them: the Spider (Gizo) is a small spider-bodied trickster silhouette, eight thin legs, no facial detail. The Birds are "Magpies" in the translator's English (`hankaki` in the Hausa): dark-bodied, pale-marked birds in silhouette. Open question for the Hausa reader: should `hankaki` be drawn as a pied crow or another bird? Do not add a species beyond this.

## Scene s1: the lake and the fruit (beat 1)

Beat 1 (EN p. 265): "This story is about certain Birds, Magpies. They used to go to the middle of a lake where they could get food in the mud, the fruit of a small kadainya (1) like mangoes."

**Empty plate**
- **Prompt:** Hand-painted gouache with woodcut warmth. Dusk over a wide shallow lake in Northern Nigeria, dark mud banks, a few small rounded fruits lying in the mud near the middle of the water. Amber light low on the horizon, near-black soot sky above. Calm, wide, warm. No birds, no people. 16:9.
- **Negative prompt:** shared plate list, plus a mango tree, a boat.
- **Composition:** fruit in the mud at about (0.55, 0.52). Middle plane centre-right left clear for the cutout. Lamp wide and warm at lower left (`--lx` 0.25, `--ly` 0.62). Lower third dark water and soot, empty.
- **Camera:** `artFocus` [0.55, 0.5], `artZoom` 1.1.
- **Alt text:** "A wide lake at dusk with dark mud banks and a few round fruits lying in the mud."

**Creature cutout: the Birds (wading)**
- **Prompt:** One dark-bodied, pale-marked bird in silhouette, head bowed, walking, side view, transparent background, hand-painted gouache edge. No face detail.
- **Negative prompt:** shared cutout list, plus a flock, a perched pose.
- **Placement:** two or three copies of this one cutout at different scales, centre-right middle plane around (0.62, 0.46), each clear of the fruit and of the caption third.
- **Alt text (with the plate):** "A small flock of dark and pale birds wades among the fruits."
- **Hotspots:** (0.55, 0.52, 0.06) "kadainya fruit in the mud"; (0.62, 0.46, 0.08) "the Birds".

## Scene s2: the Spider's door at daybreak (beats 2 to 4)

Beat 2 (EN p. 265): "They did this every day, and once they let fall one of the fruits just by the door of the Spider's house, so next morning at daybreak the Spider found it (2) and ate it."
Beat 3: "Then he said \" Ahem,\" and he went to the house of the Birds and asked them about it, he said \" Where do you get this ? \" And they replied \" Over there far away.\""
Beat 4 (EN pp. 265-266): "Then he said \" When you are going next time will you not ask me to go too ? \" So they said very well,\" [and he went home]."

**Empty plate**
- **Prompt:** Hand-painted gouache. Early morning at the entrance of a Hausa compound: a low mud-walled doorway with a plain entrance hut (zaure), swept earth, one round fruit on the ground by the threshold. Pale amber dawn, soot-brown walls. No creature, no person. 16:9.
- **Negative prompt:** shared plate list, plus a mosque, minaret, domed roof, a door with European hinges.
- **Composition:** doorway left of centre (0.32, 0.5). Fruit at the threshold (0.34, 0.66). The far right edge of the yard left open for the Birds. Lamp warm from the doorway. Lower third swept earth in shadow, no objects.
- **Camera:** beat 2 `artFocus` [0.34, 0.6], `artZoom` 1.3; beat 3 [0.68, 0.5], 1.15; beat 4 [0.5, 0.5], 1.0.
- **Alt text:** "The low doorway of a mud-walled compound at daybreak. One round fruit lies on the ground by the threshold."
- **Hausa reader to check:** compound entrance, wall and roof shape fit the period and place (PL-7).

**Creature cutout: the Spider (standing)**
- **Prompt:** One small spider-bodied silhouette, eight thin legs, body raised, standing pose facing the doorway, transparent background. No face.
- **Negative prompt:** shared cutout list, plus a human posture, a hat, clothing.
- **Placement:** at the door, about (0.32, 0.47), bounding box inside the doorway aperture.
- **Birds in this scene:** reuse the s1 Bird cutout, small, at (0.78, 0.5), far right.
- **Hotspots:** (0.34, 0.66, 0.05) "the fallen fruit"; (0.32, 0.45, 0.09) "the Spider at his door"; (0.78, 0.5, 0.09) "the Birds' house".

## Scene s3: the wings (beat 5)

Beat 5 (EN p. 266): "By this time the People were walking about, and the Spider went again to the Bird's house, and they took the wing of one of their number and put it on the Spider, and they took the wing of another and put it on the Spider's other side, and then they started and flew away."

**Empty plate**
- **Prompt:** Hand-painted gouache. Morning in the Birds' yard: soot-dark swept ground, soft dust, a plain mud wall at the edge, pale amber sky above. No creature, no person. 16:9.
- **Negative prompt:** shared plate list, plus feathers floating like snow, an angel, a halo.
- **Composition:** open centre (0.5, 0.45) for the cutout, sky open to the upper right for the Birds rising. Lamp warm at the left. Lower third dark earth, empty.
- **Camera:** `artFocus` [0.5, 0.45], `artZoom` 1.2.
- **Alt text:** "A swept yard in pale morning light, with a mud wall at the edge and an open sky."

**Creature cutout: the Spider with borrowed wings**
- **Prompt:** One small spider-bodied silhouette, a bird's wing fixed at each side, the two wings readable as separate shapes, wings open, rising pose, transparent background. No face.
- **Negative prompt:** shared cutout list, plus a spider with a bird's head, a winged human, an angel.
- **Placement:** about (0.5, 0.45), inside frame with margin. Birds: reuse the s1 Bird cutout, wings open variant, rising to the upper right.
- **Alt text (with the plate):** "A small spider-shaped figure with a bird's wing on each side, rising into a pale morning sky among dark birds."
- **Hotspots:** (0.46, 0.45, 0.06) "a wing from one Bird"; (0.54, 0.45, 0.06) "a wing from another"; (0.5, 0.48, 0.08) "the Spider".

## Scene s4: the tree, and the Spider's greed (beats 6 and 7)

Beat 6 (EN p. 266): "When they had arrived at the tree, every fruit that the Spider saw was ripe he claimed as part of his share, and they let him have it, and so not one of them got any, for the Spider ate them all."
Beat 7: "Now when the Spider had finished, they let him go to sleep in the tree, and when they were ready to start, they pulled the wings from him, and went off home."

**Empty plate**
- **Prompt:** Hand-painted gouache with woodcut warmth. A broad fruit tree in late light, branches heavy with ripe round fruit, a few bare stems among them. Amber light behind the tree, near-black soot below. No creature. 16:9.
- **Negative prompt:** shared plate list, plus juice running like blood, mouths, teeth.
- **Composition:** tree centre-right, crown filling the mid plane. Space in the crown at (0.55, 0.38) for the Spider, and at the right edge for the Birds. Lower third dark trunk and ground, empty.
- **Camera:** beat 6 `artFocus` [0.55, 0.38], `artZoom` 1.3; beat 7 [0.7, 0.45], 1.15.
- **Alt text:** "A broad tree full of round fruit in late light, with a few bare stems among the branches."

**Creature cutout: the Spider (sleeping in the tree)**
- **Prompt:** One small spider-bodied silhouette, wings folded, legs curled, resting pose, transparent background. No face, no bloated body.
- **Negative prompt:** shared cutout list, plus open mouth, a swollen belly.
- **Placement:** in the crown at about (0.55, 0.38). Birds: reuse the s1 Bird cutout, perched variant, quiet, at the right edge (0.78, 0.42). For beat 7 the wings may be a separate loose cutout left on a branch (no creature).
- **Alt text (with the plate):** "A small spider-shaped figure sits in the branches among bare stems. Dark birds perch at the edge of the crown."
- **Hotspots:** (0.55, 0.38, 0.07) "the Spider in the tree"; (0.45, 0.33, 0.06) "ripe fruit"; (0.78, 0.42, 0.08) "the Birds, quiet".

## Scene s5: the water (beats 8 to 10)

Beat 8 (EN p. 266): "And as they went the Spider awoke from his sleep [and was going to fly off, but he found that he had no wings] and he said \" Oh dear.\" Then he picked off a small twig and threw it into the water, saying \" If the water is deep here, the stick will sink.\""
Beat 9 (HA pp. 88-89, EN p. 266): "But when he had thrown it down, it rose to the surface, so the Spider said \" Opp, the water is shallow,\" and jumped in."
Beat 10 (HA p. 89, EN p. 266): "But the water was deep, and he sank, and was drowned."

**Empty plate**
- **Prompt:** Hand-painted gouache. First light over a wide lake seen from the high crown of a tree: dark still water below, a small twig floating on the surface with soft rings, branch tips in the foreground. A pale amber band on the horizon. No figure. Quiet and empty. 16:9.
- **Negative prompt:** shared plate list, plus any body, limb, splash, bubbles forming a shape, a skeleton.
- **Composition:** twig at (0.5, 0.58) with rings. Branch tips frame the top left. A high branch at (0.3, 0.2) is free for the beat 8 cutout. Beats 9 and 10: camera drops to the water; the final beat is the quietest, rings fading. Lower third dark water, empty.
- **Camera:** beat 8 `artFocus` [0.35, 0.3], `artZoom` 1.2; beat 9 [0.5, 0.58], 1.4; beat 10 [0.5, 0.6], 1.25.
- **Alt text:** "Dark still water of a wide lake at first light. A small twig floats on the surface with faint rings around it. No figure is visible."

**Creature cutout: the Spider (on the high branch, beat 8 only)**
- **Prompt:** One small spider-bodied silhouette, legs gripping a branch, head turned away, transparent background. No face.
- **Negative prompt:** shared cutout list, plus a falling pose, a splash.
- **Placement:** (0.3, 0.2), shown for beat 8 only. No cutout for beats 9 and 10: the fall and the drowning are never drawn.
- **Hotspots:** (0.5, 0.58, 0.05) "the floating twig"; (0.3, 0.2, 0.07) "the high branch" (beat 8 only).

## Provenance

- **Tool:** to be filled by whoever generates.
- **Prompt:** as given for each plate and cutout above.
- **Date:** briefed 24 Nov 2026, revised 25 Nov 2026 (rendered: not yet).
- **Commercial-use terms:** unverified. Say "commercial-use terms NOT confirmed" until the owner confirms; no image from this brief is cleared for the paid edition before then (PL-10).
- Plates are labelled AI-assisted in the product.

## Before shipping (checks, none run)

- Composite each cutout over its plate and check its bounding box at 360 px wide against this brief (PL-3, PL-6); count green-fringe pixels, must be 0 (PL-5); re-derive hotspot positions from the shipped plate.
- Carry alt text and hotspots into the tale JSON; "Plate not yet made." must not survive a render (PL-9).
- Fix a mis-positioned element by rescale, not by re-render (PL-4).
- A 400 or 429 from the tool ends the call; log "NOT rendered" and do not loop (PL-8).

Not reviewed by a Hausa reader.

## Render log

Rendered Wed 25 Nov 2026 (from `date`, WAT, about 00:45 to 01:00) by plate-renderer. Tool: `node scripts/render-plate.mjs` (`gemini-nano-banana-2.1`, provider gemini, key from the environment; `--probe` returned HTTP 200). Orca was ready, but no owner terminals were used; every image was rendered one at a time. Every image took 1 attempt (limit 3). Raw PNGs are in `build/art-scratch/gizo-greedy-birds/<scene>/` (gitignored). Budget used: `plateTargetBytes` 250000 from `config/pack.json`; every file is under it (largest 136278 bytes), and the 20 shipped files total 926577 bytes. Each cutout is a 1376x768 RGBA canvas with the figure laid out inside it (PL-2); the alpha channel is present (`magick identify` reports `Blend`, mean alpha 0.047 to 0.166, so the background is transparent). Prompts below are the brief text plus the sentence "16:9 / whole figure in frame with margin" the renderer needed; the negative list is the brief's shared list plus the scene extras.

Terms for every image: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Agent-checked by eye only, not reviewed.

| Image | Raw PNG (bytes, sha256 prefix) | Shipped files (bytes, sha256 prefix of the file) | Notes |
|---|---|---|---|
| s1 plate | s1-plate.png 1625274, 5c05294bcb80 | s1.webp 77428 cb30856e351d971e; s1.avif 57040 3752352c7392825c | Empty. Six round fruits on the mud spit, dusk sky. Lower third dark. |
| s1 cutout (Bird) | s1-creature.png 865995, b20539e7ceb4 | s1-creature.webp 20598 b93b0cd0dd4a537a; s1-creature.avif 25322 2fee0fad7c05fb67 | One dark pale-marked bird, head bowed. Reused at other scales in s2 and s4 (the print has one kind of bird). Beak is visible; no eye detail seen at the size checked. |
| s2 plate | s2-plate.png 1835841, 1a721e579ba7 | s2.webp 80252 34e836fb7d6cefe9; s2.avif 64196 e023b6082ca349c6 | The render had a pale deckle paper border. I cropped 1320x720 at offset +28+24 and rescaled to 1376x768 with `magick` (a crop, not a re-render). Doorway, one fruit at the threshold, open yard right. Sky is pale, brighter than the dark scenes. |
| s2 cutout (Spider, standing) | s2-creature.png 709167, eb7c151f039f | s2-creature.webp 15414 676cdb70b045b0dd; s2-creature.avif 20359 e2361ead19d9bdf5 | Dark reddish-brown spider, side view, no face. Smaller than the doorway; scale and move to (0.32, 0.47) by `magick`. |
| s3 plate | s3-plate.png 1437693, 298f0db5e1e0 | s3.webp 43134 57686424429db08a; s3.avif 42542 df92bc889fd24e94 | Empty yard, mud wall, pale sky. |
| s3 cutout (Spider with wings) | s3-creature.png 877393, d9e0fcfad79b | s3-creature.webp 23046 8c9ed897f10811bb; s3-creature.avif 22208 9ff9914310f7c182 | Two large wings read as separate shapes. Both wings are black like the Birds', not borrowed one each from a different bird. A few stray specks at the canvas edge to remove. |
| s4 plate | s4-plate.png 1895244, 3b9584116cfb | s4.webp 136278 cb1f413689e353cb; s4.avif 88099 9e9eabd022396f02 | Tree full of fruit and a few bare stems. The fruit reads as red and yellow apples, which the print does not name; flag for the Hausa reader. Brighter than the brief's "late light". |
| s4 cutout (Spider, resting) | s4-creature.png 766811, 39cab064d1b6 | s4-creature.webp 13672 0dae4e81d767db59; s4-creature.avif 18104 6946c297660918c6 | Curled, folded wings, no face. Legs are tangled; reads small at 360 px. Not placed over the plate yet. |
| s5 plate | s5-plate.png 1600916, 49900eff3580 | s5.webp 78560 29833bf16ddd379b; s5.avif 61629 a0c6ace6265da160 | Still lake, twig with rings, branches framing the top. No figure. Hills and a tree-lined shore are an addition (blue dusk, not amber). The high branch at (0.3, 0.2) is the upper left branch. |
| s5 cutout (Spider on branch) | s5-creature.png 781395, 96fbf88aa906 | s5-creature.webp 15480 91104ead73f6b686; s5-creature.avif 23216 d8adeb4f2a6889dd | Spider gripping its own twig; it carries a branch, so place it over the high branch and mask or trim the twig. Used for beat 8 only. No cutout for beats 9 and 10. |

Exact prompts (the shared negative list, then extras, followed `--negative`):
- s1 plate: "Hand-painted gouache with woodcut warmth. Dusk over a wide shallow lake in Northern Nigeria, dark mud banks, a few small rounded fruits lying in the mud near the middle of the water. Amber light low on the horizon, near-black soot sky above. Calm, wide, warm. No birds, no people. 16:9. Lower third dark and quiet." Extras: a mango tree, a boat.
- s1 cutout: "One dark-bodied, pale-marked bird in silhouette, head bowed, walking, side view, hand-painted gouache edge. No face detail. Whole bird in frame with margin." Extras: a flock, a perched pose.
- s2 plate: "Hand-painted gouache with woodcut warmth. Early morning at the entrance of a Hausa compound: a low mud-walled doorway with a plain entrance hut (zaure), swept earth, one round fruit on the ground by the threshold. Doorway left of centre, fruit at the threshold, right edge of the yard open and empty. Pale amber dawn, soot-brown walls, warm light from the doorway. No creature, no person. 16:9, lower third swept earth in shadow, empty." Extras: a mosque, minaret, domed roof, a door with European hinges.
- s2 cutout: "One small spider-bodied silhouette, eight thin legs, body raised, standing pose seen from the side, hand-painted gouache edge. No face. Whole figure in frame with margin." Extras: a human posture, a hat, clothing.
- s3 plate: "Hand-painted gouache with woodcut warmth. Morning in a bird-yard: soot-dark swept ground, soft dust, a plain mud wall at the edge, pale amber sky above, open centre and open sky to the upper right. No creature, no person. 16:9, full-bleed painting with no paper border, lower third dark earth, empty." Extras: feathers floating like snow, an angel, a halo, paper border, white margin.
- s3 cutout: "One small spider-bodied silhouette with a bird's wing fixed at each side, the two wings readable as separate shapes, wings open, rising pose, hand-painted gouache edge. No face. Whole figure in frame with margin." Extras: a spider with a bird's head, a winged human, an angel.
- s4 plate: "Hand-painted gouache with woodcut warmth. A broad fruit tree in late light, branches heavy with ripe round fruit and a few bare stems among them, crown filling the middle of the picture, space in the crown and at the right edge. Amber light behind the tree, near-black soot below. No creature. 16:9, full-bleed painting with no paper border, lower third dark trunk and ground, empty." Extras: juice running like blood, mouths, teeth, paper border, white margin.
- s4 cutout: "One small spider-bodied silhouette, wings folded, legs curled, resting pose, hand-painted gouache edge. No face, no bloated body. Whole figure in frame with margin." Extras: open mouth, a swollen belly.
- s5 plate: "Hand-painted gouache with woodcut warmth. First light over a wide lake seen from the high crown of a tree: dark still water below, a small twig floating on the surface at the centre with soft rings, branch tips framing the top left, a high branch free at upper left. A pale amber band on the horizon. No figure. Quiet and empty. 16:9, full-bleed painting with no paper border, lower third dark water, empty." Extras: any body, limb, splash, bubbles forming a shape, a skeleton, paper border, white margin.
- s5 cutout: "One small spider-bodied silhouette, legs gripping a branch, head turned away, hand-painted gouache edge. No face. Whole figure in frame with margin." Extras: a falling pose, a splash.

Not run: the PL-3 composite of each cutout over its plate, the green-fringe pixel count (PL-5), a check at 360 px (PL-6), hotspot re-derivation from the shipped plates, the tale JSON update (PL-9), and the Hausa reader's review (architecture PL-7, the fruit, the bird species).


## Render log, retry round 1 (25 Nov 2026, from `date`, WAT, about 01:15 to 01:35)

Answers `docs/evidence/visual/plates-gizo-greedy-birds.md` (first review, REJECTED s1 to s5). Tool: `node scripts/render-plate.mjs`, `gemini-nano-banana-2.1`, provider gemini, key from the environment. One attempt per image (limit 3). Earlier raws kept as `*-r1.png` in `build/art-scratch/gizo-greedy-birds/<scene>/`. Size budget: `plateTargetBytes` 250000 from `config/pack.json`; every file below is under it. Terms for every image: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Agent-checked by eye only, not reviewed.

Re-rendered (new prompt, same negative list plus extras named):
- s3 plate (raw sha256 prefix eab952b55324, 1516124 B): "Hand-painted gouache with woodcut warmth, visible brush and paper grain. Morning inside a Hausa compound yard in Northern Nigeria: a low, rough, plastered mud compound wall running across the whole picture with a rounded top edge, a swept soot-dark earth floor, a small thatched granary roof behind the wall. Pale amber sky above the wall, open to the upper right. Flat open ground, no cliffs, no canyon, no hills. No creature, no person. 16:9, full-bleed painting with no paper border, lower third dark swept earth, empty." Extras: cliff, canyon, desert, rock bank. Shipped s3.webp 78882 B (c4d2094013b2), s3.avif 57288 B (5c022de77e78). Bright pale sky: caption contrast still to measure.
- s4 plate (cf4af5dc64b9, 1561268 B): small kadainya-like tree, round mango-like orange fruit, dense dark leaves, amber glow behind, dark ground. Extras: apples, apple stems, orchard, oak. Shipped s4.webp 106676 B (7769fb8ace8f), s4.avif 73160 B (909cdcf3410d).
- s4 cutout (954d65d001bc, 765932 B): "One small, clearly spider-shaped black silhouette ... round body and eight long thin legs ... resting pose ... No face, no eyes, no pincers, no wings." Extras: fly, beetle, cicada, wings, pincers. Note: wings left out, so the "folded wings" of the brief are not drawn.
- s5 plate (cecb54885c1d, 1311787 B): Sahel lake at first light, still water, twig with rings at the centre, acacia branch framing upper left, flat sandy far shore with scattered acacia, warm ember band, no hills. Extras: conifers, pine forest, forested hills, mountains, blue palette. Shipped s5.webp 57368 B (cdd0b12a7a78), s5.avif 42472 B (81968ba210d7).

Fixed by `magick` (no re-render, PL-4): every cutout had a 24 px border cleared (stray edge specks gone), was alpha-thresholded at 30 percent, trimmed to its figure, rescaled and placed on the 1376x768 canvas:
- s1 Bird: 270x123 at +883+276 (x 0.64-0.84, y 0.36-0.52), clear of the fruit (y 0.58) and the caption third. s1-creature.webp 7534 B (dbcf3628aa7b), .avif 5171 B (0bcbdcab77af).
- s2 Spider: 150x93 at +420+338 (x 0.31-0.41, y 0.44-0.56), inside the doorway. s2-creature.webp 7058 B (07b4ceea778f), .avif 4705 B (56715f62c551). The s2 plate is unchanged (the existing cropped file).
- s3 Spider with wings: 420x272 at +478+186 (x 0.35-0.65, y 0.24-0.60). s3-creature.webp 16352 B (594a66d611f5), .avif 13232 B (08edfc0b25aef).
- s4 Spider: 180x130 at +1148+150 (x 0.83-0.96, y 0.20-0.37), on the crown's right edge against the amber sky because it vanished (black on dark leaves) at the brief's (0.55, 0.38). Brief placement not followed; reason recorded. s4-creature.webp 7192 B (7982c51a42649), .avif 4547 B (67007f573adc).
- s5 Spider: 230x199 at +297+85 (x 0.22-0.39, y 0.11-0.39), on the upper-left tree branch; its own twig is not trimmed (it overlaps the plate's branch). Bluish-grey and faint over the dark branch at 360 px. s5-creature.webp 11714 B (545ea78c9766), .avif 9148 B (386f21b785fc).

Checks run: all files 1376x768 (cutouts RGBA, `magick identify` Blend); each cutout composited over its plate and viewed at 460 px. Not run: green-fringe count on the new cutouts (the s4 cutout keyed by the script), caption contrast, hotspot re-derivation, the tale JSON update (PL-9), the reader, the Hausa reader's review.

## Render log: s5 cutout fix (retry 2, magick only, no new render)

Answers the second review (`docs/evidence/visual/plates-gizo-greedy-birds.md`, REJECTED s5: own twig, pale-blue smudge at 360 px). Tool: ImageMagick `magick` on the retry-1 cutout `build/art-scratch/gizo-greedy-birds/s5/s5-creature-fixed.png`; no image tool was called. Date: Wed Nov 25 00:29:08 UTC 2026. The s5 plate was not touched.
- Twig removed with a polygon mask (the plate already has the branch). The figure is repainted as a soot-black body (#090705) with a thin ember-amber rim (#e0953a, about 2 px), the soot-and-lamp palette, for value contrast against the dark sky and leaves. No gore; the drowning is not drawn; no cutout for beats 9 and 10.
- Figure box (alpha > 50%): 154x142+316+93 (x 0.23-0.34, y 0.12-0.30 of 1376x768), inside the canvas with margin, clear of the caption third (y > 0.67). Green fringe pixels: 0 (PL-5).
- s5-creature.webp 9900 B, sha256 3d8fed12aedf7f2ebbf4f5781d8971d8385c96b575fb7526d07beb5d0cb499c1; s5-creature.avif 6915 B, sha256 85ed0e58f79cb96bfe9dd14e727d3d119f38570d314eff3623127e3081bbe489. Both under plateTargetBytes 250000.
- Composites (scratch): build/art-scratch/gizo-greedy-birds/s5/comp5-shipped-full.png and comp5-shipped-360.png. At 360 px it reads as a dark eight-legged body with an amber outline on the branch. Agent-checked by eye, not reviewed; needs the second reviewer's re-check (UI-2: unconfirmed until then).
- Terms: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).

## Render log: s5 cutout, reuse of the accepted s4 spider (owner ruling 25 Nov, option (a), magick only, no image tool called)

Date: Wed Nov 25 23:17 WAT 2026. Source: `public/art/gizo-greedy-birds/s4-creature.webp` (one component, 144x104 at +1100+310, no specks). Cropped, mask eroded 1 px and softened (no straight mask edges, no outline), scaled to 138 px wide (0.10 of 1376), placed at +344+102 on a 1376x768 canvas (centre about 0.30, 0.20; the branch above it at upper left). Bbox 138x100+344+102: x 0.25-0.35, y 0.13-0.26; clear of the caption third (y > 0.67) and of the twig at (0.50, 0.77). Green-fringe pixel count 0 (PL-5). The drowning (beats 9-10) is not drawn; no cutout for them.
- s5-creature.webp 8364 B, sha256 6b37793a7fdfa7f7a21638955cb02735a8c0058ade476a055f4e5abcc0428497; s5-creature.avif 4425 B, sha256 345df1a306cf68f09451d2a645aec9a3a5ce316e28a3ab3d3721db19d4ad0aa3. Both under plateTargetBytes 250000.
- Composites (scratch): build/art-scratch/gizo-greedy-birds/s5b/comp-full.png, comp-360.png, zoom.png. Full size: dark spider hangs from the branch tip with a faint amber edge. At 360 px it is very small and dark (a speck-sized silhouette). Agent-checked by eye, not reviewed; UI-2: unconfirmed until the visual reviewer re-checks.
- Terms: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).

## Update 3 Dec 2026: MAI-Image-2.7 void set (all plates of this tale replaced)

Owner ruling 3 Dec 2026: every scene plate re-rendered in the `void` direction (pitch black, one dying clay lamp ember, no moon, no blue). Tool for every plate below: **MAI-Image-2.7** (Azure AI Foundry), text-to-image, 1344x768, one attempt each unless a line says otherwise, then scaled to 1376 wide and centre-cropped to 768 high (`magick`) and encoded to WebP + AVIF. Prompts are the verbatim strings sent, copied from `prompts.json` in the scratch folder named per plate. The `*-creature` cutouts were not touched.

- Commercial-use terms: NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Model is in preview.
- Review: no Hausa reader has seen any of these plates (PL-7: mud architecture, dress and the zaure need that check). Not yet looked at by the visual-reviewer.
- Labelled "AI-assisted art" in the reader (UI-3).

### `s1`
- Date: 2026-12-03T02:16:45.269Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/gizo-greedy-birds__s1.png`.
- Shipped: `public/art/gizo-greedy-birds/s1.webp` 43948 B, `public/art/gizo-greedy-birds/s1.avif` 36078 B, 1376x768.
- Prompt (verbatim): "A wide lake at dusk turning to black night, dark mud banks and a few round fruits lying in the mud, one dull ember line at the horizon. The shallow water near the fruits in the centre-right is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s2`
- Date: 2026-12-03T02:29:34.024Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/gizo-greedy-birds__s2.png`.
- Shipped: `public/art/gizo-greedy-birds/s2.webp` 48262 B, `public/art/gizo-greedy-birds/s2.avif` 37906 B, 1376x768.
- Prompt (verbatim): "The low doorway of a mud-walled Hausa compound just before daybreak, nearly black, with one round fruit on the ground by the threshold. The doorway and the ground in front of it, left of centre is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s3`
- Date: 2026-12-03T02:18:34.097Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/gizo-greedy-birds__s3.png`.
- Shipped: `public/art/gizo-greedy-birds/s3.webp` 50262 B, `public/art/gizo-greedy-birds/s3.avif` 42704 B, 1376x768.
- Prompt (verbatim): "A swept earth yard in the last dark before morning, with a thick mud wall and a thatched roof behind it, one dull ember line low in the sky. The sky and wall-top above the centre of the yard is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s4`
- Date: 2026-12-03T02:19:15.403Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/gizo-greedy-birds__s4.png`.
- Shipped: `public/art/gizo-greedy-birds/s4.webp` 63002 B, `public/art/gizo-greedy-birds/s4.avif` 51314 B, 1376x768.
- Prompt (verbatim): "A broad tree against a black sky with one dull ember line at the horizon, its dark leaves hung with bunches of ripe fruit, over dark empty ground. The right edge of the crown is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s5`
- **NOT WIRED (3 Dec 2026).** This render was held back: the pinned test `tests/unit/ReaderReviewGizoR1Pass3Test.ts` fixes where the twig and rings sit (clear of the caption shading, review F8), and this plate puts them lower, at about y 510-640 of 768. Shipped `s5` is still the earlier plate. The render and prompt below are kept for the owner's decision. The shipped sizes in the next line are those of the unwired file.
- Date: 2026-12-03T02:19:55.468Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/gizo-greedy-birds__s5.png`.
- Shipped: `public/art/gizo-greedy-birds/s5.webp` 41764 B, `public/art/gizo-greedy-birds/s5.avif` 37117 B, 1376x768.
- Prompt (verbatim): "Black still water of a wide lake before dawn, with an acacia branch framing the upper left and one dull ember line on the horizon. A small twig floats on the surface with faint rings around it. No drowning is shown. The branch at the upper left is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s6`
- **NOT WIRED (3 Dec 2026).** Held back: `tests/unit/ReaderReviewD41R2Test.ts` (F6) requires the drowning beat's scene to show no spider, and the tale text says no drowning is shown. This is a spider in a hut, a Gentle fable's lake scene. Shipped `s6` is still the earlier plate. Owner to rule whether the rule or the plate wins.
- Date: 2026-12-02T19:35:20.026Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/creatures/gizo-spider-horror.png`.
- Shipped: `public/art/gizo-greedy-birds/s6.webp` 79690 B, `public/art/gizo-greedy-birds/s6.avif` 58934 B, 1376x768.
- Prompt (verbatim): "An unsettling oversized spindle-legged spider shape, a trickster's shadow, clinging upside-down to the blackened thatch rafters of a mud hut directly above a tiny clay oil lamp; very long skeletal legs curve down toward a sleeping mat below; the body is mostly swallowed by the dark, only the legs catch the ember. Pure pitch-black soot darkness, about ninety-five percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila). Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, distorted anatomy half-swallowed by the dark, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light."


## Update 4 Dec 2026: `s5` (and `s6`, the same plate) replaced with a MAI-Image-2.7 void plate

The flat orange sunset plate that `s5` and `s6` shared broke the dark set. It is replaced by one MAI-Image-2.7 text-to-image render (one attempt, HTTP 200), not an edit. The 3 Dec `s5` render above stays unwired.

- Fit: 1344x768 scaled to 1376 wide (1376x786), then shifted up 66 px (top cropped, the bottom 18 px filled with the plate's own near-black) so the twig sits above the caption shading. `s6` is a copy of `s5`, as before (beat 10 uses `s5`'s plate with no spider layer).
- Shipped: `s5.webp` and `s6.webp` (webp quality 90), `s5.avif` and `s6.avif` (avif quality 70), 1376x768, all under `plateTargetBytes`. sha256 of `s5.webp`: `85b2ae225906a84706f7ee6070d95cc3d3ffc94ce28bb1f8612a66a920f8d8af`.
- Twig box re-measured for `tests/unit/ReaderReviewGizoR1Pass3Test.ts`: 180x45 at +600+413 (lit twig 83x32 at +650+417 by `magick -threshold 35% -trim`, plus its inner ring). The outer rings are about 4% brightness and are not in the box.
- Prompt (verbatim): "Black still water of a wide lake in the last dark before dawn, seen from a low bank. An acacia branch with a few dark leaves reaches in from the upper left corner. Exactly in the horizontal centre of the frame, a little below the middle, one small thin twig floats flat on the water with two faint rings around it, catching a dull orange ember glint. The lower third of the frame is pitch-black empty water. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by one dull orange ember line low on the horizon. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No animal, person, spider or figure anywhere in the frame. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no moon, no blue light, no sunset colours, no bright orange sky."
- Terms: AI-assisted art (MAI-Image-2.7, preview); commercial-use terms NOT confirmed by the owner (PL-10). Agent-checked by eye only; no Hausa reader has seen it.
- Checks: `npx vitest run tests/unit/ReaderReviewGizoR1Pass3Test.ts` 7 passed; `npm run build && npm run verify` 20 passed, 0 failed.
