# Plate brief: cheated-death

Written 25 Nov 2026 (no shell in this lane; the date is the session-start stamp 2026-11-25T12:39Z, not a fresh `date`). Not rendered. Tool: to be filled by whoever generates (the pipeline default in `.kiro/steering/art-direction.md` is `scripts/render-plate.mjs` with `models/gemini-nano-banana-2.1`; not run). Label in the product: "AI-assisted art".

Source: Tremearne, *Hausa Superstitions and Customs* (1913), story 96, EN pp. 441-446; *Hausa Folk-Tales* (1914), story 96, HA pp. 164-166. "The Boy Who Cheated Death" (Hausa title in the compiled tale: *Ɗan Mai Kuɗi da Ɗan Sarki*). Content notes: killing, eating people, slavery, marriage/wives, death. Fright level: full-dark; the compiled `dread` is all 0 and `events` is empty (the fright step drafts the curve later). Budget: monster-tale row (D19).

Audit: the audit step ended VERDICT: PASS for this tale (agent-checked, not reviewed). The compiled tale has one scene (`s1`, "Plate pending", alt "Plate not yet made."), outside the 5 to 9 guideline (D3). This brief proposes seven scenes (`s1` to `s7`) for the compiler to split into. The beat map below follows `corpus/align/cheated-death.json` (50 beats: paragraph 1 = beats 1-4, 2 = 5-6, 3 = 7-9, 4 = 10-11, 5 = 12-13, 6 = 14-15, 7 = 16-19, 8 = 20-21, 9 = 22-23, 10 = 24-25, 11 = 26-27, 12 = 28-29, 13 = 30-32, 14 = 33-34, 15 = 35-37, 16 = 38-41, 17 = 42-43, 18 = 44-48, 19 = 49, 20 = 50). It is a proposal; the tale JSON has not been changed.

## The figures, as the print gives them (add nothing)

- **The Rich Man's Son** rides a horse; he carries a stool, a hammer and a bundle of wood. **The King's Son** is his false friend. Both are young men; the print gives no face, so none is drawn.
- **Death** (*Mutuwa*) is a she, with Children who farm and cook. She is polite at her door ("Ah! Rich Man's Son, welcome"), then runs and chops with an axe. She is shown only as a silhouette of a woman, or by her house and her axe; never a face, never a skull, skeleton, hooded reaper or scythe (none is in the tale).
- **The Rago** (*Rago*) is a man with Wives, who keeps a house where each guest is killed for the next. His house is drawn; the killing is not (see the rule below).
- No creature cutout is needed for a threat in the old sense; the menace is a woman's shape on the road behind a horse.

## How each scene is built (two images)

1. An EMPTY plate: setting, lamp and soot palette only; no figure, no text. Objects the print names (a tree, an axe, a heap of wood, a door) are allowed.
2. A figure CUTOUT: transparent background (generate on flat chroma green and key it, PL-5), flat dark silhouettes. The engine draws it at 0,0 over the whole plate (PL-2), so lay the figures out in plate coordinates inside the 1376x768 canvas, composite and check the bounding box (PL-3), and fix position by `magick` rescale and move, not a re-render (PL-4).

Style for every plate (updated to D41, 25 Nov 2026; earlier drafts said gouache warmth, now superseded): dark scratchboard woodcut engraving in the lineage of Goya's Black Paintings, abyssal void #030304, cracked soot-stained clay, cold ash bone #e2dcd2 highlights, dried blood-ember #a61e17 only as a faint accent (never a wound), dying tallow #c87d32 for the lamp. 16:9 (1376x768), lower quarter pitch-dark and quiet for the caption. No cozy warmth, not photoreal, glossy or cartoon.

Cutouts (D41): not flat grey paper blobs. Death is a tall, stooping woman's shape with gnarled, sinewy texture in the cloth and limbs, long crooked fingers on the door frame, her face swallowed in deep hollow shadow, with two tiny pale-ash eye points at most. This is a texture and scale change only: the print gives no face, creature, skull or weapon beyond the axe, and none is added; no gore. The "flat solid-black silhouette, like cut paper" wording in the cutout prompts below means a solid dark figure, and is to be read with this D41 texture note. The lamp (`--lx`, `--ly`) is the light that shrinks as the road goes toward Death; it reveals, the painting does not. Setting: Hausa walled city and savanna, mud-brick compounds with flat roofs and rounded corners, thorn and acacia trees, red-brown earth. No gore in any image.

Shared negative prompt (plates): gore, blood, wound, corpse, skull, skeleton, grim reaper, scythe, hood and cloak, European stock monster, any person, any face, text, lettering, watermark, logo, modern objects, plastic, caricature, cartoon eyes, anime, photoreal, glossy 3D, mosque front, Southwest adobe, castle, European cottage, snow, pine forest, palm jungle.

Shared negative prompt (cutouts): background scenery, ground shadow, face detail, eyes drawn as a cartoon, bared teeth, blood, wound, skull, skeleton, scythe, hood, text, watermark, gore, caricature, photoreal, glossy 3D, green fringe on the edge.

