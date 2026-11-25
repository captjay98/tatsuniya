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

Style for every plate: hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9 (1376x768), lower third dark and quiet for the caption. Not photoreal, glossy or cartoon. The lamp (`--lx`, `--ly`) is the light that shrinks as the road goes toward Death; it reveals, the painting does not. Setting: Hausa walled city and savanna, mud-brick compounds with flat roofs and rounded corners, thorn and acacia trees, red-brown earth. No gore in any image.

Shared negative prompt (plates): gore, blood, wound, corpse, skull, skeleton, grim reaper, scythe, hood and cloak, European stock monster, any person, any face, text, lettering, watermark, logo, modern objects, plastic, caricature, cartoon eyes, anime, photoreal, glossy 3D, mosque front, Southwest adobe, castle, European cottage, snow, pine forest, palm jungle.

Shared negative prompt (cutouts): background scenery, ground shadow, face detail, eyes drawn as a cartoon, bared teeth, blood, wound, skull, skeleton, scythe, hood, text, watermark, gore, caricature, photoreal, glossy 3D, green fringe on the edge.

Staging rule (my reading of the print; cultural and fright steering): the killing of the guest at the Rago's house (beat 36), the Rago's intent to kill the Rich Man's Son (beat 38), and the "twelve Slaves" the father offers to feed the Rago (beat 33 to 34) are never drawn, silhouetted or hotspotted. Those beats show a dark doorway, an entrance hall, an empty courtyard or a closed gate. Nothing in this tale is drawn as cruelty to a person; the people at the door are shown at a distance, in silhouette, without a face.

## Scene s1: the two sons of the city (beats 1 to 9)

Beat 1 (EN p. 441): "There was once a very Rich Man, there was no other in the whole city so rich, and he had a Son."
Beat 5 (EN pp. 441-442): "Now there was a certain town where Death lived, with her Children, and whosoever went there never returned."
Beat 7 (EN p. 442): "Then the Rich Man's Son told his Father, and said "Listen to what the King's Son said to me when we were at the games (1)..."" (beats 1 to 9: the two sons, the dare, the father's offer, the saddled horse).

**Empty plate**
- **Prompt:** Hand-painted gouache with woodcut warmth. A Hausa walled city at dusk seen from an open space inside the wall: flat-roofed mud-brick compounds, a wide entrance gate in the middle distance, a large shade tree, a bare dusty ground where games and a saddled horse could stand. Warm lamp-amber low in the sky, near-black soot above. No people, no animals. 16:9.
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
- **Prompt:** Hand-painted gouache. A long red-brown track across open savanna, dry grass and a few thorn trees, with a low mud-brick workshop yard (a roof of thatch on poles, a rough bench) to the left and a bare tree with dry branches to the right. Amber light fading low in the west, soot sky. No people, no animals. 16:9.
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
- **Prompt:** Hand-painted gouache with woodcut warmth. A compound of mud-brick houses at the edge of farmland on a dark evening: hoed furrows in the foreground, a low wall, a doorway of a round house standing open into black, a cooking fire's glow far inside. Very little light; the sky near-black soot, a thin amber line at the horizon. No people, no animals. 16:9.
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
- **Prompt:** Hand-painted gouache with woodcut warmth. A narrow red-brown road at night across savanna, hemmed in dark on both sides, with a single huge tree standing across the road in the middle distance, its roots and branches filling the track; a low mound of earth in the far distance. A thin amber band at the horizon, otherwise near-black soot. No people, no animals. 16:9.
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
- **Prompt:** Hand-painted gouache. The entrance court of a Hausa palace or great compound at evening: a plain flat-roofed mud-brick entrance hall with a rounded doorway, a swept earthen yard, a simple bench of mud along the wall, a low lamp-glow inside. Warm amber, soot sky. No people. 16:9.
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
- **Prompt:** Hand-painted gouache with woodcut warmth. The courtyard of a large mud-brick house at night, seen from the front: a wide entrance hall with a rounded doorway on one side, a back door on the far side standing open onto the dark, a few round houses, a thin amber lamp-glow far inside. A long, empty path leads out through the back door into the savanna. Very little light. No people, no animals. 16:9.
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
- **Prompt:** Hand-painted gouache with woodcut warmth. An open dusty square in front of the great door of a Hausa council compound in the morning, very early, with flat-roofed mud-brick walls around and a large carved wooden door at the back. A pale warm amber sky at the edge of dawn above a still near-black soot sky, an empty cleared ground in front with a faint pale mark of hooves. No people, no horses. 16:9.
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
