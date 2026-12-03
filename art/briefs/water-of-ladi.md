# Plate brief: water-of-ladi

Written 25 Nov 2026 (no shell in this lane; the date is the one the session start hook printed, 2026-11-25). Not rendered. Tool: to be filled by whoever generates (the pipeline default in `.kiro/steering/art-direction.md` is `scripts/render-plate.mjs` with `models/gemini-nano-banana-2.1`; not run). Commercial-use terms: unverified until a person fills them. Label in the product: "AI-assisted art". Direction: D41 (Blood & Ash Northern Folk-Horror: Goya Black Paintings, dark scratchboard woodcut, chiaroscuro).

Source: Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913), vol. 2, story 23, told by Malam Shaihu; EN pp. 14-24, HA pp. 14-24. Title: "The Water of Ladi" (Ruwan Ladi). Content notes: eating people, death. Fright level `night`; the compiled `fright.dread` is all 0 (19 beats), no events, no clip, no interactive. The brief therefore keeps every plate quiet and uneasy rather than peaked: dread comes from the closed doorway and the dark outside it, not from a revealed monster.

The compiled tale (`public/data/tales/water-of-ladi.json`) has one scene (`s1`, "Plate pending", alt "Plate not yet made."; outside the 5 to 9 guideline, D3). This brief proposes six scenes (`s1` to `s6`) for the compiler to split into. I read beats 1 to 7 individually in the JSON (they all sit on `s1` today). Beat numbers from 8 on are not stated here: later beats are mapped by page and by a quote of the English, and the compiler assigns the numbers. Nothing in the tale JSON has been changed.

## How each scene is built (two images)

1. An EMPTY plate: setting, lamp and soot palette only. No animal, no figure, no text, no lettering. Objects the print names (thorns across a door, a calabash, a tree, a pool, waist-beads and cloth) are allowed only where a scene says so.
2. A creature CUTOUT: transparent background (generate on flat chroma green and key it, PL-5), one creature or one small group, pose given. The engine places it in plate coordinates (PL-2): lay the figure out inside its 1376x768 canvas, composite over the plate and check the bounding box sits in the target aperture, clear of other figures and of the caption third (PL-3). Fix a position by `magick` rescale and move, not a new render (PL-4). Compare at 360 px wide (PL-6). Re-derive hotspots from the shipped plate.

Style for every plate (D41): abyssal void black `#030304`, cracked soot-stained clay, bone `#e2dcd2` highlights, dried blood-ember `#a61e17` used sparingly, faint dying tallow lamp `#c87d32`. Dark scratchboard woodcut engraving with Goya-like heavy shadow. 16:9 (1376x768). Lower quarter pitch dark and quiet for the caption. No cozy gouache warmth, no gloss, no cartoon, no photoreal. Lamp: `--lx` `--ly` given per scene; the lamp is a small dying tallow glow, the dark is wide.

Creatures (as the print gives them; add nothing): the hyena (kura; the print says "she" for the one that ate the girl), a hunched, sloping-backed scavenger; the lion (zaki), who gives the hyena the lisp medicine and later tears the hyena open (never drawn); elephants (giwa), bush-cows (bauna) and other wild animals at the pool; the hunter's grown son/brother, a young man with a calabash (not a creature, drawn as a silhouette figure only, no face).

Threat rule (PL-1, D41): a threat shows no readable face. The hyena is a bowed or turned-away shape with two tiny unblinking pale-ash pinpoint eyes at most and the faintest glint of teeth only if the lamp edge catches it; no open jaw, no bared-teeth close-up.

**Violence is never drawn.** The hyena swallowing the girl (beat 6 in the compiled tale), the lion tearing the hyena in two, the elephant bringing up what she ate, and the animals trampling one another at the pool are told by the text and by darkness and sound only: the plate for those beats shows the closed door, the lamp edge, dust, or an empty path. No blood, no wound, no torn body, no open jaw, no carcass, in any plate or cutout. (`baby-witch-town` has its own absolute rule, FRIGHT-R6.1; this tale follows the same practice for its killings, `fright-and-safety`.)

Shared negative prompt (plates): gore, blood, wound, torn body, carcass, bones, any animal, any person, any face, bared teeth, open jaw, real person, text, lettering, logo, watermark, modern objects, plastic, caricature, cartoon eyes, anime, photoreal, glossy 3D, cozy warm gouache, storybook, mosque front, Southwest adobe, castle, European cottage, snow, pine forest, palm jungle.

Shared negative prompt (cutouts): background scenery, ground shadow, second copy of the same creature, readable face, cartoon eyes, bared teeth, open mouth, blood, wound, entrails, text, watermark, gore, caricature, photoreal, glossy 3D, flat grey paper-blob shape, green fringe on the edge.

