# Plate brief: lion-leopard

Written 25 Nov 2026 (no shell in this lane; the date is taken from the audit step's `date` output, Wed Nov 25 11:59:56 UTC 2026). Not rendered. Tool: to be filled by whoever generates (the pipeline default in `.kiro/steering/art-direction.md` is `scripts/render-plate.mjs` with `models/gemini-nano-banana-2.1`; not run). Label in the product: "AI-assisted art".

Source: Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913), vol. 2, story 22, told by Malam Shaihu; EN pp. 10-12, HA pp. 10-12 (beats 1 to 5 on p. 10, beats 6 to 10 on p. 12). Title: "The Lion and the Leopard" (Zaki da Damisa). Content note: killing (a lion kills game; the lion and leopard fight, nothing worse is told). Fright level: gentle, dread all 0, no events, no clip, no peak. Fable of three animals and a bird; there is no monster, so no threat silhouette is needed and nothing is drawn as menace.

The compiled tale (`public/data/tales/lion-leopard.json`) has one scene (`s1`, "Plate pending", alt "Plate not yet made."; the audit warned it is outside the 5 to 9 guideline, D3). This brief proposes five scenes (`s1` to `s5`) for the compiler to split into. The beat mapping is a proposal; the tale JSON has not been changed. Beat 7 is the song the hyena sings (the print gives it in quotation marks, `isChant` is still false in `corpus/launch.json`, an owner item); the plate for it shows the hyena with the lion and leopard and no musical notation.

## How each scene is built (two images)

Each scene has two briefs:
1. An EMPTY plate: setting, lamp and soot palette only. No animal, no figure, no text. Objects the print names (a tree, the meat laid down, the bush) are allowed.
2. An animal CUTOUT: transparent background (generate on flat chroma green and key it, PL-5), one or two animals, silhouette with no facial detail. The engine places it in plate coordinates (PL-2); lay the figure out inside its 1376x768 canvas, composite over the plate and check the bounding box (PL-3). Fix position by rescale and move, not re-render (PL-4).

Style for every plate: hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9 (1376x768), lower third dark and quiet for the caption. Not photoreal, glossy or cartoon. Gentle tale: the lamp sits wide and warm, not a creeping dark. The setting is West African savanna bush: thorn and acacia trees, dry grass, red-brown earth. No gore in any plate or cutout: no blood, no wound, no open jaw, no bared teeth.

Shared negative prompt (plates): gore, blood, wound, carcass shown torn open, bones, any animal, any person, animal face, bared teeth, real person, text, lettering, logo, watermark, modern objects, plastic, caricature, cartoon eyes, anime, photoreal, glossy 3D, mosque front, Southwest adobe, castle, European cottage, snow, pine forest, jungle with palm canopy.

Shared negative prompt (cutouts): background scenery, ground shadow, second copy of the same animal, face detail, eyes drawn as a cartoon, bared teeth, open mouth, blood, wound, text, watermark, gore, caricature, photoreal, glossy 3D, green fringe on the edge.

Animals, as the print gives them (do not add species or details): the lion (zaki); the leopard (damisa), a spotted cat, the print says "he"; the hyena (kura), a hunched, sloping-backed, scavenging silhouette, the printed English uses both "he" (beat 5, "He was scuttling past") and "she" (beats 5 and 6) for her, so the plate shows no sex; the bush fowl (fakara), a small ground bird that sits up in a tree. Each is a silhouette with no facial detail. Open question for the Hausa reader: is `fakara` drawn as a francolin or another bird? Do not add a species beyond "a bush fowl".

## Scene s1: the hunting ground, and the meat laid by (beats 1 and 2)

Beat 1 (EN p. 10): "This story is about a lion and a leopard. A story, a story. Let it go. Let it come. A lion and a leopard met (when) out hunting."
Beat 2 (EN p. 10): "The lion killed some game, put it away, (and) went off to look for some more. And the leopard came (and) found the meat, with no one near it."