Staging rule (my reading of the print; cultural and fright steering): the killing of the guest at the Rago's house (beat 36), the Rago's intent to kill the Rich Man's Son (beat 38), and the "twelve Slaves" the father offers to feed the Rago (beat 33 to 34) are never drawn, silhouetted or hotspotted. Those beats show a dark doorway, an entrance hall, an empty courtyard or a closed gate. Nothing in this tale is drawn as cruelty to a person; the people at the door are shown at a distance, in silhouette, without a face.

## Scene s1: the two sons of the city (beats 1 to 9)

Beat 1 (EN p. 441): "There was once a very Rich Man, there was no other in the whole city so rich, and he had a Son."
Beat 5 (EN pp. 441-442): "Now there was a certain town where Death lived, with her Children, and whosoever went there never returned."
Beat 7 (EN p. 442): "Then the Rich Man's Son told his Father, and said "Listen to what the King's Son said to me when we were at the games (1)..."" (beats 1 to 9: the two sons, the dare, the father's offer, the saddled horse).

**Empty plate**
- **Prompt:** Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro (D41), abyssal #030304 void, cracked soot clay, dried blood-ember #a61e17 used sparingly, dying tallow #c87d32 light. A Hausa walled city at dusk seen from an open space inside the wall: flat-roofed mud-brick compounds, a wide entrance gate in the middle distance, a large shade tree, a bare dusty ground where games and a saddled horse could stand. Warm lamp-amber low in the sky, near-black soot above. No people, no animals. 16:9.
- **Negative prompt:** shared plate list, plus a mosque minaret as the main feature, a crowd.
- **Composition:** gate at about (0.65, 0.45); open ground in the centre (0.4, 0.58) for a horse and rider; tree left (0.15, 0.4). Lamp wide and warm at lower left (`--lx` 0.3, `--ly` 0.62); this is the start, so the dark is not yet close. Lower third dark earth, empty.
- **Camera:** beats 1 to 4 `artFocus` [0.5, 0.5], `artZoom` 1.0 (wide on the city); beat 5 and 6 [0.65, 0.45], 1.15 (toward the gate); beats 7 to 9 [0.4, 0.58], 1.25 (the horse being saddled).
- **Alt text:** "A walled city at dusk, with flat-roofed mud-brick houses, a wide gate and a shade tree, and a bare patch of dusty ground in front."

**Figure cutout: the Rich Man's Son with his horse**
- **Prompt:** One young man standing beside a saddled horse, flat solid-black silhouette, like cut paper, side view, head turned away, no face, plain loose robe and cap, transparent background.
- **Negative prompt:** shared cutout list, plus a crowd, a crown.
- **Placement:** about (0.4, 0.58), bounding box clear of the gate and of the caption third; beats 7 to 9 only. Beats 1 to 6 show the empty plate.
- **Alt text (with the plate):** "A young man stands beside a saddled horse on the open ground."
- **Hotspots:** (0.65, 0.45, 0.08) "the city gate"; (0.4, 0.58, 0.08) "the Rich Man's Son and his horse".

## Scene s2: the road, and the three gifts (beats 10 to 15)

Beat 10 (EN p. 442): "He went on, and on, and on, and after a time he came upon a certain Man who was carving out stools (3)..." and "Then let me give you a stool,\" the Man said, \" it will be useful to you.""
Beat 12 (EN p. 442): "He travelled on, and on, and on, until he came upon a Blacksmith..." and the hammer.
Beat 14 (EN pp. 442-443): "...until he came upon a Woman who was collecting firewood..." and the bundle of wood. "So he took it, and he put all of them behind him on his Horse."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro (D41), abyssal #030304 void, cracked soot clay, dying tallow #c87d32 light. A long red-brown track across open savanna, dry grass and a few thorn trees, with a low mud-brick workshop yard (a roof of thatch on poles, a rough bench) to the left and a bare tree with dry branches to the right. Amber light fading low in the west, soot sky. No people, no animals. 16:9.
- **Negative prompt:** shared plate list, plus a finished stool, a hammer, a bundle of wood already shown (the cutout carries them).
- **Composition:** the track runs from the lower left (0.2, 0.7) to the distance (0.8, 0.5), so the rider reads as small and going away. Lamp at lower left, a little narrower than s1. Lower third dark earth, empty.
- **Camera:** beat 10 `artFocus` [0.3, 0.5], `artZoom` 1.2; beat 12 [0.5, 0.5], 1.1; beat 14 [0.7, 0.5], 1.2 (each moves along the track).
- **Alt text:** "A red-brown track runs across dry savanna at dusk past a thatched workshop yard and a bare tree."