Open questions for the Hausa reader: how a hunter's hut in the bush (`gida tsakar daji`) with a thorn-blocked doorway should look for this period (a round mud-and-grass hut with a low door, thorn branches piled in the opening, is the assumption); what a `goran magani` (magic calabash) should look like; the print's "elephant of the town" refrain is not drawn.

## Scene s1: the hunter's hut in the bush, the door stopped with thorns (beats 1, 2, 3)

Beat 1 (EN p. 14): "This story is about the water of Ladi. A certain hunter made a hut in the middle of the bush. He begat two children."
Beat 2 (EN p. 14): "He died and left them, a girl and a boy. ... always the man (when) he went to hunt (and) left his sister in the house, took thorns, (and) shut up the entrance to the door."
Beat 3 (EN p. 14): "If he returned from the bush then he said, ' Fatsimata, Fatsimata, Magira, open the door for me to enter ... '"

**Empty plate**
- **Prompt:** Dark scratchboard woodcut with Goya-like chiaroscuro. A lone round mud-walled hut with a thatched roof in the middle of dense night bush, cracked soot-stained clay wall, a low doorway at the front stopped with a heap of dry thorn branches. Abyssal void-black bush all around, a few bone-pale tree trunks, a faint dying tallow glow from one small point near the doorway. No person, no animal, no face. 16:9.
- **Negative prompt:** shared plate list, plus a fence of a village, a second hut, a lit window, a smoking fire.
- **Composition:** hut left of centre at about (0.42, 0.52); doorway at (0.42, 0.6) with the thorn heap, clear of detail; open path of pale beaten earth running out to the right (0.8, 0.6) toward the bush for the hunter leaving. Lamp low at (`--lx` 0.42, `--ly` 0.62). Lower quarter earth and shadow, empty.
- **Camera:** beat 1 `artFocus` [0.5, 0.5], `artZoom` 1.0; beat 2 [0.42, 0.6], 1.3 on the thorn-stopped door; beat 3 [0.5, 0.55], 1.1.
- **Alt text:** "A round mud-walled hut with a thatched roof stands alone among dark bush at night. Its low doorway is stopped with a heap of thorn branches."
- **Hotspots:** (0.42, 0.6, 0.07) "the doorway stopped with thorns"; (0.42, 0.4, 0.09) "the hunter's hut".