**Empty plate**
- **Prompt:** Hand-painted gouache with woodcut warmth. Dusk over open West African savanna: dry grass, a few flat-topped thorn trees, red-brown earth, a low flat rock or bare patch of ground in the middle distance where something could be laid. Amber light low on the horizon, near-black soot sky above. Calm, wide, warm. No animals, no people. 16:9.
- **Negative prompt:** shared plate list, plus a dead animal, a carcass, a hunter's hide.
- **Composition:** bare patch at about (0.55, 0.55) left clear for the laid-down meat (a plain dark shape, not drawn as a carcass; the cutout carries it). Lamp wide and warm at lower left (`--lx` 0.28, `--ly` 0.62). Open ground to the left (0.25, 0.5) for the lion going away. Lower third dark earth and grass, empty.
- **Camera:** beat 1 `artFocus` [0.5, 0.5], `artZoom` 1.0; beat 2 [0.55, 0.55], 1.25.
- **Alt text:** "Open savanna at dusk with dry grass, a few flat-topped thorn trees and a bare patch of ground in the middle distance."

**Animal cutouts: the Lion (walking away) and the Leopard (arriving)**
- **Prompt (lion):** One lion in silhouette, side view, walking, head level and turned away from the viewer, no mane detail, no face, transparent background, hand-painted gouache edge.
- **Prompt (leopard):** One leopard in silhouette, low to the ground, side view, head bowed, spots suggested only by a few soft marks, no face, transparent background.
- **Negative prompt:** shared cutout list, plus a roaring pose, a stalking-at-the-viewer pose.
- **Placement:** lion at the left, about (0.22, 0.5), walking out of frame (beat 2 only; for beat 1 the lion and leopard stand apart at (0.25, 0.5) and (0.7, 0.52)). Leopard at (0.7, 0.52), bounding box clear of the bare patch and of the caption third.
- **Alt text (with the plate):** "A lion walks away to the left across the grass; a leopard stands low near a bare patch of ground."
- **Hotspots:** (0.55, 0.55, 0.06) "the meat the lion put away"; (0.22, 0.5, 0.08) "the lion going to look for more"; (0.7, 0.52, 0.08) "the leopard".

## Scene s2: the leopard eats, the lion seizes him (beats 3 and 4)

Beat 3 (EN p. 10): "Now he felt hungry, so he squatted down and was eating (it). And the lion came across him as he was eating; and the lion seized him."
Beat 4 (EN p. 10): "They were struggling and wrestling, when a hyena came up."

**Empty plate**
- **Prompt:** Hand-painted gouache. The same bare patch of ground in the savanna, closer: dry grass, red-brown earth, trampled dust, a thorn bush at the left edge. Amber light low and warm, soot sky. No animal, no person. 16:9.
- **Negative prompt:** shared plate list, plus blood on the ground, torn flesh, claw marks like wounds.
- **Composition:** open ground centre (0.5, 0.55) for the two animals; clear space to the right (0.82, 0.55) for the hyena arriving. Lamp warm at lower left. Dust kept soft and low. Lower third dark earth, empty.
- **Camera:** beat 3 `artFocus` [0.5, 0.55], `artZoom` 1.2; beat 4 [0.55, 0.55], 1.0.
- **Alt text:** "A patch of bare, dusty ground in the savanna at dusk, with dry grass around it and a thorn bush at the left edge."

**Animal cutouts: the Leopard (squatting, beat 3) and the two wrestling (beat 4); the Hyena (arriving, beat 4)**
- **Prompt (leopard squatting):** One leopard in silhouette, low, head bowed over the ground, side view, no face, transparent background.
- **Prompt (wrestling pair):** Two large cats locked together as one dark shape in a cloud of dust, legs and tails tangled, readable as two bodies, no faces, no teeth, no claws drawn, transparent background. The struggle is shown by the tangle, not by injury.
- **Prompt (hyena):** One hyena in silhouette, sloping back, head low, walking in from the right, no face, transparent background.
- **Negative prompt:** shared cutout list, plus blood, a bite, a wound, a lunging pose at the viewer.
- **Placement:** leopard at about (0.5, 0.55); the wrestling pair replaces it for beat 4 at (0.5, 0.52); the hyena at (0.82, 0.55), bounding box clear of the pair and the caption third.
- **Alt text (with the plate):** "A leopard crouches on the ground; then two large cats are locked together in a cloud of dust while a hyena walks in from the right."
- **Hotspots:** (0.5, 0.55, 0.09) "the leopard and the lion struggling"; (0.82, 0.55, 0.08) "the hyena coming up".