**Figure cutout: the rider with the three gifts**
- **Prompt:** One rider on a horse, flat solid-black silhouette, seen from behind and small, with a stool, a hammer and a bundle of wood shown as three simple dark shapes tied behind the saddle, no faces, transparent background.
- **Negative prompt:** shared cutout list, plus a weapon drawn as a sword.
- **Placement:** about (0.5, 0.56), small, on the track; bottom above the caption third.
- **Alt text (with the plate):** "A small rider on a horse goes along the track with a stool, a hammer and a bundle of wood tied behind the saddle."
- **Hotspots:** (0.5, 0.56, 0.07) "the rider and the three gifts"; (0.15, 0.45, 0.07) "the workshop yard".

## Scene s3: Death's house (beats 16 to 21)

Beat 16 (EN p. 443): "Soon afterwards he arrived, and came upon the Children of Death, who were farming, and they said "O Rich Man's Son, welcome, welcome.""
Beat 18 (EN p. 443): "...Then Death came out, and said "Ah! Rich Man's Son, welcome,"..."
Beat 20 (EN p. 443): "Now when the Children had given the Rich Man's Son the food, and he had eaten, and was filled, he threw the remains into his haversack, and then he [remounted his Horse, and] spurred it, and galloped off."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro (D41), abyssal #030304 void, cracked soot clay, dried blood-ember #a61e17 used sparingly, dying tallow #c87d32 light. A compound of mud-brick houses at the edge of farmland on a dark evening: hoed furrows in the foreground, a low wall, a doorway of a round house standing open into black, a cooking fire's glow far inside. Very little light; the sky near-black soot, a thin amber line at the horizon. No people, no animals. 16:9.
- **Negative prompt:** shared plate list, plus a skull over the door, bones, graves, a gallows, a witch's cauldron.
- **Composition:** open doorway at about (0.62, 0.48), black inside with a faint amber glow; farmland rows left (0.3, 0.6). Lamp at lower left but narrowed (`--lx` 0.28, `--ly` 0.64). This is the heart of the tale, so the dark is closest here. Lower third dark earth, empty.
- **Camera:** beat 16 `artFocus` [0.35, 0.58], `artZoom` 1.1 (the farm); beat 18 [0.62, 0.48], 1.3 (the door); beat 20 [0.5, 0.5], 1.0 (wide for the gallop).
- **Alt text:** "A mud-brick compound on a dark evening, with hoed rows of farmland in front and a round house with its doorway open into the dark."

**Figure cutout: Death at her door, and the farmers**
- **Prompt:** Flat solid-black silhouettes, like cut paper. One tall woman standing in the open doorway, head slightly bowed and turned to one side, no face, plain wrapped cloth, two faint ember points as the only trace of eyes; and, far left, three small figures bent over hoes in the field. Transparent background.
- **Negative prompt:** shared cutout list, plus a hood, a cloak with a point, a staff, a scythe, a skull, a clear face, long claws.
- **Placement:** Death at (0.62, 0.46), inside the doorway aperture; farmers at (0.25, 0.6), small. Bounding boxes clear of each other and of the caption third. Death's cutout appears from beat 18; beat 16 shows only the farmers.
- **Alt text (with the plate):** "A tall woman stands in a dark doorway, a shape against the glow behind her; far off, small figures bend over their hoes in the field."
- **Hotspots:** (0.62, 0.46, 0.08) "the doorway of Death's house"; (0.25, 0.6, 0.08) "the Children of Death, farming".

## Scene s4: the chase and the closed road (beats 22 to 29)

Beat 22 (EN p. 443): "Then she pursued him, she ran on, and on, but just as she had come up close, and was about to seize the Horse's tail, he let the stool fall, and immediately it became a great tree, and it closed the road."
Beat 24 (EN pp. 443-444): "...he let the hammer fall, and closed the road."
Beat 26 (EN p. 444): "...the Rich Man's Son let the bundle of wood fall, and it closed the road."
Beat 28 (EN p. 444): "...the Rich Man's Son had reached the gate of his own city..." and beat 29: "...you will not die until God Himself kills you..."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro (D41), abyssal #030304 void, cracked soot clay, dried blood-ember #a61e17 used sparingly, dying tallow #c87d32 light. A narrow red-brown road at night across savanna, hemmed in dark on both sides, with a single huge tree standing across the road in the middle distance, its roots and branches filling the track; a low mound of earth in the far distance. A thin amber band at the horizon, otherwise near-black soot. No people, no animals. 16:9.
- **Negative prompt:** shared plate list, plus a face in the bark, a haunted tree with eyes, a hand, a burning tree.
- **Composition:** the great tree at about (0.55, 0.42), the road going to a point behind it at (0.75, 0.6); clear road on the left (0.25, 0.65) for the rider and the chaser. Lamp small and low at lower left (`--lx` 0.25, `--ly` 0.66); a plate for the dark, for the whole length of the chase. Lower third dark earth, empty.
- **Camera:** beat 22 `artFocus` [0.4, 0.58], `artZoom` 1.2; beats 23 to 27 [0.55, 0.45], 1.3 (the closed road); beat 28 [0.7, 0.5], 1.0; beat 29 [0.3, 0.6], 1.15 (Death left standing).
- **Alt text:** "A narrow road at night across the savanna, blocked by one huge tree standing across it, with a thin amber glow along the horizon."