**Creature cutout: none for this scene.** (The hunter's son leaving is not drawn; the empty path carries it.)

## Scene s2: the door at night, the hyena outside (beats 4, 5, 6)

Beat 4 (EN p. 14): "Now of a truth the hyena overheard (him). One day he went to the bush."
Beat 5 (EN p. 14): "Then the hyena came and said, ' Fajimata, Fajimata, Majia, open je door for me ... ' But the girl said, ' No, I have known you,"
Beat 6 (EN p. 16): "you are the hyena.' Then the hyena went off, (and) went to the lion. She received from the lion medicine for curing a lisp ... So the maiden opened the door, and the hyena seized her, (and) swallowed her."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut, close on the same hut doorway at night: cracked clay frame, a heap of dry thorn branches in the opening, a thin vertical seam of faint tallow light along the door edge from inside. Beyond the doorway on the right, deep void-black bush with no shape in it. Cold bone-pale moonless dust on the ground. No animal, no person, no face. 16:9.
- **Negative prompt:** shared plate list, plus claw marks, scratches like wounds, blood on the ground, a torn door, an open door with a figure.
- **Composition:** door at about (0.38, 0.55); void at the right (0.78, 0.5) where the cutout sits, kept dark enough that the hyena is found only with the lamp. Lamp at (`--lx` 0.4, `--ly` 0.6), small and trembling. Lower quarter dark.
- **Camera:** beat 4 `artFocus` [0.7, 0.5], `artZoom` 1.0 (the empty bush); beat 5 [0.55, 0.52], 1.2; beat 6 [0.38, 0.55], 1.5 on the door seam and then pull back to the empty ground. The seizure is never shown: the door stays shut or the frame stays on the dark.
- **Alt text:** "A hut doorway at night, stopped with thorn branches, a thin line of faint light along its edge. To the right, dark bush with nothing visible in it."
- **Hotspots:** (0.38, 0.55, 0.07) "the thorn-stopped door"; (0.78, 0.5, 0.08) "the dark beyond the door".

**Creature cutout: the Hyena (outside the door)**
- **Prompt:** One hyena, sloping back and heavy shoulders, long thin legs, head low and turned away from the viewer toward the door, standing still in profile, body a cracked-bark and sinew silhouette, two tiny unblinking pale-ash pinpoint eyes only if the head is turned enough to catch them, no muzzle detail, no ears detail, transparent background, scratchboard edge.
- **Negative prompt:** shared cutout list, plus lunging pose, open jaw, a girl, a doorway with a body, a bite.
- **Placement:** about (0.78, 0.52), bounding box inside the right dark aperture, clear of the door (0.38) and the caption third. For beat 6 the cutout is removed or turned fully away; the act is not shown.
- **Alt text (with the plate):** "At the edge of the dark, a hunched hyena stands with its head bowed toward the thorn-stopped door."

## Scene s3: the brother returns, silence, and the empty doorway (beats 7, 8)

Beat 7 (EN p. 16): "And the elder brother of the girl returned from the bush and said, ' Fatsimata, Fatsimata, Magira, open the door for me ... ' Then he was silent ; he repeated it again ; he did not hear her answer,"
Beat 8 (EN p. 18, mapped by quote): "till (he repeated the words) three times, then he tried hard (and) opened the door. He entered, he did not see the maiden."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut. The hut doorway seen from the bush side at the first grey of dawn-before-light: the thorn heap pulled half aside, the dark interior of the hut a void, a calabash-sized pale shape is NOT drawn. Cold bone-pale ground, one small dying tallow glow low at the threshold. Total stillness. No person, no animal, no face. 16:9.
- **Negative prompt:** shared plate list, plus a body, a pool of blood, scattered belongings that read as a struggle.
- **Composition:** doorway at about (0.5, 0.52); the interior void at (0.5, 0.55); a clear patch of earth in front (0.5, 0.7) for the figure. Lamp at (`--lx` 0.5, `--ly` 0.66). Lower quarter dark.
- **Camera:** beat 7 `artFocus` [0.5, 0.5], `artZoom` 1.0; beat 8 [0.5, 0.55], 1.4 into the doorway.
- **Alt text:** "The dark doorway of the hut, its thorn heap pulled aside, nothing visible inside."
- **Hotspots:** (0.5, 0.55, 0.08) "the empty doorway".

**Creature cutout: the elder brother (the hunter's son) at the door** (a figure, not a creature)
- **Prompt:** One young Hausa man seen from behind in silhouette, standing at the doorway, plain period tunic and a round-bellied calabash carried at his hip, head slightly bowed, no face, transparent background.
- **Negative prompt:** shared cutout list, plus a weapon raised, caricature of dress, modern clothing, a readable face.
- **Placement:** about (0.5, 0.68), small and low, clear of the doorway void and the caption third.
- **Alt text (with the plate):** "A young man, seen from behind with a calabash at his hip, stands before the dark doorway."

## Scene s4: the mouth of the hyena's den, the beads and cloth (beat 9)

Beat 9 (EN p. 18, mapped by quote): "Then he came out, lifted his calabash, and travelled until he reached the mouth of the hyena's den. He saw the girl's waist-beads and cloth lying at the mouth of the hole. And he said, ' This thing the hyena did,' and he passed on."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut. A low mound of cracked red-black earth in the bush with the mouth of a burrow, a black arch of void at its foot, tangled roots across it. At the mouth, on the bare ground, a small coil of waist-beads and a folded dark cloth, the only light a faint tallow glint on the beads. No animal, no person, no face. 16:9.
- **Negative prompt:** shared plate list, plus blood, bones, a skull, torn cloth, a hand.
- **Composition:** den mouth at about (0.58, 0.58), the beads and cloth at (0.58, 0.68); path in from the left (0.2, 0.6). Lamp at (`--lx` 0.5, `--ly` 0.66). The death is not shown; the beads and cloth are the only trace and are laid neatly, not scattered. Lower quarter dark.
- **Camera:** `artFocus` [0.58, 0.64], `artZoom` 1.3.
- **Alt text:** "The dark mouth of a burrow in a mound of earth, with a small coil of beads and a folded cloth on the ground in front of it."
- **Hotspots:** (0.58, 0.68, 0.05) "waist-beads and cloth"; (0.58, 0.56, 0.08) "the mouth of the den".

**Creature cutout: none.** (The young man passing on is not redrawn; the empty den carries the beat.)

## Scene s5: the pool dried, the boy in the tree, the animals come (beats 10, 11, 12, 13)

Beat 10 (EN p. 18, mapped by quote): "Now there was a certain pool where all the wild animals of the place were wont to drink water ... He lifted up his magic calabash and scooped up all the water there, (and) went and climbed up a tree and was sitting there."
Beat 11 (EN pp. 18, 20): "Then a herd of elephants came ... 'You there, elephant, where are you going to ? ' She replied, ' I am going to the water of Ladi.' And he said, ' The water of Ladi has dried up. ..."
Beat 12 (EN p. 20): "When you have given up to me the one who ate my sister, then I have given you back the water of Ladi.' So the elephant brought up the grass she had eaten ... and lay down, she was panting."
Beat 13 (EN p. 20): "A herd of bush-cows came up, and the boy said (to one), ' You, bush-cow, where are you going ? ' ... Whatever herd of wild animals came it was so ..."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut. A dried-out waterhole in open bush at night: a wide shallow bowl of cracked pale clay, no water, bone-pale ground. At the right edge a single tall gnarled tree with a thick low fork in its branches. Void-black sky, a faint tallow glow low on the horizon. No animal, no person, no face. 16:9.
- **Negative prompt:** shared plate list, plus water, a reflection, bones, a skeleton, a camp.
- **Composition:** dry pool bowl across the centre, mid plane (0.4, 0.6) wide enough for a herd to stand in a loose row; tree at (0.82, 0.4) with a fork at (0.82, 0.38) for the boy; path in from the left (0.1, 0.6). Lamp at (`--lx` 0.35, `--ly` 0.64). Lower quarter dark.
- **Camera:** beat 10 `artFocus` [0.5, 0.55], `artZoom` 1.0; beat 11 [0.7, 0.45], 1.3 (tree and the herd); beat 12 [0.45, 0.6], 1.2; beat 13 [0.5, 0.58], 1.0.
- **Alt text:** "A dry, cracked waterhole under a night sky, with one tall twisted tree at the right edge."
- **Hotspots:** (0.4, 0.62, 0.12) "the dry pool"; (0.82, 0.4, 0.08) "the tree where the boy sits".

**Creature cutouts: the Boy in the tree; the Elephant; the Bush-cow**
- **Prompt (boy):** One young Hausa man in silhouette sitting in the fork of a tree, a round calabash held in his lap, head bowed and turned away, no face, transparent background, scratchboard edge.
- **Prompt (elephant):** One large elephant in profile, heavy and still, skin cracked like dry bark, head low, standing with ears slightly folded, tiny pale-ash pinpoint eye in the dark, no tusks pointed at the viewer, transparent background.
- **Prompt (bush-cow):** One bush-cow (wild buffalo) in profile, heavy-shouldered, horns swept down and back, head low and bowed, face swallowed in shadow, transparent background.
- **Negative prompt:** shared cutout list, plus vomit shown, trampled animals, a stampede, a herd overlapping into one blob.
- **Placement:** boy in the fork at about (0.82, 0.38); the elephant at about (0.4, 0.6), the bush-cow at about (0.55, 0.62) (they are never in frame together with overlap; separate cutouts shown per beat). Bounding boxes clear of the tree, of each other and of the caption third.
- **Alt text (with the plate):** "A boy sits in a tree above a dry waterhole while a heavy elephant stands below in the dark, head low."

## Scene s6: the hyena's herd, the lion, the water poured out, the meat (beats 14 to 19)

Beat (EN p. 20, mapped by quote): "There remained the house of the hyena. Then they came up ; the hyena which had eaten his sister was in front ; she was in great haste to come (and) drink water."
Beat (EN p. 22, mapped by quote): "Silence reigned until (he had repeated it) three times. She did not answer. But the lion got angry, and he sprang, (and) caught her, (and) tore her in two, and the maiden came forth. And the lion said, 'Behold your sister.' So he (the hunter) poured out the water for them because he had found his sister alive."
Beat (EN pp. 22, 24, mapped by quote): "Thereupon the wild beasts began to rush to the water to drink, the great ones trampled on the little ones, many died. And the boy got down ... he collected meat, till he was weary. He went to another town and summoned help. ... That is it. Off with the rat's head."

**Empty plate**
- **Prompt:** Dark scratchboard woodcut. The same dry waterhole bowl, now dim and hushed, the lamp edge catching a thin dark trickle of water running into the cracked clay (no pool, no reflection), the great tree at the right, and in the far void a faint grey of first light at the horizon. A swept, empty pale-ash dust cloud low over the ground at the centre hides the ground. No animal, no person, no face, no body. 16:9.
- **Negative prompt:** shared plate list, plus bodies, a heap of dead animals, meat, blood, a lion, a torn animal.
- **Composition:** waterhole bowl across the centre (0.4, 0.6); trickle of water at (0.4, 0.65); tree at (0.82, 0.4); clear ground to the left (0.18, 0.62) for the lion and the hyena. Lamp at (`--lx` 0.38, `--ly` 0.64); toward the last beats the lamp grows slightly wider and the grey of first light rises at the horizon (the quiet close of the tale). Lower quarter dark.
- **Camera:** first beat `artFocus` [0.3, 0.6], `artZoom` 1.2; the lion beat [0.25, 0.6], 1.3 then pull to [0.5, 0.65] 1.0 on the trickle; last beats [0.5, 0.5], 1.0.
- **Alt text:** "A dry waterhole at the first grey of morning, a thin trickle of water running into the cracked clay, a tall twisted tree at the right and a low cloud of dust over the ground."
- **Hotspots:** (0.4, 0.65, 0.07) "the water poured out"; (0.82, 0.4, 0.08) "the tree".

**Creature cutouts: the Lion (standing over the hyena, turned away); the Hyena (in front of the herd); the young man and his sister (together, at the end)**
- **Prompt (lion):** One lion in profile, heavy and still, mane a mass of dark sinew-like strands, head turned away from the viewer so no face is seen, scarred shoulder, transparent background; standing, not pouncing.
- **Prompt (hyena):** One hyena, sloping back, head bowed and turned away, standing at the dry water's edge, no face, transparent background.
- **Prompt (the two together):** Two Hausa young people, a young man and a young woman, standing side by side in silhouette seen from behind, a round calabash at the young man's hip, plain period dress, no faces, transparent background.
- **Negative prompt:** shared cutout list, plus a pouncing pose, a torn animal, an open jaw, a girl emerging from a body, any wound, entrails.
- **Placement:** lion at about (0.22, 0.58), hyena at about (0.38, 0.62) (the pair never touching, bounding boxes apart); the pair at about (0.62, 0.62) for the last beats; all clear of the tree (0.82) and the caption third. The seizing and tearing are never drawn: the lion cutout is shown still and turned away, and the frame cuts to the empty trickle.
- **Alt text (with the plate):** "At the dry waterhole's edge a lion stands still with its head turned away, near a hunched hyena. Later, two young people stand together beneath the lightening sky."

## Scene ids

s1, s2, s3, s4, s5, s6

## Provenance block (to be filled by whoever generates)

- Tool / model: not run; pipeline default `models/gemini-nano-banana-2.1` via `scripts/render-plate.mjs`.
- Prompt: as written per scene above.
- Date: brief written 2026-11-25; render date to be filled.
- Commercial-use terms: unverified.
- Label: AI-assisted art.

Not reviewed by a Hausa reader.

## Render log

Rendered 2026-11-25 (date from `date`, WAT) by plate-renderer, one image at a time. Tool: `scripts/render-plate.mjs`, model `gemini-nano-banana-2.1` (Direct Gemini Image API; probe HTTP 200). Orca not used. Budget read from `config/pack.json`: `plateTargetBytes` 250000, `maxBytes` 8000000; every file is under 250000 B and the folder is 2036 KB on disk. Terms for every image: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Label: AI-assisted. Checks are "agent-checked" by eye on the scratch PNGs only; not reviewed by a person. Output sizes 1376x768; AVIF/WebP made with `avifenc -q 55` and `cwebp -q 55`, files in `public/art/water-of-ladi/`; scratch PNGs in `build/art-scratch/water-of-ladi/<scene>/`.

Prompt prefix for plates: "Dark scratchboard woodcut engraving with Goya-like chiaroscuro, abyssal void black #030304, cracked soot-stained clay, bone-pale highlights, faint dying tallow glow." Suffix for s2 to s6: "Lower quarter pitch dark and empty. No person, no animal, no face. 16:9." Negative for plates: the shared plate list above (s1 adds a second hut, a lit window, a smoking fire). Scene sentences used verbatim in the command: s1 hut with thorn-stopped door and pale path; s2 close doorway, seam of light, void bush to the right; s3 doorway in grey before dawn, thorns pulled half aside; s4 burrow mound, neat waist-beads and folded cloth; s5 dry cracked waterhole and a tall tree at right; s6 same waterhole with a thin trickle, first light, low dust cloud.

| Image | Files (webp / avif bytes) | Attempts | sha256 (first 16, avif) |
|---|---|---|---|
| s1 plate | s1.webp 100458 / s1.avif 94901 | 1 | e44b81190589caf3 |
| s2 plate | s2.webp 167760 / 144976 | 1 | 3c5a0003e3354495 |
| s3 plate | s3.webp 156714 / 131584 | 1 | 0c82146db0425340 |
| s4 plate | s4.webp 199270 / 158031 | 1 | c1a4e67969def0ea |
| s5 plate | s5.webp 122562 / 106447 | 1 | 39090b5b20e39664 |
| s6 plate | s6.webp 74278 / 71401 | 1 | 25c28ec92e1aa3a8 |
| s2 cutout: hyena | s2-creature.webp 72958 / 66012 | 1 | f0b1a3dd03deb466 |
| s3 cutout: elder brother (figure) | s3-creature.webp 23356 / 22250 | 2, then keyed by `magick` (PL-4) | cbe3867c66c2b23d |
| s5 cutout: elephant | s5-creature.webp 86060 / 76145 | 2 | 27bcd7e2f5717441 |
| s6 cutout: lion | s6-creature.webp 87410 / 79919 | 1 | 4f1a84db1cade1a3 |

Cutout prompts (exact start, all "Dark scratchboard woodcut engraving, Goya-like."): s2 "One hyena, sloping back and heavy shoulders, long thin legs, head low and turned away from the viewer, standing still in profile, body of cracked-bark and sinew texture, two tiny unblinking pale-ash pinpoint eyes only, no muzzle or ear detail, full body in frame with margin." s3 (attempt 2) "One lone young Hausa man seen from behind in silhouette, full body from head to feet, plain period tunic, a round-bellied calabash at his hip, head slightly bowed, no face. Figure only, isolated, with no frame, no border and no background panel." s5 (attempt 2) "One large elephant seen in profile facing away to the left, head bowed very low so the face and eye are hidden in deep shadow, trunk hanging down and curled in, ears folded, skin cracked like dry bark, heavy and still, full body in frame with margin." s6 "One lion in profile, heavy and still, mane a mass of dark sinew-like strands, head turned away from the viewer so no face is seen, scarred shoulder, standing not pouncing, full body in frame with margin."

Rejected and kept out of `public/`: s3 attempt 1 (woodcut frame box around the figure; `build/art-scratch/water-of-ladi/s3/attempt1/`); s3 attempt 2 came back opaque (olive backdrop), so it was keyed with `magick -fuzz 14% floodfill` from the four corners (unkeyed copy kept in attempt1/); s5 attempt 1 (clear eye and forward tusks, a readable face, PL-1; kept in `s5/attempt1/`).

Checks: all six plates viewed, none shows a creature, person, face, text or gore. Cutouts have an alpha channel (`magick identify -format %A` gives `Blend`). Open points for the owner, the Hausa reader and the visual reviewer: (1) the hyena's head is bowed but its muzzle and ear are still visible, and it has two faint pale eyes, so check it against PL-1; (2) the elephant is a normal-looking one, not "bark-skinned" horror; (3) s1 and s3 plates carry a small candle or flame as the lamp point, and s4 has a reddish clay mound; (4) hotspot positions and cutout placement must be re-derived from the shipped plates (PL-3, PL-6; cutouts fill the whole 1376x768 canvas and are not yet laid out in plate coordinates, PL-2); (5) not rendered: the boy in the tree, the bush-cow, the s6 hyena and the s6 young pair (the shared hyena cutout `s2-creature` can serve s6); (6) the hut and thorn door need the Hausa reader's check (PL-7); (7) `public/data/tales/water-of-ladi.json` still has one scene `s1`, so the compiler must split it into s1 to s6 and carry the alt text (PL-9). Not run: avifenc/cwebp size retries (first try fit), `make-tale-previews.mjs`, any build or test.

### Retry 1 (2026-11-25, WAT): s2 cutout (hyena), answering the review verdict "REJECTED: s2" (PL-1)

Tool: `scripts/render-plate.mjs`, `gemini-nano-banana-2.1` (probe HTTP 200). Attempts used for this retry: 1. Replaces `public/art/water-of-ladi/s2-creature.webp` and `.avif` (old webp kept at `build/art-scratch/water-of-ladi/s2/retry1/old-s2-creature.webp`). Files: s2-creature.webp 33194 B, s2-creature.avif 35184 B (both under `plateTargetBytes` 250000 from `config/pack.json`); 1376x768; alpha `Blend`; avif sha256 first 16: ccd4f1acf4bcf154.

Prompt: "Dark scratchboard woodcut engraving, Goya-like. One hyena seen from directly behind and slightly from the side, its whole head turned fully away and lowered below the shoulder line so the head is a dark featureless mass with no ear, no muzzle and no eye visible, sloping back and heavy shoulders, long thin legs, standing still, the entire body very dark charcoal-black with cracked-bark and sinew texture and only a few faint bone-pale scratch highlights along the spine, nothing pale or bright. Full body in frame with margin, isolated." Negative: background scenery, ground shadow, second hyena, readable face, visible eyes, visible ear, visible muzzle, nose, snout outline, three-quarter head, looking at viewer, pale mottled body, bone-white fur, bared teeth, open mouth, blood, wound, gore, text, watermark, photoreal, cartoon, green fringe.

Agent-checked by eye over grey at 700 px: body is charcoal-black with cracked-bark texture, head bowed low, no eyes visible, no teeth, no gore. A small pointed ear and the dark muzzle outline can still be seen in silhouette at the right edge of the head, but with no eye points; the reviewer must judge this against PL-1. Still to do (PL-2, PL-4): lay the cutout out in plate coordinates with `magick`. Terms: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Not reviewed by a person.

### Layout fix, D41 cutouts (2026-11-25, plate-renderer, `magick` only, no re-render; PL-2, PL-3, PL-4, PL-5)

Source: the accepted keyed scratch PNGs `build/art-scratch/water-of-ladi/<scene>/<scene>-creature.png`. Steps: keep the largest alpha component only (area threshold 3000, drops edge specks), trim, resize, place on a transparent 1376x768 canvas, encode `cwebp -q 55` and `avifenc -q 55`. Old full-canvas files kept in `build/art-scratch/water-of-ladi/prelayout/`; laid-out PNGs and composites in `build/art-scratch/water-of-ladi/layout/`. Caption quarter starts at y=576; every bottom edge is above it.

| Cutout | Bounding box (WxH+X+Y) | Target (brief) | Files (bytes) | sha256 (first 16) | Fringe |
|---|---|---|---|---|---|
| s3 elder brother | 78x210+649+360 (bottom 570) | (0.5, 0.68), small and low, in front of the doorway void | webp 5104 / avif 3609 | webp ebc20be5c885f12b / avif f68a31f28d98d635 | 0 |
| s5 elephant | 400x318+350+257 (bottom 575) | (0.4, 0.6), clear of the tree (x 0.83) | webp 21988 / avif 18738 | webp 9e17618efe5a39cc / avif e3321021578e8efd | 0 |
| s6 lion | 438x290+84+284 (bottom 574) | (0.22, 0.58), clear of the pool and tree | webp 18680 / avif 17383 | webp 316092164545c95d / avif 3bb224e7ab0c1288 | 0 |

All under `plateTargetBytes` 250000 (`config/pack.json`); 1376x768, alpha `Blend`. Brother sits slightly above the brief's 0.68 centre (centre y 0.62) so his feet end above the caption quarter. Green and teal fringe: the lion had about 3900 teal edge pixels (a green-only test missed them); they were neutralised to grey and the alpha eroded 1 px; teal test now 0 on all three. Composites looked at full size and at 360 px: `build/art-scratch/water-of-ladi/layout/s3-comp-full.png`, `s3-comp-360.png`, `s5-comp-full.png`, `s5-comp-360.png`, `s6-comp-full.png`, `s6-comp-360.png`. Not run: the browser reader; hotspots not re-derived (PL-6 s6 trickle note stands). Agent-checked only. Terms: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).

### s2 hyena cutout removed from ship (2026-11-25)

Rejected twice (PL-1). Moved, not deleted, to `build/art-scratch/water-of-ladi/s2/rejected/`: `s2-creature.webp` 33194 B sha256 4614b6e172f94013, `s2-creature.avif` 35184 B sha256 ccd4f1acf4bcf154. s2 ships its plate only; the s6 hyena is still not rendered. NOT rendered: boy, bush-cow, s6 hyena, s6 young pair.

## Update 27 Nov 2026: `s3` plate replaced (owner ruling 6)
- Tool: MAI-Image-2.7 (Azure AI Foundry). Prompt: lost for this replaced 27 Nov `s3` plate; superseded by the 3 Dec 2026 update below, which records the new prompt (not logged in the repo or scratch). Source `build/art-scratch/mai-marketing/mkt-water-of-ladi-s3-cinema.png` (27 Nov 2026 about 02:45 WAT, from file times).
- Output: `public/art/water-of-ladi/s3.avif` 128236 B (sha256 9c5c12e37d5f...) and `.webp` 123556 B (23667cafe633...), 1376x768. This fixes the old `s3.webp` of 156714 B, which was over the 150,000 B limit.
- Alt text carried into `public/data/tales/water-of-ladi.json` (PL-9): "A round thatched mud hut at night under a pale moon, thorn branches heaped against both its sides and a small lamp burning on the step of its doorway. A young man, seen from behind with his head bowed, stands in the doorway." The old alt (grey sky before dawn, thorn heap pulled aside, empty arch) no longer described the plate.
- Cutout check (PL-3): the `s3-creature` figure composites in the doorway, back to the viewer, inside the aperture. Not re-derived: hotspots (none in the tale file for s3).
- Style flag for the owner: this plate is photographic, not etched. It is a fourth look beside the etched plates (reviewer 27 Nov: three styles that do not sit together).
- Terms: AI-assisted art (MAI-Image-2.7); commercial-use terms NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Needs the Hausa reader's check of the hut (PL-7).

## Update 3 Dec 2026: MAI-Image-2.7 void set (all plates of this tale replaced)

Owner ruling 3 Dec 2026: every scene plate re-rendered in the `void` direction (pitch black, one dying clay lamp ember, no moon, no blue). Tool for every plate below: **MAI-Image-2.7** (Azure AI Foundry), text-to-image, 1344x768, one attempt each unless a line says otherwise, then scaled to 1376 wide and centre-cropped to 768 high (`magick`) and encoded to WebP + AVIF. Prompts are the verbatim strings sent, copied from `prompts.json` in the scratch folder named per plate. The `*-creature` cutouts were not touched.

- Commercial-use terms: NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Model is in preview.
- Review: no Hausa reader has seen any of these plates (PL-7: mud architecture, dress and the zaure need that check). Not yet looked at by the visual-reviewer.
- Labelled "AI-assisted art" in the reader (UI-3).

### `s1`
- Date: 2026-12-03T02:23:38.049Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/water-of-ladi__s1.png`.
- Shipped: `public/art/water-of-ladi/s1.webp` 100224 B, `public/art/water-of-ladi/s1.avif` 68663 B, 1376x768.
- Prompt (verbatim): "A round cracked-clay Hausa hut with a thatched roof stands among bare pale trees at night, almost black. Its low doorway is stopped with a heap of thorn branches, a small flame burns on the ground beside it, and a pale path runs off to the right. No one is in sight. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s3`
- Date: 2026-12-03T02:24:21.211Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/water-of-ladi__s3.png`.
- Shipped: `public/art/water-of-ladi/s3.webp` 54750 B, `public/art/water-of-ladi/s3.avif` 43031 B, 1376x768.
- Prompt (verbatim): "A round thatched mud hut at night under a black sky with no moon, thorn branches heaped against both its sides and a small lamp ember burning on the step of its doorway. The doorway is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s4`
- Date: 2026-12-02T19:37:46.421Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/creatures/water-of-ladi-horror.png`.
- Shipped: `public/art/water-of-ladi/s4.webp` 110216 B, `public/art/water-of-ladi/s4.avif` 73263 B, 1376x768.
- Prompt (verbatim): "Looking straight down into a pitch-black stone-lined well in a Hausa compound; one wavering oil-lamp reflection on the black water is broken by pale, elongated drowned fingers and faint staring eyes rising from the water; nothing else is visible. Pure pitch-black soot darkness, about ninety-five percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila). Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, distorted anatomy half-swallowed by the dark, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light."

### `s5`
- Date: 2026-12-03T02:24:55.199Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/water-of-ladi__s5.png`.
- Shipped: `public/art/water-of-ladi/s5.webp` 50390 B, `public/art/water-of-ladi/s5.avif` 40335 B, 1376x768.
- Prompt (verbatim): "A wide dry waterhole of cracked pale clay under a black sky with a dull ember band on the horizon, and a tall twisted tree at the right. The edge of the waterhole at the left-centre is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `s6`
- Date: 2026-12-03T02:25:29.808Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/water-of-ladi__s6.png`.
- Shipped: `public/art/water-of-ladi/s6.webp` 71064 B, `public/art/water-of-ladi/s6.avif` 46432 B, 1376x768.
- Prompt (verbatim): "The same dry waterhole of cracked clay in the last dark before dawn, a thin trickle of water running into the cracks at its far side, a low cloud of dust at the left, the twisted tree at the right. The left edge and left-centre is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

# water-of-ladi s6 re-render (draft brief entry; art/briefs is not writable to the plate-renderer lane)

### `s6` (re-render, supersedes the contact-sheet file)
- Date: 2026-12-03 (call at 2026-12-03T15:05:28Z, HTTP 200). Tool: MAI-Image-2.7 (art/tools mai-fullset style and negative text, one call, 1344x768).
- Supersedes: the earlier `public/art/water-of-ladi/s6.webp` (71064 B) / `s6.avif` (46432 B), which was a 14-thumbnail contact sheet, not a scene.
- Shipped: `public/art/water-of-ladi/s6.webp` 67812 B sha256 aa4b4b4acee4dbc30e19d1f9d8d681ebd93c8c52e1af8fdd21af14b62ff8555b; `s6.avif` 50132 B sha256 e30628fea10f45489d9e4c1d51b45fd50dcbc34b2b835ed8bbb726d8079cecb0; both 1376x768 (resize to width, centre crop), under plateTargetBytes 250000 (config/pack.json).
- Prompt (verbatim): "One single full-frame wide photograph of one scene: a wide dry waterhole of cracked pale clay in the last dark before dawn, a thin trickle of water running into the cracks at its far side, a low cloud of dust at the left, a tall twisted tree at the right, a faint grey line of first light on the horizon. The left edge and left-centre is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture, no grid, no collage, no contact sheet, no multiple panels, no borders."
- Check (agent-checked, by eye): one full-frame scene; no creature, person, face, text, gore. Left and left-centre ground is empty. Composite with `s6-creature.webp` (lion bbox 438x290+84+284) viewed: `docs/drafts/water-of-ladi-s6-3dec-composite.jpg`. The lion stands on the empty left ground, clear of the trickle and tree; feet end at y about 0.74, just above the caption quarter.
- Notes: the model added a thatched hut wall at the right edge and a small lit clay lamp on a mud step at the bottom right (not in the prompt). The cutout is an engraved grey lion over a photographic plate, a style gap that existed before (PL-6).
- Terms: AI-assisted art (MAI-Image-2.7); Commercial-use terms NOT confirmed by the owner. AI-assisted; no Hausa reader has reviewed this plate (hut at right needs PL-7 check).

## Suggested alt text change (tale JSON; not edited)
Current alt is accurate except it omits the hut and lamp. Optional replacement: "The same dry waterhole in the grey of first light, a thin trickle of water running into the cracked clay at its far side, a low cloud of dust at the left, the twisted tree at the right and the wall of a thatched hut beside a small clay lamp. At the left edge a lion stands still in profile, its face hidden by its mane."
Cutout placement: no change needed.