## Scene s3: the hyena passes, the bush fowl speaks (beat 5)

Beat 5 (EN p. 10): "He was scuttling past, and did not say anything to them ; but a bush fowl was up above on a tree, (and) she saw the hyena, (and) she said, ' You, hyena, you see the great ones quarrelling, (and) you pass on (and) do not separate them.'"

**Empty plate**
- **Prompt:** Hand-painted gouache. Savanna track at the edge of the fighting ground: a tall acacia tree with a high bare branch at the left, dry grass, a path of red-brown earth running left to right, dusk light. No animal, no person. 16:9.
- **Negative prompt:** shared plate list, plus a nest with eggs, a snake.
- **Composition:** tree left of centre (0.3, 0.4) with a high branch at about (0.3, 0.22) for the bush fowl; path across the mid plane at y 0.58 for the hyena hurrying past. Far in the distance (0.8, 0.55) the soft shape of the dust where the cats struggle, no animals drawn. Lamp warm at lower left. Lower third dark earth, empty.
- **Camera:** `artFocus` [0.35, 0.35], `artZoom` 1.2 on the bush fowl for the speech; open to [0.5, 0.5], 1.0 for the passing.
- **Alt text:** "A savanna track at dusk beneath a tall acacia tree with a high bare branch. Far off, a low cloud of dust hangs over the ground."

**Animal cutouts: the Hyena (hurrying past) and the Bush fowl (perched)**
- **Prompt (hyena):** One hyena in silhouette, sloping back, head low, trotting, side view, no face, transparent background.
- **Prompt (bush fowl):** One small ground bird in silhouette, perched upright on a branch, head turned down toward the path, no face detail, transparent background.
- **Negative prompt:** shared cutout list, plus a flock, a flying pose.
- **Placement:** hyena at about (0.58, 0.58); bush fowl at the high branch (0.3, 0.22). Bounding boxes clear of each other and of the caption third.
- **Alt text (with the plate):** "A hyena hurries along the track below while a small bush fowl sits on a high branch looking down at it."
- **Hotspots:** (0.3, 0.22, 0.07) "the bush fowl in the tree"; (0.58, 0.58, 0.08) "the hyena passing".

## Scene s4: the lion calls her back, and she sings (beats 6 and 7)

Beat 6 (EN p. 12): "But she paid no attention, (and) was going off her own way. But the lion roared out at her (and) said, ' You, hyena, come back.' So she returned and said, (sang)"
Beat 7 (EN p. 12): "' Lion, leave off! leopard, leave off! Your fighting is the quarrelling of the mighty ones, Who is going to mix himself up in it Except a fool, except a madman ? '"

**Empty plate**
- **Prompt:** Hand-painted gouache with woodcut warmth. Open savanna clearing at dusk, trampled bare ground in the middle, dry grass around, one thorn tree at the right edge, warm amber light low on the horizon, near-black soot sky. No animal, no person. 16:9.
- **Negative prompt:** shared plate list, plus musical notes, sound waves drawn as lines, a stage.
- **Composition:** open ground centre (0.5, 0.55). Lion position left (0.25, 0.52), leopard behind it (0.38, 0.55), hyena in front facing them at right of centre (0.65, 0.58). Lamp wide and warm at lower left, brightest at the hyena for the song. Lower third dark ground, empty.
- **Camera:** beat 6 `artFocus` [0.45, 0.55], `artZoom` 1.1; beat 7 [0.65, 0.55], 1.3 on the hyena.
- **Alt text:** "A wide clearing of trampled earth in the savanna at dusk, with dry grass around it and a thorn tree at the right edge."

