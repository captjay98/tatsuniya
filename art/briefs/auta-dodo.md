# Plate brief: auta-dodo

Status: all five scenes of the compiled tale (`town`, `compound`, `lair`, `dawn`, `court`) are briefed below under "Production briefs, scenes 1 to 5" (written 2026-11-24, date taken from the audit step's `date -u` run; this step had no shell). The scene `lair` test plate and creature block that follow were written earlier and are kept as they were. No plate for `town`, `compound`, `dawn` or `court` exists yet. Art direction: `.kiro/steering/art-direction.md`. Review: every plate needs the owner's Hausa-reader review before it ships. Label in the product: "AI-assisted art".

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


---

# Production briefs, scenes 1 to 5

Written for the compiled tale `public/data/tales/auta-dodo.json` (16 beats, five scenes), after the audit step ended VERDICT: PASS. Quotes are the printed English of each beat. Nothing here adds an event, creature or object the text does not state. Content notes on the tale: killing, eating people, slavery, beating, marriage/wives, death; none of it is drawn.

**Shared style (all five plates).** Hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9 (1376x768). Not photoreal, glossy or cartoon. Lower third dark and quiet for the caption. Hausa town of the period: mud-walled (banco) compounds, thatched and flat roofs, a zaure (entrance porch), thorn and acacia trees, grain bins of plastered mud, clay pots, calabashes. Dress plain and period-fitting, drawn small and mostly in silhouette; no caricature.

**Shared negative prompt.** gore, blood, wounds, a clear face on the Dodo, a clear face on any threat, real person, portrait of an identifiable person, text, lettering, watermark, modern objects, European architecture, caricature, exaggerated features, photoreal, glossy, 3D render, cartoon, anime.

**Dodo in every plate.** The Dodo is never painted in the plates. Where it is present in the story (`lair`, `dawn`), the plate is the empty scene and the creature is the separate cutout (see "Creature `dodo`" above), revealed by the lamp. Horns, if shown, are single smooth curves, never antlers.

## Scene `town`: The town and the grain-bins

- **Beats:** 1.
- **Beat 1 (EN p. 408):** "A certain Dodo came to the town, and began calling out “In this town who is able to fight with me ?” And the whole of the People hid, and at night they even lay in the grain-binns (1)."
- **Prompt:** A Hausa walled town at night seen from a low rise: mud-walled compounds with closed doors and shuttered gaps, round plastered grain bins standing in the yards, thorn trees against a near-black sky, no person in the open, no light in any doorway except one low ember glow at the left edge. A wide dark gap in the thorn trees beyond the last wall, empty. Hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9, lower third dark and quiet.
- **Negative prompt:** shared negative prompt, plus: a creature, a figure standing in the street, a crowd.
- **Composition:** Lamp (`--lx`, `--ly`) about 0.18, 0.55 (the ember glow at the left). Threat is absent from the plate; the empty gap beyond the walls at about 0.78, 0.45 is where the unseen caller is. The grain bins sit mid plane, centre and right. Lower third (y 0.67 to 1.0) is dark packed earth.
- **Camera:** beat 1 `artFocus` [0.5, 0.5], `artZoom` 1 (as compiled). Optional slow drift toward the gap, [0.62, 0.48], `artZoom` 1.1, only when motion is allowed.
- **Alt text:** A walled Hausa town at night. Doors are shut, round mud grain bins stand in the yards, and a small ember glow shows at the left. Beyond the last wall the dark is empty.
- **Hotspots (x, y, radius):** a grain bin, 0.46, 0.52, 0.07, "Grain-bin (the people hid in them)"; the dark gap, 0.78, 0.45, 0.08, "Where the calling comes from".

## Scene `compound`: The Old Woman's compound

- **Beats:** 2, 3.
- **Beat 2 (EN pp. 408-409):** "Now a certain boy called Auta [Little Mite] heard about this, and he came and stopped at the house of an Old Woman in the town. And when night came, and Dodo was calling out “Who is my equal in this town?” Auta said “I am.”"
- **Beat 3 (EN p. 409):** "But the Old Woman said “Are you mad, Boy? Come into the house quickly, Dodo is coming.” But Auta said “You go to sleep in peace.”"
- **Prompt:** The yard of an Old Woman's mud compound at night: a low doorway into the house on the right with a faint ember glow inside, a small slight boy seen from behind sitting on a mat in the yard, facing the entrance porch, an old woman reduced to a silhouette in the house doorway with one hand raised, a clay pot and a calabash on the ground. Near-black sky, thorn tree over the wall. Hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9, lower third dark and quiet.
- **Negative prompt:** shared negative prompt, plus: a creature, a face turned to the viewer, a child drawn as a caricature.
- **Composition:** Lamp about 0.70, 0.52 (the doorway ember). The boy at about 0.42, 0.62, small, back to the viewer. The porch (zaure) at the left edge, about 0.12, 0.50, open to a dark where the unseen caller waits. Lower third dark.
- **Camera:** beat 2 `artFocus` [0.42, 0.58], `artZoom` 1.05. Beat 3 `artFocus` [0.62, 0.52], `artZoom` 1.15, toward the old woman and the doorway.
- **Alt text:** A mud-walled yard at night. A small boy sits on a mat with his back to us. In the doorway of the house an old woman, only a dark shape, holds up one hand. A faint ember glows inside, and the porch at the left opens onto darkness.
- **Hotspots:** the boy, 0.42, 0.62, 0.07, "Auta [Little Mite]"; the old woman at the doorway, 0.72, 0.50, 0.07, "The Old Woman"; the porch, 0.12, 0.50, 0.08, "The entrance porch (zaure)".

## Scene `lair`: The zaure porch and Dodo in the dark

- **Beats:** 4, 5, 6, 7, 8. This is the high-dread run (dread 0.55 to 0.95; peaks on beats 5 and 8).
- **Beat 4 (EN p. 409):** "Then he picked up seven stones, and put them in the fire, and Dodo was calling out, and Auta answering back, until at last Dodo came up close to the door !"
- **Beat 5 (EN p. 409):** "Then Dodo said “Where is he who is equal to me?” And Auta replied “See me.”"
- **Beat 6 (EN p. 409):** "Then Dodo stooped down, so that he might enter the porch to seize Auta, but Auta took one of the stones and threw it into his mouth, and when Dodo had swallowed it, he went outside again and stood up."
- **Beat 7 (EN p. 409):** "Then again Dodo said “Who is equal to me?” And Auta replied “I am equal to you.” So Dodo again tried to enter the porch, but Auta took another stone, and threw it, and Dodo swallowed it, and went outside again."
- **Beat 8 (EN p. 409):** "And Dodo kept on coming, and Auta kept on throwing stones until the seven were finished. Then Dodo went outside again, and stayed until the dawn, when he died. [But Auta went out during the night and cut off Dodo's tail, and hid it in the house.]"
- **Production prompt (empty plate; use the `lair` render-log findings above):** The inside of a mud-walled entrance porch (zaure) seen from within, at night: a small fire on the ground in the foreground with seven round stones lying in the embers, the porch opening a tall dark arch ahead, thorn trees and a ruined mud wall faintly visible beyond it, the sky near black. The arch is empty. No creature, no figure. Hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9, lower third dark and quiet.
- **Negative prompt:** shared negative prompt, plus: a creature in the plate, eyes, antlers, a boy in the plate, text.
- **Composition:** Lamp about 0.42, 0.70 (the fire in the foreground, low). The arch opening at about 0.60, 0.40, tall. The threat sits in the mid plane just outside the arch, about 0.62, 0.38, as the separate cutout: a stooping near-black silhouette with two faint ember eyes, shown only inside the lamp aperture. The seven stones read as seven small warm points in the embers. Lower third dark.
- **Camera:** beat 4 `artFocus` [0.45, 0.62], `artZoom` 1.1 (the fire and stones). Beat 5 `artFocus` [0.60, 0.42], `artZoom` 1.25 (the arch, the lamp narrows). Beat 6 `artFocus` [0.60, 0.40], `artZoom` 1.3. Beat 7 `artFocus` [0.55, 0.45], `artZoom` 1.2. Beat 8 `artFocus` [0.5, 0.5], `artZoom` 1.0 (pulls back as the night ends).
- **Alt text:** A small fire burns low in a mud porch, with seven round stones lying in the embers. Ahead, a tall dark archway opens onto thorn trees and a night sky. Nothing is lit beyond the arch.
- **Hotspots:** the stones, 0.42, 0.72, 0.08, "Seven stones in the fire"; the archway, 0.60, 0.40, 0.10, "The porch opening (zaure)". No hotspot on the creature.
- **Note for the Hausa reader (carried from the test):** the first Dodo cutout came back with stag-like antlers. The horns must be single smooth curves; the Dodo's shape is yours to approve.

## Scene `dawn`: Dawn and the dead Dodo

- **Beats:** 9, 10, 11, 12. Dread falls (0.30 to 0.05). Nothing is a threat here; the plate is grey light and relief, with the Dodo seen small and far.
- **Beat 9 (EN p. 409):** "Now in the morning, the Women came out of their houses to go to the stream, but, as they were going, they saw Dodo lying where he had died. Then they put their hands to their mouths and gave the alarm, calling out “U, U, U.”"
- **Beat 10 (EN p. 409):** "Then the King told the Drummers to beat the assembly, and said to his Soldiers “Go to where Dodo is, and see if he be alive or not, to him who has killed him I will give ten Slaves.”"
- **Beat 11 (EN pp. 409-410):** "But as each one came near, his Horse saw Dodo, and at once bolted, until at last the Sa(r)rikin Karma (2), the Swordsman, came, and when he had examined Dodo, he saw that he was lifeless, so he went and said to the Townsmen “Come, look, he is dead.”"
- **Beat 12 (EN p. 410):** "So then they all arose, and their Horses also, and went to where Dodo was."
- **Prompt:** A path outside a Hausa town at first light, the sky a pale ash grey with a thin amber line at the horizon, thorn trees, a long low mound lying across the path in the middle distance, very large and dark, seen from far and foreshortened so that no face or detail shows, covered in half shadow. In the foreground a few small women silhouettes with calabashes on their heads stop on the path, one with her hand raised to her mouth. Far behind them the town wall and a faint drum shape on a rooftop. Hand-painted gouache or woodcut warmth, soot and ash with a little ember amber, 16:9, lower third dark and quiet.
- **Negative prompt:** shared negative prompt, plus: the Dodo's head, face or eyes, a severed tail, a wound, a close view of the body.
- **Composition:** Lamp (`--lx`, `--ly`) about 0.50, 0.30 (the amber horizon line, the lamp is nearly spent; `--dawn` rises). The large dark mound sits mid plane at about 0.58, 0.55. Women foreground left at about 0.22, 0.70. Lower third dark path earth.
- **Camera:** beat 9 `artFocus` [0.30, 0.62], `artZoom` 1.1 (the women). Beat 10 `artFocus` [0.78, 0.40], `artZoom` 1.1 (the town edge and the drum). Beat 11 `artFocus` [0.58, 0.55], `artZoom` 1.15 (toward the mound, the bolting horses stay off plate). Beat 12 `artFocus` [0.5, 0.5], `artZoom` 1.
- **Alt text:** Early morning on a path outside a Hausa town. A few women with calabashes on their heads have stopped, one with her hand raised to her mouth. Far ahead a huge dark shape lies across the path. A thin amber line shows on the horizon.
- **Hotspots:** the women, 0.22, 0.70, 0.08, "The Women going to the stream"; the dark shape on the path, 0.58, 0.55, 0.10, "Dodo, lying where he died"; the town wall, 0.85, 0.40, 0.07, "The town".

## Scene `court`: The King's search and the reward

- **Beats:** 13, 14, 15, 16. Dread is 0.05 to 0; the last beat has no event and no peak.
- **Beat 13 (EN p. 410):** "Then the King sought all over the city, but could not find his Slayer, until one Man said “I heard a certain Boy answering Dodo back from the Old Woman's house.”"
- **Beat 14 (EN p. 410):** "So the King said “Is that so? Go to the house, and see, and if the Boy is there bring him.”"
- **Beat 15 (EN p. 410):** "So they went and brought Auta, and he brought Dodo's tail, and showed it to the King."
- **Beat 16 (EN p. 410):** "Then the King chose ten Slaves and gave them to him, he brought his Daughter and married her to him, and he chose a house and gave it to him. That is all."
- **Prompt:** The open courtyard before a Hausa ruler's palace at morning: a tall banco entrance hall with a decorated lintel and a raised seat in shadow, the King shown only as a seated silhouette in a wide robe and turban, no face, attendants as small standing silhouettes at either side, a small slight boy standing alone in the foreground with something long and dark held across his two hands (the tail, shown only as a plain dark length, no cut end visible). Warm low sun, soot-brown and amber, a calm lit space. Hand-painted gouache or woodcut warmth, 16:9, lower third dark and quiet.
- **Negative prompt:** shared negative prompt, plus: an identifiable ruler, a visible face, a wound, a cut end, chains, shackles or any depiction of the ten Slaves being bound, a bride drawn in detail.
- **Composition:** Lamp (`--lx`, `--ly`) about 0.55, 0.45, the widest of the tale (the lamp is open, `--dawn` high). The King's seat at about 0.62, 0.38 in the entrance hall. The boy foreground at about 0.38, 0.66, small. Lower third dark courtyard earth.
- **Camera:** beat 13 `artFocus` [0.62, 0.40], `artZoom` 1.1. Beat 14 `artFocus` [0.62, 0.40], `artZoom` 1.2. Beat 15 `artFocus` [0.42, 0.62], `artZoom` 1.15. Beat 16 `artFocus` [0.5, 0.5], `artZoom` 1 (pulls back and rests).
- **Alt text:** A palace courtyard in morning light. A king, only a dark seated shape, sits in the shadow of a tall entrance hall with attendants standing at each side. In front, a small boy stands holding a long dark shape across his hands.
- **Hotspots:** the King's seat, 0.62, 0.38, 0.09, "The King"; the boy with the tail, 0.38, 0.66, 0.08, "Auta, with Dodo's tail"; the entrance hall, 0.60, 0.30, 0.10, "The King's entrance hall".

## Provenance (all five scenes)

- **Tool:** to be filled by whoever generates each plate. For the earlier `lair` renders see the render log above.
- **Prompt:** as written in each scene above; the exact prompt run is recorded here by the person who runs it.
- **Date:** brief written 2026-11-24 (from the audit step's `date -u`; no shell in this step). Generation dates: not run.
- **Commercial-use terms:** `unverified` for `town`, `compound`, `dawn` and `court` until a person fills them. For the `lair` renders, see the render log above.
- **Label in the product:** AI-assisted art.
- **Files expected:** `art/auta-dodo/town.avif`, `compound.avif`, `lair.avif`, `dawn.avif`, `court.avif` (not made; not run).
- Check not run: `verify-tales` and the staging test were not run in this step; this brief has no baby-witch-town material.

Not reviewed by a Hausa reader.


---

# Update 2026-11-24: empty plates and separate creature cutouts (all five scenes)

Source of scenes: `public/data/tales/auta-dodo.json` (`scenes` block: `town`, `compound`, `lair`, `dawn`, `court`). This update supersedes the earlier text only where it put a creature or text in a plate. Rule for every plate below: setting, lamp and soot palette, no creature, no text, no lettering. The only creature in the tale is the Dodo; it is briefed as a separate cutout (transparent background, one creature, one pose) for the two scenes where the text shows it present. No text states that the Dodo is seen in `town`, `compound` or `court`, so those get no cutout. This brief has no baby-witch-town material; for that tale violence is never drawn (FRIGHT-R6.1), darkness and sound only, and its own brief says so.

## Empty plate briefs

- **`town` (beat 1):** as written above. Empty. No creature, no figure in the street. Lamp about 0.18, 0.55.
- **`compound` (beats 2, 3):** as written above. No creature. The boy and the Old Woman stay small silhouettes; they are people, not a creature. Lamp about 0.70, 0.52.
- **`lair` (beats 4 to 8):** as written above. Empty porch, fire, seven stones, empty arch. No creature, no eyes, no boy.
- **`dawn` (beats 9 to 12):** change from the earlier prompt: the plate is now empty of the Dodo. Prompt: A path outside a Hausa town at first light, pale ash-grey sky, a thin amber line at the horizon, thorn trees, a long clear stretch of path across the middle distance, left empty and slightly darker where the Dodo will be composited. A few small women silhouettes with calabashes on their heads stop on the path in the foreground, one with a hand raised to her mouth. Far behind, the town wall and a faint drum shape on a rooftop. Hand-painted gouache or woodcut warmth, soot and ash with a little ember amber, 16:9, lower third dark and quiet. Negative prompt: shared negative prompt, plus: any creature, a large mound, a body, text. Composition: the empty path area at about 0.58, 0.55 (cutout anchor); women at about 0.22, 0.70. Hotspot "Dodo, lying where he died" at 0.58, 0.55, 0.10 sits on the cutout, not the plate.
- **`court` (beats 13 to 16):** as written above. No creature. The tail is a plain dark length held by the boy, no cut end, and is part of the plate, not a cutout.

## Creature cutout briefs (separate, transparent background)

Shared: one creature, one pose, flat solid backdrop for `magick` alpha extraction, then transparent WebP, 1376x768 canvas, no text, no ground shadow, no props, no second figure. Hand-painted gouache or woodcut warmth. The Dodo is a towering ogre shape, a near-black silhouette, never a clear face, no gore. Horns: if shown, heavy single smooth curves like bull or ram horns, never branching. The shape is for the Hausa reader to approve. The reader reveals it only inside the lamp aperture. The same cutout may be reused for `dodo-magic-door` only if that tale's brief and a Hausa reader accept it.

Shared negative prompt (cutout): deer antlers, stag antlers, branching antlers, tines, tree-like horns, a clear face, mouth, teeth, gore, blood, wounds, background scenery, ground, shadow on the ground, text, watermark, photoreal, 3D render, cartoon, anime, a real person.

### Cutout `dodo-lair` (scene `lair`, beats 5 to 8)

- **Pose:** stooping forward at the waist as if to enter a low porch, head lowered and turned slightly away so no face reads, arms hanging heavy, standing at the arch. Faint ember eyes only. Beat 8 reuses this cutout with the lamp dimmed; no second pose is asked for.
- **Placement in plate:** mid plane just outside the arch, about 0.62, 0.38.
- **Prompt:** The Dodo of the Hausa folk-tale Auta da Dodo: a towering giant ogre shape, tall and heavy, stooping forward at the waist, head lowered and turned slightly aside, a solid near-black silhouette with two faint ember amber eyes, never a clear face, no gore. On its head a pair of heavy smoothly curved bull or ram horns sweeping outward and forward, each a single unbranched curve tapering to a point. Single figure on a flat plain backdrop of one solid colour, nothing else in the frame. Hand-painted gouache or woodcut warmth.
- **Existing render:** the 21 Nov antlered cutout is rejected; the production run command is in "Creature `dodo`" above (`lair-creature-horns.png`, not run in this step).
- **Alt text:** (decorative inside the plate; the plate's alt text carries the scene) A tall dark stooping shape with two faint ember eyes.

### Cutout `dodo-dawn` (scene `dawn`, beats 9 to 12)

- **Pose:** lying on its side along the ground, long and still, seen from a distance and foreshortened, head end turned away and in shadow, no face, no eyes lit, no visible wound, no severed part. The horns, if visible, are the same single curves. Beats 9 to 12 say he is lifeless; nothing here moves.
- **Placement in plate:** across the path, mid plane, about 0.58, 0.55, low and wide.
- **Prompt:** The same Dodo of the Hausa folk-tale Auta da Dodo, lifeless, lying on its side along the ground, very large, long and still, seen from far away and foreshortened, a solid near-black silhouette in half shadow, head end turned away and dark, no eyes visible, no face, no gore, no wound. Heavy smoothly curved bull or ram horns, single unbranched curves. Single figure on a flat plain backdrop of one solid colour, nothing else in the frame. Hand-painted gouache or woodcut warmth.
- **Negative prompt:** shared cutout negative prompt, plus: lit eyes, an open mouth, a severed tail, a cut end, a close view of the body, a standing pose.
- **Alt text:** A huge dark shape lying still along the path.

### No cutout

`town`, `compound`, `court`: no creature is shown in the printed text. Not briefed.

## Provenance for this update

- **Tool:** to be filled by whoever generates. Primary tool in `art-direction`: `scripts/render-plate.mjs` with `models/gemini-nano-banana-2.1`. Not run in this step (no image generated).
- **Prompt:** as written above; the run is recorded by the person who runs it.
- **Date:** brief updated 2026-11-24 (date taken from the session start line, 2026-11-24T05:16Z; `date` not run in this step).
- **Commercial-use terms:** `unverified` for every new plate and cutout until a person fills them. Plates are labelled AI-assisted.
- **Files expected:** `art/auta-dodo/town.avif`, `compound.avif`, `lair.avif`, `dawn.avif`, `court.avif`; cutouts `public/art/creatures/` names to be set by the compiler (not made; not run).

Not reviewed by a Hausa reader.

## Render log, 2026-11-24 (fallback tool)

Primary tool `scripts/render-plate.mjs` (gemini-nano-banana-2.1) failed: the key in the environment was rejected (API_KEY_INVALID, HTTP 400). On the parent session's instruction the documented fallback was used: `agy` 1.5.14, model `gemini-4-hydrogen-high`, effort high, `--print-timeout 300s --mode accept-edits`, one call per image, run in `build/art-scratch/auta-dodo/<scene>/`. Date: 2026-11-24 (06:20 to 06:31 WAT, from `date` and file times). Attempts: 1 per image. Prompts: the scene and cutout prompts written above, wrapped in "Generate ONE image file (PNG, 16:9, 1376x768) and save it ... Negative (avoid): <shared negatives plus the scene extras>". Cutouts asked for a flat #00FF00 backdrop; transparency made with `magick -fuzz 22% -transparent "#00FF00"` (same recipe as `render-plate.mjs`). Converted with `cwebp -q 55` (cutouts q 60) and `avifenc -q 55 -s 6` (cutouts q 60, `--qalpha 60`). Budget: `config/pack.json` `plateTargetBytes` 250000, `maxBytes` 8000000; every file is under both (about 0.35 MB in all). All images 1376x768.

Terms for every image: AI-assisted art (agy / gemini-4-hydrogen-high); commercial-use terms NOT confirmed by the owner for this tool; owner review and the Hausa reader's review required (D11, D29). Agent-checked only, not reviewed.

| Image | Scratch file (sha256 first 16, bytes) | Shipped files (bytes) |
|---|---|---|
| plate `town` | `town/town-plate.png` 63a04fce387d602f, 1628040 | `public/art/auta-dodo/town.avif` 60763, `.webp` 39782 |
| plate `compound` | `compound/compound-plate.png` 0bdbe895125da3a0, 1398003 | `compound.avif` 35046, `.webp` 22498 |
| plate `lair` | `lair/lair-plate.png` b8971afc3658ab6a, 1433047 | `lair.avif` 40914, `.webp` 25856 |
| plate `dawn` | `dawn/dawn-plate.png` 7cd98fefeb4527bd, 1402201 | `dawn.avif` 29576, `.webp` 22884 |
| plate `court` | `court/court-plate.png` ecded0e0ca1e6aa0, 1519584 | `court.avif` 45001, `.webp` 28712 |
| cutout `dodo-lair` | `lair/lair-creature-raw.png` 4287dea08fb40ace, 1065525 | `lair-creature.avif` 21605, `.webp` 11234 (alpha present, 77 % transparent) |
| cutout `dodo-dawn` | `dawn/dawn-creature-raw.png` deeeef7569384a4c, 851395 | `dawn-creature.avif` 18239, `.webp` 10196 (alpha present, 86 % transparent) |

Agent checks by eye: the five plates contain no creature, no text and no gore. `compound` shows the boy's face in profile and the Old Woman as a silhouette, `court` shows the King as a faceless silhouette. The cutouts have single smooth bull-style horns (no antlers). The `dodo-lair` cutout shows a faint mouth line and a slightly readable brow, which is more face than "never a clear face" asks for; flag for the reviewer. The `dodo-dawn` cutout shows no eyes. An older `lair-creature-horns.png` in the lair scratch directory is not from this run. Hausa reader has not approved any plate or the Dodo's shape.

## Render log, 2026-11-24 retry round 1 (fallback tool)

Tool: `agy` / `gemini-4-hydrogen-high`, effort high (primary key still rejected, HTTP 400). Terms: AI-assisted art (agy / gemini-4-hydrogen-high); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Agent-checked only.

- cutout `dodo-lair` (retry): prompt asked for the Dodo seen from behind, head bowed and turned away, no brow, muzzle, ear, mouth or nose, two tiny ember points, single smooth bull horns, flat #00FF00 backdrop. Attempts: 1. Scratch `lair/lair-creature-r2-raw.png` (1376x768); transparency by `magick -fuzz 22% -transparent "#00FF00"`; shipped as `public/art/auta-dodo/lair-creature.avif` and `.webp` (replaced). Seen by eye: no face features, two ember points, smooth horns; the figure is waist-cropped and the eyes angle slightly toward the viewer. Placement outside the arch is still for the compiler.
- plate `dawn` (retry): NOT rendered. `agy` returned RESOURCE_EXHAUSTED (HTTP 429), quota reset in about 4h39m. Existing `dawn` plate unchanged.
- plate `court` (retry): NOT rendered, same 429. Existing `court` plate unchanged.

## Render log, 2026-11-24 11:05 UTC (primary tool, round 4 re-render)

Tool: `scripts/render-plate.mjs`, `gemini-nano-banana-2.1`, Gemini API (probe HTTP 200). Attempts: 1 per image. Scope: the three images the round-3 gate rejected (lair cutout, dawn plate, court plate), on the owner's instruction. `town`, `compound`, `lair` plate and `dodo-dawn` cutout were not rendered: not rejected, so left as they were (not run). Budget from `config/pack.json`: `plateTargetBytes` 250000, `maxBytes` 8000000; all files under both (public/art/auta-dodo totals 448 KB on disk). Converted with `cwebp -q` and `avifenc -q -s 6` (q 60 cutout, q 50 plates). `orca status --json`: runtime ready; no per-scene terminals read, one image rendered at a time.

Terms for each: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Agent-checked only.

- **Cutout `dodo-lair`** (scene `lair`). Prompt: "The Dodo of the Hausa folk-tale Auta da Dodo: a towering giant ogre shape, tall and heavy, stooping forward at the waist, head lowered and turned slightly aside, a solid near-black silhouette with two tiny faint ember amber eyes, no brow, no muzzle, no mouth, never a clear face, no gore. On its head a pair of heavy smoothly curved bull or ram horns sweeping outward and forward, each a single unbranched curve tapering to a point. No antlers, no branching, no tines. Single figure alone, nothing else in the frame. Hand-painted gouache or woodcut warmth." Negative: deer antlers, stag antlers, branching antlers, tines, a clear face, mouth, teeth, nose, gore, blood, wounds, background scenery, ground, shadow on the ground, text, watermark, photoreal, 3D render, cartoon, anime, a real person. Scratch `build/art-scratch/auta-dodo/lair/lair-creature-g.png`, 879237 B, 1376x768 RGBA (`magick identify %A` = Blend), sha256 prefix 8a4d4ab25fa9. Shipped `public/art/auta-dodo/lair-creature.avif` 23177 B, `.webp` 11932 B (replaced), sha256 prefixes 1b702769702247cb, ebb45d97dad5c3d3. Seen by eye on grey: single smooth curved horns, two ember points, no mouth or brow readable. The pose is more upright than "stooping"; the reader may need to scale or tilt it.
- **Plate `dawn`.** Prompt: "A path outside a Hausa town at first light, pale ash-grey sky, a thin amber line at the horizon, thorn and acacia trees, a long clear stretch of empty path across the middle distance, left empty and slightly darker. A few small women silhouettes with calabashes on their heads stop on the path in the foreground left, one with a hand raised to her mouth. Far behind, the mud town wall and a faint drum shape on a rooftop. No creature, no animal, no large mound, no body. Hand-painted gouache or woodcut warmth, soot and ash with a little ember amber, 16:9, lower third dark and quiet, dark packed earth." Negative: any creature, a large mound, a body, gore, blood, a clear face, real person, text, lettering, watermark, modern objects, European architecture, caricature, photoreal, glossy, 3D render, cartoon, anime. Scratch `dawn/dawn-plate-g.png`, 1517750 B, 1376x768, sha256 prefix 1d0105ef2f59. Shipped `dawn.avif` 50123 B, `dawn.webp` 50230 B (replaced), sha256 prefixes fe2bf3aa1176a6b0, 5f9929755d7d158e. Seen by eye: no creature, no text, no gore; three women with pots, one hand to the mouth; lower third dark; the sky is lighter and more naturalistic than the other plates.
- **Plate `court`.** Prompt: "The open courtyard before a Hausa ruler's palace at early morning: a tall banco (mud) entrance hall with a decorated lintel and a raised seat deep in shadow, the King only a seated dark silhouette in a wide robe and turban, no face, attendants as small standing silhouettes at either side, a small slight boy standing alone in the foreground left with a plain long dark length (a tail) held across his two hands, no cut end. Low warm sun, soot-brown and ember amber, calm. Keep the whole picture dim and warm, not bright; the lower third is very dark packed courtyard earth with nothing in it, quiet for a caption. Hand-painted gouache or woodcut warmth, 16:9." Negative: an identifiable ruler, a visible face, a wound, a cut end, chains, shackles, a bride, gore, blood, real person, text, lettering, watermark, modern objects, European architecture, caricature, bright white sky, photoreal, glossy, 3D render, cartoon, anime. Scratch `court/court-plate-g.png`, 1264799 B, 1376x768, sha256 prefix 8bef0b50a6b2. Shipped `court.avif` 27331 B, `.webp` 17110 B (replaced), sha256 prefixes d53f7c39f613842c, 5608dd34025e1b1e. Seen by eye: dim and warm (addresses R-5 bright plate), lower third very dark and empty, King a faceless silhouette; the boy's face is visible in small profile, and the tail is a bent dark length. Reviewer to judge.

Hausa reader has not approved any plate or the Dodo's shape. Not reviewed by a Hausa reader.

## Render log, 2026-11-24 retry round 5 (placement fix, no new render)

Tool: none called for new pixels. The reviewer's round-4 rejection of `lair` and `dawn` was about where the creature sits in its 1376x768 canvas (the engine draws it at 0,0 with no offset or scale, `src/stage/monster-25d.js:56`). So the existing cutouts from the 11:05 UTC Gemini renders were rescaled and moved with `magick` (crop to outline, resize, composite onto a transparent 1376x768 canvas). Attempts: 1. Terms: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Agent-checked only.

- cutout `dodo-lair`: source `lair/lair-creature-g.png` outline 587x631+462+67, scaled 45% (264x284), placed at +650+185 so it stands at the arch opening, feet above the caption area. Scratch `lair/lair-creature-placed.png` sha256 prefix 5dd87190d09a1232. Shipped `lair-creature.avif` 8103 B, `.webp` 6868 B, 1376x768 with alpha.
- cutout `dodo-dawn`: source `dawn/dawn-creature-matte.png` outline 786x330+313+251, scaled 65% (511x215), placed at +560+345 so its left edge (x 0.41) clears the three women (right edge about x 0.30) and it lies low on the far path. Scratch `dawn/dawn-creature-placed.png` sha256 prefix 74cc2d79fbf3ea87. Shipped `dawn-creature.avif` 10949 B, `.webp` 8442 B, 1376x768 with alpha.
- Plates `lair` and `dawn` unchanged. All files under `plateTargetBytes` 250000. Trial composites: `docs/evidence/visual/plates-auta-dodo-r5/`. Not run: reader view through the lamp mask at 360/390/1440 widths.

### Render log: lair cutout re-placement (round 6), 24 Nov 2026 12:19 WAT
- Reason: round-5 review (`docs/evidence/visual/plates-auta-dodo.md`, last entry) rejected `lair`: right horn crossed the lit arch jamb (x about 840 to 860).
- Tool: none called for new pixels (no new render; PL-4). `magick -roll -80+0` on the shipped `lair-creature.webp`, then `cwebp -q 80 -alpha_q 90` and `avifenc -q 50 --qalpha 60`. Scratch and originals: `build/art-scratch/auta-dodo/lair-fix/`.
- Attempts: 1. Alpha bbox (5% threshold, webp) before 264x284+650+185, after 264x284+570+185, so x 570 to 834, y 185 to 469 of 1376x768. Arch inner left edge about 545, right jamb about 840: box inside the opening, 6 px clear of the jamb on the right.
- Files: `public/art/auta-dodo/lair-creature.webp` 7254 B sha256 6ec78d6cc3a9754181a83c38d19a92eef55763b29a1c372bf181385aba06f610; `lair-creature.avif` 6574 B sha256 69d15daa0549621ae2aef19bb5b20746115c831587175ceeee20a2158343eba9. Both under `plateTargetBytes` 250000 (config/pack.json). Plate `lair.*` unchanged.
- Composite: `build/art-scratch/auta-dodo/lair-fix/lair-composite.png` (and `-360.png`). Looked at by eye by the renderer: figure stands beyond the threshold, horn tip inside the opening, fire, stones and lower third clear. Agent-checked only; visual-reviewer re-review not run. Not run: reader view through the lamp mask.
- Terms: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).


---

# Update 2026-11-25: D41 regeneration briefs (empty plates and separate Dodo cutouts)

Source of scenes: `public/data/tales/auta-dodo.json` (scenes `town`, `compound`, `lair`, `dawn`, `court`; 5 scenes). Direction: `.kiro/steering/art-direction.md` (D41, Blood & Ash folk-horror: Goya Black Paintings, dark scratchboard woodcut, chiaroscuro). The owner queued a full D41 regeneration of all 5 plates and the cutouts. This update replaces the style words "gouache or woodcut warmth, ember amber" in every prompt above for the next render; scene content, composition, camera, alt text and hotspots above stay as written. Nothing here adds an event, creature or object the printed text does not state. Not run: no image was generated in this step, and `date` was not run (date from session start, 2026-11-25).

**D41 style line (append to every plate prompt, replacing the old style sentence).** Dark scratchboard woodcut engraving with Goya-like black-painting chiaroscuro: abyssal void black (#030304), cracked soot-stained banco clay, bone-ash highlights (#e2dcd2) used sparingly, dried blood-ember red (#a61e17) only as a faint stain of light, dying tallow lamp glow (#c87d32). Heavy suffocating shadow, 16:9 (1376x768), lower quarter pitch-dark and quiet. No cozy warmth, no cartoon, no photoreal, no gloss.

**D41 plate negative (append to the shared negative).** cozy gouache warmth, bright sky, saturated colour, flat vector shapes, soft pastel, gore, blood on a body, text, lettering, watermark, a creature, a figure with a clear face, a real person, caricature.

## Empty plate briefs (setting, lamp and soot palette, no creature, no text)

- **`town` (beat 1).** Setting: walled Hausa town at night, shut doors, round plastered grain bins in the yards, thorn trees, an empty dark gap beyond the last wall. Lamp: one low tallow glow at the left edge, about 0.18, 0.55. Palette: void black, cracked clay, bone-ash edge light, one #c87d32 glow. No creature, no person in the street, no text.
- **`compound` (beats 2, 3).** Setting: yard of an Old Woman's cracked-clay compound, low doorway with a faint tallow glow at about 0.70, 0.52, porch (zaure) at the left opening on black, clay pot and calabash. The boy and the Old Woman stay small faceless silhouettes (people, not a creature). Palette as above. No creature, no text.
- **`lair` (beats 4 to 8).** Setting: inside a cracked mud porch looking out, a small fire low in the foreground (about 0.42, 0.70) with seven round stones in the embers reading as seven small tallow points, a tall empty dark arch at about 0.60, 0.40, thorn trees beyond in near-black. Palette: the darkest plate of the tale; blood-ember #a61e17 only as a faint stain on the arch edge from the fire. No creature, no eyes, no boy, no text. Keep the arch clear: the cutout box must sit inside it (PL-3).
- **`dawn` (beats 9 to 12).** Setting: path outside the town at first light, ash-grey sky with a thin tallow line, thorn trees, a long clear stretch of empty path across the mid plane (cutout anchor about 0.58, 0.55), three small women silhouettes with calabashes at about 0.22, 0.70, one hand to her mouth, far town wall and a faint drum shape. Palette: ash and soot, still scratchboard dark, not a bright naturalistic sky. No creature, no body, no mound, no text.
- **`court` (beats 13 to 16).** Setting: palace courtyard in low morning light, tall cracked-banco entrance hall with a decorated lintel, the King a faceless seated silhouette at about 0.62, 0.38, attendants as small silhouettes, a small boy at about 0.38, 0.66 holding a plain dark length (the tail, no cut end). Palette: the calmest and lightest plate, still dim: soot brown, bone-ash, tallow; whole picture dim, lower third very dark and empty. No creature, no visible faces, no text.

## Creature cutout briefs (separate, transparent background, one creature, one pose)

Shared: one creature, one pose, flat solid #00FF00 backdrop for `magick` alpha extraction, 1376x768 canvas, no text, no ground shadow, no props, no second figure, no gore. Dodo shape follows the tale and the mock: a towering ogre, heavy single smooth bull or ram horns (never antlers, never branching), gnarled bark and sinew texture on the limbs, long crooked fingers, oppressive scale. Face swallowed in deep hollow shadow: no brow, muzzle, ear, nose or mouth readable (PL-1); two tiny pinpoint pale-ash eyes at most, head bowed or turned away. Not a flat grey paper blob. The Hausa reader approves the shape; "horned" comes from the mock and the earlier briefs, not from a quoted source line. Revealed only inside the lamp aperture.

Cutout negative: deer antlers, stag antlers, branching antlers, tines, tree-like horns, a clear face, mouth, teeth, nose, brow, gore, blood, wounds, background scenery, ground, ground shadow, text, watermark, flat grey blob, cartoon, anime, photoreal, a real person.

- **Cutout `dodo-lair` (scene `lair`, beats 5 to 8).** Pose: stooping hard at the waist under the porch arch, seen from the side-rear, head bowed and turned away, one long-fingered hand gripping the clay frame, two tiny pale-ash eye points only. Lay the figure out in plate coordinates inside the 1376x768 canvas before shipping: bounding box inside the arch opening (about x 570 to 834, y 185 to 469, from the round-6 fix), clear of the jambs and the caption third (PL-2, PL-3). Beat 8 reuses it with the lamp dimmed; no second pose.
- **Cutout `dodo-dawn` (scene `dawn`, beats 9 to 12).** Pose: lifeless, lying on its side along the path, long and low, seen from far and foreshortened, head end turned away in shadow, no eyes lit, no wound, no severed part, same single horn curves. Bounding box on the far path, left edge clear of the women (x about 0.41 and right, y about 0.45 to 0.65 of the plate, from round 5).
- **No cutout:** `town`, `compound`, `court` (the printed text shows no creature there).

## Checks before any render counts (all not run)

PL-5 count green-fringe pixels (must be 0) and confirm the whole figure is in frame with margin; PL-6 compare with this brief at 360 px wide and re-derive hotspots from the shipped plate; PL-7 compound and palace architecture fit a Hausa compound, flag for the Hausa reader; PL-8 on a 400 or 429, probe, log "NOT rendered", keep the existing image, never loop; PL-10 commercial-use terms stay NOT confirmed until the owner confirms. Run `node scripts/make-tale-previews.mjs` after plates land; do not run render-plates while the other lane builds or verifies.

## Provenance (D41 regeneration)

- **Tool:** to be filled by whoever generates (primary `scripts/render-plate.mjs`). Not run.
- **Prompts:** as written in this update plus the scene prompts above.
- **Date:** brief updated 2026-11-25 (session start line; `date` not run).
- **Commercial-use terms:** `unverified` until a person fills them. Plates are labelled AI-assisted.
- **Staging:** no baby-witch-town material in this brief. For that tale, violence is never drawn (FRIGHT-R6.1): darkness and sound only.

Not reviewed by a Hausa reader.

---

# Render log: D41 regeneration (2026-11-25, plate-renderer, agent-checked)

Date from `date`: Wed 25 Nov 2026, 16:21 to 16:30 WAT. Tool: `node scripts/render-plate.mjs`, model `gemini-nano-banana-2.1` (probe HTTP 200), one image at a time, no fallback used. Orca was ready but no owner terminals were started, so no Orca lane was read. Scratch: `build/art-scratch/auta-dodo/<scene>/` (previous public art copied to `build/art-scratch/auta-dodo/pre-d41-public/`). Limits read from `config/pack.json`: `plateTargetBytes` 250000, `maxBytes` 8000000. Encoding: `avifenc -q 45 -s 6`, `cwebp -q 72` (`-alpha_q 90` on cutouts). Terms for every image: AI-assisted art (Gemini Nano Banana 2.1); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Status: agent-checked only, not reviewed.

Shared plate style line used in every plate prompt: "Dark scratchboard woodcut engraving with Goya-like black-painting chiaroscuro: abyssal void black (#030304), cracked soot-stained banco clay, bone-ash highlights (#e2dcd2) used sparingly, dried blood-ember red (#a61e17) only as a faint stain of light, dying tallow lamp glow (#c87d32). Heavy suffocating shadow, 16:9, lower quarter pitch-dark and quiet. No cozy warmth, no cartoon, no photoreal, no gloss. Empty scene with no creature, no text." Scene sentence is prepended; plate negative: "cozy gouache warmth, bright sky, saturated colour, flat vector shapes, soft pastel, gore, blood on a body, text, lettering, watermark, a creature, a figure with a clear face, a real person, caricature" (lair adds "eyes, a boy"; dawn adds "a body, a mound").

| Image | Scene sentence (prompt) | Attempts | Scratch file (1376x768) | Scratch sha256 (16) | Public files (bytes, sha256 16) |
|---|---|---|---|---|---|
| town plate | Walled Hausa town at night, shut doors, round plastered grain bins, thorn trees, empty dark gap beyond the last wall, one low tallow glow at left edge (18%, 55%), no person | 1 | `town/town-plate-d41.png` | 2357849c0aca504c | `town.avif` 52967 605995696851c978; `town.webp` 105816 da20554391f32133 |
| compound plate | Old Woman's cracked-clay compound yard at night, low doorway with faint tallow glow (70%, 52%), zaure porch left onto black, clay pot and calabash, two small faceless silhouettes | 1 | `compound/compound-plate-d41.png` | c3c640618208ab53 | `compound.avif` 58055 17c3f127b412a898; `compound.webp` 117208 8977e0696df87c51 |
| lair plate | Cracked mud porch looking out, small fire (42%, 70%) with seven round stones as seven tallow points, tall empty dark arch, thorn trees beyond, blood-ember only as a faint arch-edge stain; no creature, eyes or boy | 1 | `lair/lair-plate-d41.png` | f2028900e762c354 | `lair.avif` 39332 d448e649bdf061b0; `lair.webp` 66962 2f676d53140ae596 |
| dawn plate | Path outside a Hausa town at first light, ash sky with a thin tallow line, thorn trees, long empty path, three faceless women with calabashes (22%, 70%), one hand to her mouth, far town wall; no body or mound | 1 | `dawn/dawn-plate-d41.png` | 4e8cdee09d3f44f2 | `dawn.avif` 73659 c653217b53b8de72; `dawn.webp` 155948 a863cd2bc871470d |
| court plate | Hausa palace courtyard in low morning light, cracked-banco entrance hall, lintel in plain geometric relief, faceless seated King (62%, 38%), small faceless attendants, small boy (38%, 66%) holding a dark length; no red, no letters | 2 (attempt 1 rejected: red drips read as blood, pseudo-lettering on the lintel; kept as `court-plate-d41.png`, not shipped) | `court/court-plate-d41b.png` | 72f9ca94e1aafa79 | `court.avif` 47828 e83fa73f8539aa3a; `court.webp` 92242 ea8005abf5e76c8e |
| `dodo-lair` cutout | One creature on flat #00FF00: towering ogre stooping at the waist under an arch, side and rear view, head bowed and turned away, one crooked-fingered hand on a clay frame, single smooth ram or bull horns, face swallowed in shadow, at most two pale-ash eye points. Negative: antlers, tines, clear face, gore, ground, text, cartoon, photoreal | 1 | `lair/lair-creature-d41.png` (raw matte, sha 035a83148714); placed `lair/lair-creature-d41-placed.png` | 0405bb0beca98509 | `lair-creature.avif` 9258 e27cb1f00aa09882; `lair-creature.webp` 15532 a606178ca602aa91 |
| `dodo-dawn` cutout | Same ogre, lifeless, lying on its side, long and low, foreshortened, head end turned away in shadow, no eye lit, no wound, nothing severed, single smooth horns. Negative as above plus severed part, props, a frame | 1 | `dawn/dawn-creature-d41.png` (raw matte, sha 157d06cec92f); placed `dawn/dawn-creature-d41-placed.png` | b242ca4dba711851 | `dawn-creature.avif` 10331 5644d57041fbcb05; `dawn-creature.webp` 18176 356f189665480e77 |

Checks (all measured here): every public file 1376x768 (`sips` on the webp plates; `magick identify` on cutouts); every plate under 250000 bytes (largest `dawn.webp` 155948); public folder total 863314 bytes against `maxBytes` 8000000 (the pack total also holds other assets, not measured). Cutout alpha present (`magick identify -format %A` returns Blend; alpha mean 0.038 lair, 0.043 dawn, same in avif and webp). Green-fringe pixel count 0 on both raw mattes. Cutouts were cropped to the figure, scaled and placed in plate coordinates inside the 1376x768 canvas (PL-2): `dodo-lair` scaled 42%, box 239x274 at +840+196, inside the new arch (arch about x 830 to 1090, y 60 to 480 in the new lair plate), clear of the jambs and the caption third; `dodo-dawn` scaled 40%, box 513x182 at +620+330, on the far path, clear of the women (x 220 to 450) and the caption third. Composites viewed: `lair/lair-composite-d41.png`, `dawn/dawn-composite-d41.png`.

Open items for the visual reviewer and the Hausa reader (not judged here):
- The lair arch moved right (center about x 960) compared with the old brief box (x 570 to 834). The existing `lair` scene hotspots, `artFocus` and layer offsets in the tale JSON were derived from the old plates and are not re-derived (PL-6, PL-9): not run.
- `dodo-lair` shows a small loose square clay-frame prop under its hand, and the horns are ram curls with a visible muscled body (sinew, no wound). Hausa reader to approve the shape.
- `court`: the boy holds a cloth-like dark length, which may not read as the tail. The lintel relief and the compound and palace architecture (PL-7) need the Hausa reader.
- The painted red on the new `town` and `dawn` horizons is the faint tallow and ember line only.
- The previous plates are in `build/art-scratch/auta-dodo/pre-d41-public/` if the owner prefers them. `node scripts/make-tale-previews.mjs`: not run (outside this lane's write paths); owner to run it when no other lane builds.

RENDERED 5 of 5 scenes (7 images: 5 plates, 2 cutouts; `town`, `compound`, `court` have no cutout by design).

---

# Render log: D41 retry round 1 (2026-11-25 16:38 to 16:50 WAT, plate-renderer, agent-checked)

Reason: first D41 review (`docs/evidence/visual/plates-auta-dodo.md`) ended `VERDICT: REJECTED: lair, court`. Re-rendered only the `dodo-lair` cutout and the `court` plate. Tool: `node scripts/render-plate.mjs`, model `gemini-nano-banana-2.1` (probe HTTP 200), one image at a time. Scratch: `build/art-scratch/auta-dodo/{lair,court}/r3/`; the rejected public files were copied to `build/art-scratch/auta-dodo/lair/prev-d41/` and `pre-d41-public/`. Attempts: 1 each. Limit used: `plateTargetBytes` 250000 (`config/pack.json`). Encoding: `avifenc -q 45 -s 6` (`--qalpha 60` on the cutout), `cwebp -q 72` (`-alpha_q 90` on the cutout).

**`dodo-lair` cutout.** Prompt: "One towering ogre-like creature, dark scratchboard woodcut engraving with Goya black-painting chiaroscuro, seen from the side and behind, stooping hard at the waist as if passing under a low clay arch, very tall and gaunt, one long crooked-fingered hand pressed flat against an invisible doorpost on its right, other arm hanging. Heavy smooth ram or bull horns curling back (never antlers). Gnarled bark-and-sinew textured limbs, ragged dark hide. The head is bowed low and turned away, the whole head and snout swallowed in deep black shadow so no muzzle, jaw, nose, brow, ear or mouth can be read; only two tiny pinpoint pale-ash eye points. Colours: void black, soot, bone-ash edge light. Full figure in frame with margin. No props, no frame, no objects held, nothing else in the picture." Negative: deer antlers, branching antlers, tines, a clear face, readable muzzle, snout, jaw, mouth, teeth, nose, brow, frame, door, box, props, held object, gore, blood, wounds, background scenery, ground, ground shadow, text, watermark, flat grey blob, cartoon, anime, photoreal, a real person. Raw: `lair/r3/lair-creature-r3a.png` (sha256 ba3387e75161...). Processing: cropped to 759x739+301+12, removed a vertical streak artifact beside the hand (alpha cleared in a 64x260 box), scaled 40% to 304x296, placed at +836+182 in plate coordinates (PL-2); the hand rests on the right jamb, the horn tip stays inside the left jamb, feet on the arch floor, caption third clear. Placed file `lair/r3/placed.png` sha256 ec72180c3030b54f. Green-fringe pixels: 0. Public: `lair-creature.avif` 11504 B sha256 bafda868df57e447; `lair-creature.webp` 17856 B sha256 6a505d39bef485f8; both 1376x768 with alpha. Composite: `lair/r3/comp.png`. Open: a small pale eye point is visible; the Hausa reader approves the shape. The lair hotspots, `artFocus` and layer offsets are still stale against the new arch (not re-derived here; engineer).

**`court` plate.** Prompt: "Dark scratchboard woodcut engraving with Goya-like black-painting chiaroscuro: abyssal void black (#030304), cracked soot-stained banco clay, bone-ash highlights (#e2dcd2) used sparingly, dying tallow lamp glow (#c87d32). The open courtyard before a Hausa ruler's palace, a tall cracked-banco entrance hall with a plain geometric zigzag relief lintel, the King only a faceless seated silhouette in a wide robe and turban at about 62% across, 38% down, small faceless standing attendants at either side. In the foreground at about 38% across, 66% down, a small slight boy stands alone holding across both outstretched hands a long thick DARK rope-like animal tail: tapering from thick at the root to a thin end, with a bushy dark tuft of hair at the tip, hanging in a drooping curve below his hands, clearly dark against the pale ground and clearly longer than his forearms; not cloth, not a scarf, no fringe, no cut end, no blood. Whole picture dim, lower quarter very dark and empty. 16:9. No creature, no visible faces, no text, no lettering, no red." Negative: cozy gouache warmth, bright sky, saturated colour, flat vector shapes, soft pastel, gore, blood, red drips, text, lettering, watermark, a creature, a figure with a clear face, a real person, caricature, pale cloth, scarf, fringe, draped fabric, a cut end, wound. Raw: `court/r3/court-plate-r3a.png` (sha256 7884b1d49dff...). Public: `court.avif` 49582 B sha256 602b2019000eceda; `court.webp` 102992 B sha256 631583a01c529016; 1376x768, both under 250000. Looked at by eye: the tail is a dark tapering tuft-ended length that reads at full size; a tallow lamp on a stand was added by the model beside the King (not in the brief; flag it); the boy's small face is dimly visible in profile and the Hausa reader should judge it; no text or red.

Terms for both: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29). Status: agent-checked only. Not run: `node scripts/make-tale-previews.mjs`, the reader view through the lamp at 360x800, 390x844 and 1440x900.

## Update 27 Nov 2026: `compound` plate replaced; `lair` replacement HELD
- Tool: MAI-Image-2.7 (Azure AI Foundry). Prompt: lost for this replaced 27 Nov plate; the plate itself was replaced on 3 Dec 2026 and the new prompt is recorded in the 3 Dec update below (not logged in the repo or scratch). Source `build/art-scratch/mai-marketing/mkt-auta-compound-charcoal.png` (27 Nov 2026 about 02:44 WAT, from file times).
- `compound`: shipped as `public/art/auta-dodo/compound.avif` 112899 B (sha256 1ce3b6fd1543...) and `.webp` 126814 B (b0a1125fdb3a...), 1376x768. No layers, so no cutout conflict. The existing alt text (wide black doorway at the left, small lit doorway at the right with a woman and a child and two pots) matches the new plate. Hotspots are `[]`.
- `lair`: NOT replaced. The owner chose `var2-soot-monochrome-charcoal.png`, but that plate already paints a bowed horned figure in the arch, and the shipped `lair-creature` cutout (lamp-revealed, `dodo-lair`) would stack a second Dodo on it. The cutout is also used by the home hero, the trailer and several pinned tests. The old `lair` files are back in `public/art/auta-dodo/`. Decision needed from the owner: (a) keep the old plate and cutout, or (b) use var2 and drop the cutout layer, which loses the lamp reveal on the hero. Copies of the pre-swap files: `build/art-scratch/pre-mai-public/`.
- Shelf and home card now use `town` (reviewer 27 Nov: `lair` was the darkest plate; owner approved the swap). The hero still uses `lair` with its creature.
- Terms: AI-assisted art (MAI-Image-2.7); commercial-use terms NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Not reviewed by a Hausa reader.

## Update 2 Dec 2026 (owner rulings)
- `lair`: KEEP the existing `lair` plate and the `lair-creature` `revealInDark` cutout (owner, 2 Dec). `var2-soot-monochrome-charcoal` is not used.
- `compound`: the MAI-Image-2.7 prompt was lost with the replaced plate; the `compound` plate was re-rendered on 3 Dec 2026 and its prompt is recorded in the 3 Dec update. The source file `build/art-scratch/mai-marketing/mkt-auta-compound-charcoal.png` and the whole `build/art-scratch/` directory are gone from disk, and no prompt was logged in the repo. It is not reconstructed here. Commercial-use terms NOT confirmed. No Hausa reader has reviewed this plate. A single visual-reviewer pass was run on 2 Dec; verdict in `docs/evidence/visual/plate-compound-verdict.md` (gitignored).

## Update 3 Dec 2026: MAI-Image-2.7 void set (all plates of this tale replaced)

Owner ruling 3 Dec 2026: every scene plate re-rendered in the `void` direction (pitch black, one dying clay lamp ember, no moon, no blue). Tool for every plate below: **MAI-Image-2.7** (Azure AI Foundry), text-to-image, 1344x768, one attempt each unless a line says otherwise, then scaled to 1376 wide and centre-cropped to 768 high (`magick`) and encoded to WebP + AVIF. Prompts are the verbatim strings sent, copied from `prompts.json` in the scratch folder named per plate. The `*-creature` cutouts were not touched.

- Commercial-use terms: NOT confirmed by the owner; no image is cleared for the paid edition (PL-10). Model is in preview.
- Review: no Hausa reader has seen any of these plates (PL-7: mud architecture, dress and the zaure need that check). Not yet looked at by the visual-reviewer.
- Labelled "AI-assisted art" in the reader (UI-3).

### `compound`
- Date: 2026-12-03T02:05:33.548Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/auta-dodo__compound.png`.
- Shipped: `public/art/auta-dodo/compound.webp` 52088 B, `public/art/auta-dodo/compound.avif` 43780 B, 1376x768.
- Prompt (verbatim): "A cracked mud-walled Hausa yard at night. At the left a wide doorway is a solid black void, and deep inside it stands a towering gaunt nocturnal humanoid night-ogre with a long sunken face, hollow deep-set eyes catching the ember, thin stretched limbs and very long fingers; it is not a bird: no beak, no feathers, no wings, no avian shapes, motionless, only its eyes and fingers lit by the ember. At the right a small lit doorway shows two dark seated silhouettes, a grown woman and a child, close by one failing lamp, with two clay pots outside. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `court`
- Date: 2026-12-03T02:07:26.956Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/auta-dodo__court.png`.
- Shipped: `public/art/auta-dodo/court.webp` 72574 B, `public/art/auta-dodo/court.avif` 52823 B, 1376x768.
- Prompt (verbatim): "A palace courtyard of a Hausa king by one failing torch, almost entirely black. At the right a king in a turban sits in shadow with an attendant on each side, faces unseen. At the left is a tall carved doorway full of darkness. In front stands a small boy holding a long dark tail across his hands, lit only by the torch ember. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `dawn`
- Date: 2026-12-03T02:06:49.672Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/auta-dodo__dawn.png`.
- Shipped: `public/art/auta-dodo/dawn.webp` 38768 B, `public/art/auta-dodo/dawn.avif` 36626 B, 1376x768.
- Prompt (verbatim): "A path outside a walled Hausa town just before dawn, almost black, with bare thorn trees on either side and one thin dull ember line on the horizon. Three women with baskets stand at the left, one with a hand raised to her face, all as dark silhouettes. The centre of the path is left as empty dark ground with nothing on it: no animal, person or figure anywhere in the frame. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `lair`
- Date: 2026-12-03T02:06:14.407Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/full-set/auta-dodo__lair.png`.
- Shipped: `public/art/auta-dodo/lair.webp` 60470 B, `public/art/auta-dodo/lair.avif` 48111 B, 1376x768.
- Prompt (verbatim): "The inside of a cracked mud zaure porch at night. A low fire burns down to embers with seven round stones set in it. At the far left in the black stands a towering gaunt nocturnal humanoid night-ogre with a long sunken face, hollow deep-set eyes catching the ember, thin stretched limbs and very long fingers; it is not a bird: no beak, no feathers, no wings, no avian shapes, stooping under the mud lintel, its eyes two sunken ember points and its long fingers touching the floor at the edge of the firelight. The tall arch at the right-centre opens onto black thorn bushes and its doorway area stays empty dark with nothing in it. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `town`
- **Shipped plate: r2, rendered 2026-12-03T09:39:40.585Z (HTTP 200), one retry.** Source: `build/art-scratch/mai-a24-pass/full-set/auta-dodo-town-r2.png`; log `build/art-scratch/mai-a24-pass/full-set/prompts-town-r2.json`. Why: the first render's lit doorway wall at the right failed `dark-plate-legibility` (READ 7.3) at 360 px; r2 puts the lamp at the far left.
- Shipped: `public/art/auta-dodo/town.webp` 29538 B, `public/art/auta-dodo/town.avif` 23001 B, 1376x768.
- Prompt (verbatim, r2): "A quiet, ominous 1913 Northern Nigerian Hausa mud-walled town lane at night; low flat-roofed plastered compound walls with plain entrance porches (zaure), cracked mud surfaces, empty swept earth. Composition: a single weak clay oil-lamp burns in one compound doorway at the far LEFT of the frame, and its weak amber light reaches only the nearest wall and a patch of ground on the left. The whole right third of the frame and the entire bottom-right corner are pure black, with no wall, tower or lit surface there. No towers, no minaret, no pointed pinnacles, no crenellations, no projecting wooden beams. No people, no creature. Extreme low-key darkness in the spirit of Francisco Goya's Black Paintings: ninety percent of the frame is pure black, only the weak amber light of one clay oil-lamp (fitila) reveals a sliver of the scene. Heavy archival film grain, crushed blacks, raw cracked-mud texture, suffocating realism. No moon, no blue tint. No woodcut, no crosshatching, no illustration, no cartoon outlines, no glowing neon eyes, no text, no watermarks, no gore, no blood."
- **Local post-process (no API call, 3 Dec 2026):** a gentle bottom-left vignette applied after scaling to 1376x768: each RGB value is multiplied by 1 - 0.5 x max(0, 1 - d/0.5), where d is the distance from the bottom-left corner (x as a fraction of width, y as a fraction of height times 0.56). It darkens the lit doorway and ground at the left by up to half at the corner and nothing beyond d = 0.5. Reason: the `nightmare` legibility check missed its floor by 0.0001 with the lamp at the top right and the sample at the bottom left. Logged in `docs/spec-issues.md`. The art is otherwise as rendered.
- Not checked: the beat's `artFocus` [0.5, 0.5] (the doorway is now at the left; PL-6), a Hausa reader's view of the arched doorway (PL-7), and the visual-reviewer.
- **Superseded first render (not shipped, kept for the record):** Date: 2026-12-02T17:17:48.320Z (HTTP 200). Source: `build/art-scratch/mai-a24-pass/variants/auta-town-void.png`. First shipped on 3 Dec at 54896 B webp and 42829 B avif, replaced the same day.
- Prompt (verbatim): "A quiet, ominous 1913 Northern Nigerian Hausa mud-walled town lane at night; low flat-roofed plastered compound walls with plain entrance porches (zaure), cracked mud surfaces, empty swept earth, a single weak clay oil-lamp burning in one compound doorway, suffocating stillness. No towers, no minaret, no pointed pinnacles, no crenellations, no projecting wooden beams. No people, no creature. Extreme low-key darkness in the spirit of Francisco Goya's Black Paintings: ninety percent of the frame is pure black, only the weak amber light of one clay oil-lamp (fitila) reveals a sliver of the scene, the threat is felt at the edge of the light and never fully seen. Heavy archival film grain, crushed blacks, raw cracked-mud texture, suffocating realism. No woodcut, no crosshatching, no illustration, no cartoon outlines, no glowing neon eyes, no text, no watermarks, no gore, no blood, no faces on any threat."


## Update 3 Dec 2026 (double-Dodo fix)

The 3 Dec "void set" `compound` and `lair` plates each drew a Dodo in the plate, and the `lair` scene also draws the `lair-creature` cutout, so the lair showed two Dodos. Both plates were re-rendered. **These two renders supersede the earlier `compound` and `lair` prompt blocks and shipped files in "Update 3 Dec 2026: MAI-Image-2.7 void set" above (those blocks are kept for the record and are superseded).**

- Tool: MAI-Image-2.7 (Azure AI Foundry), text-to-image, 1344x768, scaled to 1376x768 (`magick`), encoded to WebP + AVIF.
- `lair`: rendered 2026-12-03T12:49:25Z, HTTP 200 on the first attempt. The plate is an EMPTY lair: seven stones in a low fire, a dark pointed arch at the right, no figure.
- `compound`: rendered 2026-12-03T12:50:02Z, HTTP 200 on the first attempt. The horned beast is in the left doorway; a woman and child sit by the lamp at the right.
- Prompts are the verbatim strings sent, from `build/art-scratch/auta-dodo-fix/prompts.json`.
- Shipped sizes: `compound.avif` 48971 B, `compound.webp` 59864 B; `lair.avif` 37905 B, `lair.webp` 47256 B (measured with `wc -c`, 3 Dec 2026).
- `lair-creature.*` is unchanged (the committed horned cutout, 304x296 at +836+182 in its 1376x768 canvas). Its placement changed by a layer transform in the tale data (`public/data/tales/auta-dodo.json`, scene `lair`, layer `dodo-lair`: scale 0.7 about (988, 478), then dx -113, dy +40, plate pixels), so the figure stands inside the new arch with its feet at the floor (about y 518).
- Commercial-use terms NOT confirmed. No image is cleared for the paid edition (PL-10).
- AI-assisted; no Hausa reader has reviewed these plates (PL-7). Not yet looked at by the visual-reviewer.

### `lair` (3 Dec 2026, double-Dodo fix)
- Date: 2026-12-03T12:49:25.144Z (HTTP 200). Source: `build/art-scratch/auta-dodo-fix/auta-dodo__lair.png`.
- Prompt (verbatim): "The inside of a cracked mud zaure porch at night, an empty pitch-black lair. A low fire burns down to embers on the floor with seven round stones set in it, each stone glowing red-hot at its edges. A tall pointed arch at the right-centre opens onto black thorn bushes, and the archway and the whole left half of the frame are empty dark. No figure, no creature, no skeleton, no person and no animal anywhere in the frame; the only things in the room are mud walls, thatch, the fire and the seven stones. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### `compound` (3 Dec 2026, double-Dodo fix)
- Date: 2026-12-03T12:50:02.689Z (HTTP 200). Source: `build/art-scratch/auta-dodo-fix/auta-dodo__compound.png`.
- Prompt (verbatim): "A cracked mud-walled Hausa yard at night. At the left a wide doorway is a solid black void, and deep inside it crouches a massive hunched nocturnal horned beast filling the doorway, with a pair of heavy gnarled dark curved horns sweeping out and forward, its head bowed so the face is swallowed in shadow with no brow, muzzle, ear or mouth visible, only two small sunken ember points for eyes, a broad heavy-shouldered body and thick clawed limbs; it is not a bird and not a skeleton: no beak, no feathers, no wings, no exposed ribs, no skull face, motionless, only its eye points, horn tips and claws catching the ember. At the right a small lit doorway shows two dark seated silhouettes, a grown woman and a child, close by one failing clay oil-lamp, with two clay pots outside. Pure pitch-black soot darkness, about ninety percent of the frame crushed black, lit only by the faint orange ember of one dying clay oil-lamp (fitila) or one dull ember line. Cracked Hausa tubali mud and blackened thatch textures. Zero moonlight, zero blue tint, no fog glow. Archival nightmare uncanny horror in the spirit of Francis Bacon and A24 cinema, heavy film grain, deeply unsettling photographic realism. No cartoon, no fantasy gloss, no neon glow, no illustration, no woodcut, no text, no watermarks, no gore, no blood, no wounds, no moon, no blue light, no mosque or minaret, no European or Southwest adobe architecture."

### Edits to make in place in the older 3 Dec block
Under "### `compound`" and "### `lair`" of "Update 3 Dec 2026: MAI-Image-2.7 void set", add the line `- **SUPERSEDED 3 Dec 2026 by the double-Dodo fix below (plate and prompt replaced; kept for the record).**`