**Figure cutout: the rider fleeing, and Death behind him with her axe**
- **Prompt:** Flat solid-black silhouettes, like cut paper. A rider on a horse at full gallop, seen from the side, small and to the right; far behind, a tall woman running, one arm lifted holding an axe over her shoulder, head bowed forward and turned away, no face, two faint ember points only. Transparent background.
- **Negative prompt:** shared cutout list, plus an axe swung at a person, a raised blade over the rider, a wound, a clear face, a skull.
- **Placement:** rider at (0.32, 0.62); Death at (0.12, 0.62), a gap of clear road between them; bounding boxes clear of the tree at (0.55, 0.42) and the caption third. For beats 24 to 27 only Death and her axe show (she is chopping or fetching a tool); for beat 28 the rider alone at (0.8, 0.55), small.
- **Alt text (with the plate):** "A rider gallops along the road; far behind, a tall woman runs after him with an axe over her shoulder."
- **Hotspots:** (0.55, 0.42, 0.1) "the great tree across the road"; (0.12, 0.62, 0.08) "Death, running with her axe"; (0.32, 0.62, 0.07) "the Rich Man's Son, riding".

## Scene s5: back in the city, the second dare (beats 30 to 34)

Beat 30 (EN p. 444): "When the Rich Man's Son had entered the city, he went to the King's Son, and said "Here is Death's food which I have saved for you.""
Beat 31 to 32: the King's Son says "That is a lie!" and sends him to the Rago's house.
Beat 33 (EN p. 444): "So the Rich Man's Son went and told his Father..."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro (D41), abyssal #030304 void, cracked soot clay, dying tallow #c87d32 light. The entrance court of a Hausa palace or great compound at evening: a plain flat-roofed mud-brick entrance hall with a rounded doorway, a swept earthen yard, a simple bench of mud along the wall, a low lamp-glow inside. Warm amber, soot sky. No people. 16:9.
- **Negative prompt:** shared plate list, plus a mosque front, a throne, a European castle.
- **Composition:** doorway at about (0.5, 0.48), a bench at (0.25, 0.6), open yard in the centre; two figures can stand either side of the doorway. Lamp wide and warm at lower left again (home is safe), but the shadows at the edges are deeper than in s1. Lower third dark earth, empty.
- **Camera:** beat 30 `artFocus` [0.5, 0.5], `artZoom` 1.1; beats 31 to 32 [0.5, 0.48], 1.25; beats 33 to 34 [0.3, 0.6], 1.15 (to the bench: the son talks to his father).
- **Alt text:** "The entrance court of a large compound in the evening, with a rounded doorway lit from inside, a mud bench and a swept earth yard."

**Figure cutout: the two sons at the door**
- **Prompt:** Flat solid-black silhouettes, like cut paper. Two young men standing a few paces apart in front of a doorway, one holding a small bundle toward the other, heads turned slightly away, no faces. Transparent background.
- **Negative prompt:** shared cutout list, plus a crown, a sword, a raised fist.
- **Placement:** about (0.4, 0.55) and (0.6, 0.55); bounding boxes clear of the bench and the caption third. Beats 33 and 34 show the empty plate (the father is not drawn).
- **Alt text (with the plate):** "Two young men stand a few paces apart before a doorway; one holds out a small bundle."
- **Hotspots:** (0.5, 0.48, 0.08) "the doorway"; (0.5, 0.55, 0.1) "the two sons".

## Scene s6: the Rago's house (beats 35 to 41)

Beat 35 (EN p. 444): "When he had arrived at the Rago's house, he saluted, and the Rago said "Ah! Rich Man's Son, welcome.""
Beat 37 (EN pp. 444-445): "...the Rago's Wife opened the door at the back of the house, and the Rich Man's Son galloped off, but the Rago was in the entrance-hall (6), and did not know that they had escaped."
Beat 38 (EN p. 445): "Just then another Stranger arrived, and saluted, and when he had done so, the Rago said "Welcome, welcome,"..."
Beat 40 (EN p. 445): "...he ran after him, calling out "O Rich Man's Son stop.""
Beat 41 (EN p. 445): "...you will not die until God kills you."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro (D41), abyssal #030304 void, cracked soot clay, dried blood-ember #a61e17 used sparingly, dying tallow #c87d32 light. The courtyard of a large mud-brick house at night, seen from the front: a wide entrance hall with a rounded doorway on one side, a back door on the far side standing open onto the dark, a few round houses, a thin amber lamp-glow far inside. A long, empty path leads out through the back door into the savanna. Very little light. No people, no animals. 16:9.
- **Negative prompt:** shared plate list, plus bones, a pot with a body, a table laid for a feast, blood on the ground, chains.
- **Composition:** entrance hall left (0.25, 0.45), back door right (0.78, 0.5) open onto a far path; the empty courtyard between (0.5, 0.58). Lamp narrow and low at lower left (`--lx` 0.28, `--ly` 0.66). Lower third dark earth, empty.
- **Camera:** beat 35 `artFocus` [0.25, 0.5], `artZoom` 1.2 (the hall and the greeting); beats 36 to 37 [0.5, 0.55], 1.0 (wide, nothing shown); beat 37 ends [0.78, 0.5], 1.3 (the open back door); beats 38 to 41 follow the path out to the right, 1.1 to 1.0.
- **Alt text:** "A walled courtyard of a large house at night, with an entrance hall on the left, an open back door on the right and a long empty path beyond it."