**Animal cutouts: the Lion and the Leopard (standing apart, listening) and the Hyena (facing them)**
- **Prompt (lion and leopard):** A lion and a leopard standing a little apart, side by side, bodies relaxed, heads lowered toward the ground, no faces, no teeth, transparent background.
- **Prompt (hyena):** One hyena in silhouette, facing left toward them, head raised slightly as if singing, mouth closed in silhouette, no face detail, transparent background.
- **Negative prompt:** shared cutout list, plus roaring, an open mouth, a snarl.
- **Placement:** lion and leopard together at (0.3, 0.54); hyena at (0.65, 0.58). Bounding boxes clear of each other and of the caption third. The lion "roared out" in beat 6 is told by the text, not drawn as an open mouth.
- **Alt text (with the plate):** "A lion and a leopard stand apart, heads lowered, while a hyena faces them with her head raised."
- **Hotspots:** (0.3, 0.54, 0.1) "the lion and the leopard, listening"; (0.65, 0.58, 0.08) "the hyena singing".

## Scene s5: the dance, the distance, the run (beats 8 to 10)

Beat 8 (EN p. 12): "Now the lion felt tickled (by the tune) and danced off to it and went far away. The leopard too was pleased (with the song) (and) he commenced to dance, (and) went far away."
Beat 9 (EN p. 12): "They did not soon return. And the hyena ran off."
Beat 10 (EN p. 12): "That is all. Off with the rat's head."

**Empty plate**
- **Prompt:** Hand-painted gouache. A long, empty stretch of savanna at last light: flat red-brown earth, dry grass, a distant line of low trees, a wide amber band on the horizon fading to near-black soot above. No animals, no person. Quiet and wide. 16:9.
- **Negative prompt:** shared plate list, plus a rat, a severed head, any head on the ground.
- **Composition:** long empty path from the foreground (0.4, 0.7) to the far right (0.85, 0.5), so the two cats can read as small figures far away. The hyena runs to the left (0.2, 0.55). Lamp warm and low at lower left. Beat 10 is the quietest: camera pulls out to the empty land. Lower third dark earth, empty.
- **Camera:** beat 8 `artFocus` [0.6, 0.55], `artZoom` 1.15; beat 9 [0.4, 0.55], 1.1; beat 10 [0.5, 0.5], 1.0.
- **Alt text:** "A long, empty stretch of savanna at last light, with a distant line of low trees and a wide amber band along the horizon."

**Animal cutouts: the Lion and the Leopard (dancing off, small and far) and the Hyena (running)**
- **Prompt (lion and leopard):** A lion and a leopard in silhouette, small, seen from behind and far off, bodies loose and lifted as if dancing, one forefoot raised, no faces, transparent background.
- **Prompt (hyena):** One hyena in silhouette, running, stretched out, seen from the side, no face, transparent background.
- **Negative prompt:** shared cutout list, plus a fighting pose, a human dancing posture, clothing.
- **Placement:** lion and leopard far along the path at (0.8, 0.52), small, for beat 8 and 9 (beat 8 may show them nearer at (0.62, 0.55)); hyena at (0.2, 0.55) for beat 9 only. No cutout for beat 10: the plate is empty. Bounding boxes clear of the caption third.
- **Alt text (with the plate):** "Far along the path a lion and a leopard dance away together; a hyena runs off to the left."
- **Hotspots:** (0.8, 0.52, 0.07) "the lion and the leopard, far away"; (0.2, 0.55, 0.07) "the hyena running off".

## Provenance

- **Tool:** to be filled by whoever generates.
- **Prompt:** as given for each plate and cutout above.
- **Date:** briefed 25 Nov 2026 (rendered: not yet).
- **Commercial-use terms:** unverified. Say "commercial-use terms NOT confirmed" until the owner confirms; no image from this brief is cleared for the paid edition before then (PL-10).
- Plates are labelled AI-assisted in the product.

## Before shipping (checks, none run)

- Composite each cutout over its plate and check its bounding box at 360 px wide against this brief (PL-3, PL-6); count green-fringe pixels, must be 0 (PL-5); re-derive hotspot positions from the shipped plate.
- Carry alt text, layers and hotspots into the tale JSON; "Plate not yet made." must not survive a render (PL-9).
- Fix a mis-positioned element by rescale, not by re-render (PL-4).
- A 400 or 429 from the tool ends the call; log "NOT rendered" and do not loop (PL-8).
- Check that the architecture, the savanna trees and the bush fowl fit the place and period (PL-7); flag for the Hausa reader.

Not reviewed by a Hausa reader.

## Render log

Rendered 2026-11-25 (date from `date -u`, 12:15Z at start; renders finished about 13:20 local) by plate-renderer. Tool: `node scripts/render-plate.mjs` (`gemini-nano-banana-2.1`, direct Gemini Image API, probe HTTP 200), one image at a time (Orca ready, but no owner-started terminals, so the sequential path was used). Prompts and negatives are in `build/art-scratch/lion-leopard/run.sh` (and `run2.sh` for the s1 and s2 cutout retry); each prompt follows the scene brief above, all exit 0. Budget used: `config/pack.json` `plateTargetBytes` 250000 per image (all files far under), pack `maxBytes` 8000000 (the 20 files total about 0.65 MB). Size of every image 1376x768. sha256 is the first 16 hex characters of the shipped file. Terms for every image: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Checks are "agent-checked", not reviewed.

Deviation from the brief: each scene has ONE cutout PNG holding every animal of the scene (not one file per animal), laid out by the model in the 1376x768 canvas, so the engine can draw it at 0,0 (PL-2). Positions were not re-derived to the brief's fractions; the compiler and the visual-reviewer must check them (PL-3, PL-6) and fix by `magick` move or rescale, not a re-render (PL-4). Cutout alpha: `magick identify -format %A` gives `Blend` for all five; plates give `Undefined` (no alpha, correct). Green-fringe count (PL-5): not run.

| Image | Attempts | AVIF (bytes, sha256) | WebP (bytes, sha256) |
|---|---|---|---|
| s1 plate (empty savanna at dusk, bare patch centre-right) | 1 | `public/art/lion-leopard/s1.avif` 56475, 0dc36565b85a09cc | `s1.webp` 44966, ae7d4e3b29e1ce7d |
| s1 cutout (lion and leopard) | 2 | `s1-creature.avif` 15660, 72ff94a707538e1f | `s1-creature.webp` 10882, 9a1f8036113f0c4b |
| s2 plate (dusty ground, thorn bush left) | 1 | `s2.avif` 76765, 502a512c81098abb | `s2.webp` 69522, cdaa01bba2be8912 |
| s2 cutout (two cats tangled, hyena) | 2 | `s2-creature.avif` 20642, 20bc99d6f30d64c7 | `s2-creature.webp` 13964, 948292bf3d8902e3 |
| s3 plate (acacia, track, distant dust) | 1 | `s3.avif` 66716, bcd86720d185b821 | `s3.webp` 58038, 0d92a22013c69844 |
| s3 cutout (hyena, bush fowl) | 1 | `s3-creature.avif` 13502, 5668e9d123fab610 | `s3-creature.webp` 9782, a08a693b900721a8 |
| s4 plate (clearing, thorn tree right) | 1 | `s4.avif` 78575, 5e801b68e2f87084 | `s4.webp` 67930, 1792603978f46b4e |
| s4 cutout (lion, leopard, hyena) | 1 | `s4-creature.avif` 16726, ea8a1ed109ec2ea7 | `s4-creature.webp` 11364, a9dcc408e6a119c7 |
| s5 plate (long empty path at last light) | 1 | `s5.avif` 81673, b70d8b7f0ba6aeb0 | `s5.webp` 65518, 25e7fa889f994fe5 |
| s5 cutout (lion, leopard dancing; hyena running) | 1 | `s5-creature.avif` 17323, ada921c5b994a942 | `s5-creature.webp` 11468, a822232e8c24809d |

Eye-check notes (agent-checked, composites at 600 px wide; no screenshot of the reader):
- All five empty plates show no animal, person, text or watermark. s5 has a blocky, torn-paper sky band and a faint brick-like texture in the foreground; the owner may want it re-rendered.
- s1 cutout: the first attempt (grey, painted, detailed fur) was replaced by flat black silhouettes. In the shipped one the lion walks to the RIGHT and the leopard is at the left, the opposite of the brief (lion away to the left, leopard at 0.7). Flip or move before use, or accept for the compiler.
- s2 cutout: the first attempt had a murky green-grey smudge; the retry is a flat tangled dark mass with the hyena at the right. The tangle is hard to read as two bodies at small size.
- s3 cutout: the hyena is large and overlaps the tree trunk; rescale to about 0.6 and move to (0.58, 0.58) per the brief (PL-4).
- s4 cutout: lion, leopard and hyena read well; mouths closed, no faces.
- s5 cutout: the lion and leopard stand upright on their hind legs, a dancing pose that reads a little human; the hyena runs. Not far and small as briefed; rescale and move.
- No gore, no bared teeth, no clear face in any image. Hotspots and alt text are not yet carried into the tale JSON (PL-9; not my lane).