**Figure cutout: the rider escaping, and the Rago at a distance**
- **Prompt:** Flat solid-black silhouettes, like cut paper. A rider on a horse leaving through the back doorway at a gallop, small, seen from behind; much farther back, one tall man in a long robe standing at the entrance hall, seen from behind, no face. Transparent background.
- **Negative prompt:** shared cutout list, plus a weapon, a knife, a raised hand holding anything, a person lying down, a body, a clear face.
- **Placement:** rider at (0.78, 0.52) at the back door, small; the Rago at (0.25, 0.48), turned away, far from the rider. For beats 38 to 41 the rider small at (0.9, 0.55) far along the path and the Rago at (0.55, 0.58) running after, small and without detail. Bounding boxes clear of the caption third.
- **Alt text (with the plate):** "A small rider gallops out through the open back door; at the front hall, a tall man in a long robe stands with his back turned."
- **Hotspots:** (0.25, 0.45, 0.08) "the entrance hall"; (0.78, 0.5, 0.08) "the open back door"; (0.5, 0.58, 0.08) "the courtyard".
- **Never drawn (the beat 36 killing, the beat 38 intent):** no guest, no body, no knife, no blood, no pot. Beat 36 shows the empty courtyard in the dark.

## Scene s7: the gallop at the council door, and the empty ground (beats 42 to 50)

Beat 42 (EN p. 445): "Now when the Rich Man's Son had returned, he went to the King's Son, and said "I have been to the house of the Rago.""
Beat 44 to 48 (EN p. 446): "...the King's Son rode a Horse worth ten Slaves, the Rich Man's Son rode one worth twenty, and when they had come to the open space at the entrance of the council chamber (8)..."
Beat 48 (EN p. 446): "...his Horse neighed, and, when it had finished neighing, the King's Son and his Horse had disappeared, the neighing had carried them off, there was no one who knew where they had gone, he and his Horse."
Beat 50 (EN p. 446): "So the King mourned the loss of his Son."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro (D41), abyssal #030304 void, cracked soot clay, dried blood-ember #a61e17 used sparingly, dying tallow #c87d32 light. An open dusty square in front of the great door of a Hausa council compound in the morning, very early, with flat-roofed mud-brick walls around and a large carved wooden door at the back. A pale warm amber sky at the edge of dawn above a still near-black soot sky, an empty cleared ground in front with a faint pale mark of hooves. No people, no horses. 16:9.
- **Negative prompt:** shared plate list, plus a crowd, a crown, a throne, a flag, a dead horse.
- **Composition:** great door at (0.7, 0.42); open ground centre (0.4, 0.6); hoof-marks drift to the left (0.2, 0.62), ending in plain empty ground. Lamp at lower left is small but the dawn band begins to grow (use `--dawn` for the quiet close). Lower third dark earth, empty.
- **Camera:** beat 42 `artFocus` [0.5, 0.5], `artZoom` 1.0; beats 44 to 47 [0.55, 0.55], 1.2 (the ground); beat 48 [0.2, 0.62], 1.35 (the empty ground at left); beats 49 and 50 [0.5, 0.5], 1.0 (wide, still, quiet close).
- **Alt text:** "An open dusty square before a great carved door in the early morning, with mud-brick walls round it and a pale amber sky above."

**Figure cutout: the two riders**
- **Prompt:** Flat solid-black silhouettes, like cut paper. Two young men on two horses, side by side, one a little ahead, both small, seen from the side, no faces. Transparent background.
- **Negative prompt:** shared cutout list, plus a weapon, a crown, a fall from the horse, a clear face.
- **Placement:** the two riders at (0.4, 0.58) for beats 44 to 47; for beat 48 only the Rich Man's Son and his horse at (0.5, 0.58) and an empty patch of dusty ground at (0.2, 0.62) where the other rider was (told by the text, not drawn). No cutout for beats 49 and 50: the plate is empty.
- **Alt text (with the plate):** "Two young riders sit on their horses side by side in the square; then only one remains, and the ground at the left is empty."
- **Hotspots:** (0.7, 0.42, 0.09) "the great door of the council chamber"; (0.4, 0.58, 0.1) "the two riders"; (0.2, 0.62, 0.08) "the empty ground where the King's Son was".

## Questions for the Hausa reader (none answered)