### Retry round 1 (2026-11-25 12:30Z, `date -u`; plate-renderer, workflow `wf_51e6db2a2915509c`)

Answers the first visual review (`docs/evidence/visual/plates-lion-leopard.md`). Tool: `node scripts/render-plate.mjs`, `gemini-nano-banana-2.1` (probe HTTP 200; every call exit 0). Scratch: `build/art-scratch/lion-leopard/<scene>/`. Terms for every image below: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Checks are "agent-checked". Budget: `config/pack.json` `plateTargetBytes` 250000; all files far under.

New renders (1 attempt each):
- s2 cutout (`cutout-r2.png`): prompt "Flat solid-black silhouettes only, like cut paper. Two separate large cats standing side by side on four legs, both upright, shoulders pressed together as if pushing, clearly two distinct bodies with a thin gap of backdrop between the heads, no faces, no teeth, no claws. ... one hyena with sloping back and low head, walking left, no face. Plain backdrop." Negative adds: stacked animals, upside-down animal, extra limbs.
- s5 cutout (`cutout-r2.png`): "Flat solid-black silhouettes only, like cut paper. A lion and a leopard seen from behind, both on all four legs, small, walking away side by side with a loose lifted stride, one forefoot lifted, no faces. Far to the left, one hyena running left ... Animals small ... Plain backdrop." Negative adds: a human dancing posture, standing upright on hind legs, raised forepaws, clothing.
- s5 plate (`plate-r2.png`): "Hand-painted gouache with woodcut warmth, smooth continuous brush texture. A long, empty stretch of savanna at last light ... winding path ... amber band fading smoothly to near-black soot above. ... No animals, no person." Negative adds: rectangular blocks, tiles, bricks, pixelation, glitch, grid pattern, torn paper blocks. The blocky sky and brick texture are gone by eye.

Placed by `magick` crop, rescale and move, no re-render (PL-4), on a 1376x768 transparent canvas (PL-2). Opaque pieces, bottoms kept above y 512 (caption third):
- s1: lion (walking left, 70%) centred x 303, leopard (head bowed, 70%) centred x 963, both bottoms y 480; patch at 0.55 clear. Bbox 1031x216+107+264.
- s2: pair 85% centred x 560, hyena 85% centred x 1100, bottoms y 490. Bbox 935x258+314+232.
- s3: hyena 55% centred x 798, bottom y 490; bush fowl 60% at (413, 169), on the acacia canopy. Bbox 603x427+347+63.
- s4: lion and leopard shifted up 30 px; hyena shifted up 30 and left 80 px, clear of the thorn tree. Bbox 1156x286+37+212 (bottom y 498).
- s5: lion and leopard 60% far along the path (centred x 800 and 1060, bottom y 440); hyena 90% at centred x 290, bottom y 455, facing left. Bbox 948x205+168+250.
Green fringe: 0 by construction (the shipped cutouts are flat black, no green pixels; not re-counted by a separate script). Eye-checked on 360-720 px composites in `build/art-scratch/lion-leopard/all2.jpg`; no screenshot of the reader.