- How do the people of the tale picture *Mutuwa* and her house? The print says only "her Children", a house with a door, a farm. Do not add a species, body or crown until said.
- What is a *rago* (the print's English: a man who kills a guest for the next)? How does his house look (an entrance hall *zaure*, a back door)?
- Do the buildings, the council door (*Fada*), the saddles and dress fit a Hausa town of the period (PL-7)?
- Is the stool a carved Hausa stool? Is the hammer a smith's hammer?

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
- Check the compound, the savanna trees and the dress fit the place and period (PL-7).
- Check each cutout face: a threat shows no brow, muzzle, ear or mouth, only two ember points (PL-1).

Not reviewed by a Hausa reader.

## Render log (25 Nov 2026, `date`: Wed Nov 25 18:40 WAT 2026; plate-renderer, agent-checked, not reviewed)

Tool: `scripts/render-plate.mjs`, `gemini-nano-banana-2.1`, direct Gemini Image API (probe HTTP 200). Orca: `orca status --json` answered, but no owner-started plate terminals were read; every image was rendered one at a time. Budget used: `config/pack.json` `plateTargetBytes` 250000 per image (all under); pack total 1,590,202 bytes of 8,000,000 `maxBytes` for 28 files. Scratch: `build/art-scratch/cheated-death/<scene>/`. Output: `public/art/cheated-death/<scene>.avif|webp` and `<scene>-creature.avif|webp`, all 1376x768 (sips). Cutouts keep alpha (webp `Alpha: 1`; avif alpha mean 0.14 to 0.34 per file, below 1, so transparent areas exist). Terms for every image: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).

Prompt prefix for all (D41): "Dark scratchboard woodcut engraving, Goya Black Paintings chiaroscuro, abyssal #030304 void, cracked soot clay, dried blood-ember #a61e17 used sparingly, dying tallow #c87d32 light." Then the scene text of the brief's Prompt line (plates) or Figure line (cutouts), with the shared negative lists (passed as `--negative`). The renderer appends its own "no creature / flat #00FF00 backdrop" suffix. Exact per-image prompt is the brief's Prompt text above plus this prefix, except where noted below.

| Image | Attempts | webp bytes | avif bytes | sha256 (avif, first 12) |
|---|---|---|---|---|
| s1 plate | 1 | 108006 | 44737 | b05b875217c0 |
| s1 cutout (young man and horse) | 1 | 36906 | 22916 | 440f30d67f7a |
| s2 plate | 1 | 96354 | 42159 | 6a62d1bb4a60 |
| s2 cutout (rider, three gifts) | 1 | 30784 | 22055 | 09209aba3299 |
| s3 plate | 1 | 174530 | 67336 | 3ea995029949 |
| s3 cutout (Death at door, farmers) | 3 | 40518 | 21427 | 3affac4585bd |
| s4 plate | 1 | 104232 | 44038 | 5362a585b47a |
| s4 cutout (rider, Death with axe) | 1 | 56956 | 33622 | c9487c410eb8 |
| s5 plate | 1 | 153678 | 61848 | ea3f5a4cca4d |
| s5 cutout (two sons) | 2 | 57268 | 30936 | 1164c107b3ba |
| s6 plate | 1 | 102728 | 43766 | 1dade3225abe |
| s6 cutout (rider, the Rago) | 2 | 28978 | 19595 | ab7453ec6c7b |
| s7 plate | 1 | 70922 | 34021 | ec1afed41a0a |
| s7 cutout (two riders) | 1 | 22400 | 17486 | fbc74ff87752 |