| Image | AVIF (bytes, sha256 first 16) | WebP (bytes, sha256 first 16) |
|---|---|---|
| s1 cutout (re-placed) | `public/art/lion-leopard/s1-creature.avif` 12644, 16c172f82d0c9107 | `s1-creature.webp` 14384, 735ffbeda0c1f5b2 |
| s2 cutout (new render, placed) | `s2-creature.avif` 15533, 18f4e8093ca4f0cb | `s2-creature.webp` 17506, 2a8f20f99621d3ee |
| s3 cutout (re-placed) | `s3-creature.avif` 8457, 394eb3d5d86bda24 | `s3-creature.webp` 10304, ea862355b93eb869 |
| s4 cutout (re-placed) | `s4-creature.avif` 14291, 52b7d204b74124a0 | `s4-creature.webp` 11408, 39a056c43789b30f |
| s5 cutout (new render, placed) | `s5-creature.avif` 10509, c83e724f69d119af | `s5-creature.webp` 12000, ab236a179c4e7ffa |
| s5 plate (new render) | `s5.avif` 51757, ddc594bebac44b11 | `s5.webp` 49168, 0127f67a6428ca39 |

All 1376x768; cutouts alpha `Blend`, s5 plate `Undefined`. Supersedes the earlier hashes for these files. Still owed by others: carry layers, alt text and re-derived hotspots into the tale JSON (PL-9); run `node scripts/make-tale-previews.mjs`. Not run: reader screenshot, build, verify.

## Update 3 Dec 2026: MAI-Image-2.7 void set (all plates of this tale replaced)

Owner ruling 3 Dec 2026: every scene plate re-rendered in the `void` direction (pitch black, one dying clay lamp ember, no moon, no blue). Tool for every plate below: **MAI-Image-2.7** (Azure AI Foundry), text-to-image, 1344x768, one attempt each unless a line says otherwise, then scaled to 1376 wide and centre-cropped to 768 high (`magick`) and encoded to WebP + AVIF. Prompts are the verbatim strings sent, copied from `prompts.json` in the scratch folder named per plate. The `*-creature` cutouts were not touched.

- Commercial-use terms: NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Model is in preview.
- Review: no Hausa reader has seen any of these plates (PL-7: mud architecture, dress and the zaure need that check). Not yet looked at by the visual-reviewer.
- Labelled "AI-assisted art" in the reader (UI-3).

### `s1`
- Date: 2026-12-03T02:20:33.928Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/lion-leopard__s1.png`.
- Shipped: `public/art/lion-leopard/s1.webp` 36310 B, `public/art/lion-leopard/s1.avif` 32188 B, 1376x768.
- Prompt (verbatim): "Open savanna at the last dusk, nearly black, under one dull ember line on the horizon, with flat-topped thorn trees and a bare patch of ground. The whole grass strip across the middle of the frame is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s2`
- Date: 2026-12-03T02:21:09.921Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/lion-leopard__s2.png`.
- Shipped: `public/art/lion-leopard/s2.webp` 120504 B, `public/art/lion-leopard/s2.avif` 79118 B, 1376x768.
- Prompt (verbatim): "A patch of bare dusty ground in the savanna at night, with dry grass around it, a low haze of dust lit by one dying ember glow, and a tangled thorn bush at the left edge. Across the dust are deep scuffed scratch marks. No figure is visible. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s3`
- Date: 2026-12-03T02:21:47.731Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/lion-leopard__s3.png`.
- Shipped: `public/art/lion-leopard/s3.webp` 47300 B, `public/art/lion-leopard/s3.avif` 38734 B, 1376x768.
- Prompt (verbatim): "A tall acacia against a black sky with one dull ember line, above a savanna track with a faint cloud of dust far off. The treetop and the track below it is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s4`
- Date: 2026-12-03T02:22:23.164Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/lion-leopard__s4.png`.
- Shipped: `public/art/lion-leopard/s4.webp` 43148 B, `public/art/lion-leopard/s4.avif` 38291 B, 1376x768.
- Prompt (verbatim): "A wide clearing of trampled earth at dusk turning to black night, with a bare thorn tree at the right edge and one dull ember line at the horizon. The whole clearing floor across the frame is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s5`
- Date: 2026-12-03T02:22:59.903Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/lion-leopard__s5.png`.
- Shipped: `public/art/lion-leopard/s5.webp` 42244 B, `public/art/lion-leopard/s5.avif` 35480 B, 1376x768.
- Prompt (verbatim): "A long stretch of savanna at last light, almost black, with a winding track and a line of small trees along the horizon under a black sky with one thin ember line. The horizon track across the middle of the frame is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