Notes and open flags (for visual-reviewer and the Hausa reader):
- s3 cutout: attempt 1 drew a door frame, wall slab and a visible face (rejected); attempt 2 drew a hooded reaper figure (rejected, brief forbids hood/reaper); attempt 3 prompt was changed to "tied head-wrap, not a hood", so it departs from the brief wording. The shipped figure is a stooping woman in a wrapper and head-wrap, face in shadow with two pale eye points, but a faint nose/lip profile edge is still visible (PL-1: open flag). Figure is large; rescale and move with `magick` to the doorway at (0.62, 0.46) (PL-2, PL-4); not done.
- s4 cutout: the backdrop came back dark grey-teal, not green; keyed with `magick -fuzz 5% -transparent rgb(64,68,68)`. Unkeyed original kept as `s4-creature-unkeyed.png` in scratch. A few small holes in the cloth hatching. Death's face is in shadow; she carries the axe over her shoulder (as the print says).
- s5 cutout: attempt 1 showed Western shirts and trousers and a gift box with a bow (rejected); attempt 2 prompt asked for Hausa robes and caps and a cloth bundle, a departure from the brief wording.
- s6 cutout: attempt 1 returned a textured dark backdrop that could not be keyed (rejected); attempt 2 asked for a plain bright green backdrop. s6 plate has reddish wall-base stains that may read as blood; the reviewer should check (no-gore rule).
- s7 plate: the track marks read as human footprints, not hooves; reviewer to check.
- s1 cutout: the young man's face is partly seen in profile (he is not a threat).
- PL-2/PL-3: no cutout has been composited over its plate or repositioned; bounding boxes are not yet checked against the placement in each scene section. PL-5 green-fringe count: not run. PL-7 architecture: not judged; Hausa reader to review (s5 and s7 gates carry geometric relief that looks Hausa-like, unverified).
- The tale JSON still has one scene; none of these images is wired in (needs the compiler's 7-scene split). `node scripts/make-tale-previews.mjs`: not run (PR-6, no build lane check done).

### Retry round 1 (Wed Nov 25 18:54:54 WAT 2026; plate-renderer, agent-checked, not reviewed)
Answers the first review (docs/evidence/visual/plates-cheated-death.md). Tool: `scripts/render-plate.mjs`, gemini-nano-banana-2.1, probe HTTP 200. Terms for every image below: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Budget: pack.plateTargetBytes 250000 per image, all under; folder total  1567163 bytes for       30 files (maxBytes 8,000,000). Scratch: build/art-scratch/cheated-death/<scene>/ (fixed composites in .../fix/).

Method (PL-4): s1, s4, s6 cutouts were NOT re-rendered; they were trimmed, rescaled and moved with magick in plate coordinates (1376x768, bottoms all above y=576). s6 Rago also lifted with gamma 1.5 for contrast on the wall. s4 and s6 plates: red pixels (r>1.3g, r>1.3b, g<0.62r, lower half) desaturated with a blurred mask (s4 road now reads as a dark track, s6 wall-base stains gone). s2, s3, s5 cutouts and the s7 plate were re-rendered; extra s7 one-rider cutout rendered for beat 48.

| Image | Attempts this round | Prompt (shared prefix + key text) | bbox on 1376x768 | webp bytes | avif bytes | sha256 avif (12) |
|---|---|---|---|---|---|---|
| s1-creature | 0 | magick rescale 37% to (0.4,0.52) | 276x249+412+275 | 15616 | 8638 | 42bea891625e |
| s2-creature | 2 | chroma-green first prompt: one rider from behind, exactly one stool, one hammer, one bundle; magick 28% to (0.5,0.54). First attempt came back on a dark backdrop that could not be keyed (rejected) | 91x168+642+331 | 6990 | 3502 | c09641340e7d |
| s3-creature | 2 | chroma-green first: stooping woman, back three-quarter, head turned away, no nose/lips/chin; far farmers with hoes; split and placed (0.62,0.42) and (0.25,0.6). First attempt had a dark unkeyable backdrop (rejected) | 719x334+212+174 | 18478 | 10690 | bab133868c9d |
| s4-creature | 0 | magick split and rescale 45%: Death (0.12,0.5), rider (0.32,0.5) | 500x301+75+234 | 40680 | 22766 | 2c06cae082f7 |
| s5-creature | 2 | chroma-green first: two Hausa men in babban riga and caps, full length, small, wide margin; magick 45% to (0.5,0.52). First attempt dark backdrop (rejected) | 407x305+484+247 | 21152 | 9715 | 894a8b54a58e |
| s6-creature | 0 | magick split: Rago 48% at (0.25,0.48), rider 70% at (0.5,0.5), gamma 1.5 | 479x330+278+204 | 18440 | 10311 | 63952ab620ab |
| s7-creature | 0 | magick rescale 60% to (0.4,0.5), two riders for beats 44 to 47 | 373x300+364+234 | 17514 | 10777 | 63129bfc9727 |
| s7-creature-one | 2 | chroma-green first: one young rider on one horse from the side, robe and turban, no face; magick 42% to (0.5,0.5), for beat 48. Face area is a blank pale oval (faceless) after render | 242x261+567+254 | 14838 | 7229 | ccc95bb7249f |
| s4 | 0 | recolour of the s4 plate (red road desaturated) | - | 149174 | 43330 | a3dba8861bac |
| s6 | 0 | recolour of the s6 plate (wall-base red removed) | - | 146708 | 43412 | d819a41ffd92 |
| s7 | 1 | new plate: open dusty square before a carved council door, dawn band, ground smooth, bare, no marks, no prints, no tracks; the hoof-mark line the brief asks for was dropped on purpose because the first render drew footprints | - | 161268 | 37287 | c548211d2260 |

Green fringe (opaque g>0.4 and g>1.3r,b): 0 in all eight cutouts (PL-5). Flags: s3 Death is a bust (waist up) from behind with a bowed head-wrap, not full length; the compiler or reviewer should confirm it reads at the doorway. s7-creature-one is an extra file for beat 48; the compiler wires it. Hotspots must be re-derived from the shipped plates and these new boxes (PL-6). Not run: reader check at 360/390/1440, Hausa-reader review, commercial-use terms.

## Update 27 Nov 2026: `death-horror` rejected
- `death-horror` (untracked shelf plate) is moved, not deleted, to `build/art-scratch/cheated-death/rejected/`. Reason: it drew Death as a European Grim Reaper (reviewer 27 Nov, owner ruling 5). The 1914 Hausa text and the 1913 English give Death no appearance: Death "came out" and speaks. Do not draw one until a Hausa reader says how.
- The shelf and home card now use the existing `s4` plate (the great tree on the road).
- Owner ruling 4 stands: the `s4` cutout head is acceptable as it is for launch.

## Update 3 Dec 2026: MAI-Image-2.7 void set (all plates of this tale replaced)

Owner ruling 3 Dec 2026: every scene plate re-rendered in the `void` direction (pitch black, one dying clay lamp ember, no moon, no blue). Tool for every plate below: **MAI-Image-2.7** (Azure AI Foundry), text-to-image, 1344x768, one attempt each unless a line says otherwise, then scaled to 1376 wide and centre-cropped to 768 high (`magick`) and encoded to WebP + AVIF. Prompts are the verbatim strings sent, copied from `prompts.json` in the scratch folder named per plate. The `*-creature` cutouts were not touched.

- Commercial-use terms: NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Model is in preview.
- Review: no Hausa reader has seen any of these plates (PL-7: mud architecture, dress and the zaure need that check). Not yet looked at by the visual-reviewer.
- Labelled "AI-assisted art" in the reader (UI-3).

### `s1`
- Date: 2026-12-03T02:12:26.898Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/cheated-death__s1.png`.
- Shipped: `public/art/cheated-death/s1.webp` 62142 B, `public/art/cheated-death/s1.avif` 51155 B, 1376x768.
- Prompt (verbatim): "A walled Hausa city at dusk slipping into pitch night, a black sky with one dull ember line at the horizon. Flat-roofed mud-brick houses, a gateway at the right and a large tree at the left stand round a bare dusty open ground. The ground beneath the tree at the left-centre is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s2`
- Date: 2026-12-03T02:13:03.565Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/cheated-death__s2.png`.
- Shipped: `public/art/cheated-death/s2.webp` 55188 B, `public/art/cheated-death/s2.avif` 46213 B, 1376x768.
- Prompt (verbatim): "A dark track runs across dry grass towards a fading ember line on the horizon, past a thatched workshop shelter with a bench on the left and a bare tree on the right, almost black. The middle of the track is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s3`
- Date: 2026-12-03T02:13:41.470Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/cheated-death__s3.png`.
- Shipped: `public/art/cheated-death/s3.webp` 63060 B, `public/art/cheated-death/s3.avif` 48005 B, 1376x768.
- Prompt (verbatim): "Hoed furrows and a low broken wall lie in front of round thatched houses on a black evening. The doorway of one house stands open into total black, with the glow of a fire far inside, and in the black of the doorway stand two faint sunken eye points, nothing else visible. No other figure in sight. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s4`
- Date: 2026-12-02T19:36:40.124Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/creatures/death-closeup-horror.png`.
- Shipped: `public/art/cheated-death/s4.webp` 79454 B, `public/art/cheated-death/s4.avif` 55322 B, 1376x768.
- Prompt (verbatim): "A tight, claustrophobic shot: a faceless, towering figure of Death draped in tattered black indigo cloth steps directly out of pitch blackness toward the viewer; the head is bowed under the headcloth so the face is an empty black void; a heavy iron-and-wood woodcutter's axe catches one razor sliver of orange ember light. Not a European Grim Reaper, no scythe, no skull. No road, no scenery. Pure pitch-black soot darkness, about ninety-five percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila). Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, distorted anatomy half-swallowed by the dark, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light."

### `s5`
- Date: 2026-12-03T02:14:17.121Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/cheated-death__s5.png`.
- Shipped: `public/art/cheated-death/s5.webp` 43954 B, `public/art/cheated-death/s5.avif` 37218 B, 1376x768.
- Prompt (verbatim): "The front of a large mud-walled Hausa compound at evening, nearly black, with carved geometric patterns, pinnacles and an arched doorway lit from inside by a failing lamp. A mud bench runs along the wall at the left. The ground in front of the doorway is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s6`
- Date: 2026-12-03T02:14:53.268Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/cheated-death__s6.png`.
- Shipped: `public/art/cheated-death/s6.webp` 67946 B, `public/art/cheated-death/s6.avif` 51696 B, 1376x768.
- Prompt (verbatim): "A cracked earth courtyard at night, almost black. At the left a wall with a wide arched doorway shows a single small dying lamp inside; round thatched houses stand in the middle; at the right an open back door gives onto a pale path that runs away into the dark. In the black of the left doorway, behind the lamp, a very tall faceless indigo-wrapped shape stands motionless. No other figure. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s7`
- Date: 2026-12-03T02:15:34.206Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/cheated-death__s7.png`.
- Shipped: `public/art/cheated-death/s7.webp` 76306 B, `public/art/cheated-death/s7.avif` 51619 B, 1376x768.
- Prompt (verbatim): "An open dusty square at the first grey hint of morning, still nearly black, with cracked mud-brick walls round it and a large carved wooden double door at the right. The ground is smooth and empty, with one thin dull ember line under a black sky. No person or figure. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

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
