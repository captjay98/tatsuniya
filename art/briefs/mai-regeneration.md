# MAI regeneration prompts: darker plates for the five dark tales (draft, NOT rendered)

Written 2 Dec 2026 (`date`). Nothing here has been rendered. The owner runs every call from his own shell with the Azure key in the environment (NA-2, PR-2); agents make no live call. Owner's reason: the shipped plates are not scary enough.

## Tool and terms
- Model: `MAI-Image-2.7` (Azure AI Foundry, Global Standard, version `2026-11-02`). Microsoft lists it with "Text-to-image generation" and "Image-to-image edits" ([Microsoft Learn, Deploy and use MAI image models](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/use-foundry-models-mai-image?tabs=python), read 2 Dec 2026). The edits request shape is in that page's "Run an image edit" section; it is not copied here, so check it before the first call.
- Price: unverified. A third-party page quotes a flat price per image; no Azure price page was checked.
- Commercial-use terms NOT confirmed (PL-10). The model is in preview, and Microsoft's preview terms say it is not recommended for production. No image is cleared for the paid edition until the owner confirms.
- In the product, every plate stays labelled "AI-assisted art".

## Approach: edit the shipped plate, do not start from text
Each call sends the shipped plate (`public/art/<tale>/<scene>.webp`, 1376x768) as the input image with the edit prompt below. The figure cutouts, hotspots and lamp-reveal layers are placed in plate coordinates (PL-2), so a new composition would break all of them. An edit that keeps every shape and only changes light, texture and emptiness keeps them aligned.
- Cutout layers (`dodo-lair`, `dodo-dawn`, `water-of-ladi-*`, `cheated-death-*`) are NOT re-rendered in this pass. Where a plate has a layer, its aperture must stay empty in the edit.
- Render ONE plate first (`auta-dodo/lair`, the lead tale's scariest scene), review it, then do the rest. A 400 or 429 ends the run (PL-8): write "NOT rendered" against that plate and keep the shipped image.
- Request 1376x768 or the nearest size the API allows, then fit it with `magick` to 1376x768 (PL-4).

## Shared style line (prefix every prompt)
> Edit this image. Keep the composition exactly: every wall, doorway, tree, object and figure stays the same shape, size and position. Change only the light, the texture and the mood. Style: dark scratchboard woodcut engraving and chiaroscuro etching, in the manner of Goya's Black Paintings. Heavy suffocating shadow, abyssal near-black (#030304) over most of the frame, cold ash-bone highlights (#e2dcd2), faint dying tallow light (#c87d32) from one small source only, soot-stained cracked clay. The lower quarter of the frame is pitch dark and empty. Fear comes from what the light does not reach.

## Shared negative (append to every prompt)
> gore, blood, red stains, streaks or drips, wounds, a body, a severed part, a clear face on any creature or threat, a grinning face, teeth, a skull, a hooded reaper, a scythe, a European witch, a pointed hat, a mosque minaret, European or Southwest adobe architecture, a real or identifiable person, caricature, text, lettering, watermark, modern objects, bright colour, warm cosy light, storybook gouache, cartoon, anime, gloss, 3D render, photoreal

Red is deliberately in the negative. The last round put a red streak on the lair doorpost that reads as blood (owner item O-5). Blood-ember red stays for small light points only.

## Per-plate prompts (25 plates)
"Keep empty" marks an area where a cutout or hotspot sits; nothing may be drawn there.

### auta-dodo (Full Dark, lead tale)
- `town`: The lane through the walled town. Put out all light except the one wall torch at the left, now guttering low. The gates are black. The far bend of the lane on the right falls into total dark, deeper than the sky. Thorn-tree branches cast long crooked shadows across the walls. No figure anywhere.
- `compound`: The mud-walled yard. The wide doorway at the left is a solid black void with no detail inside. The small lit doorway at the right keeps its two dark figures, lit only by a thin, failing tallow glow. Deep cracks in the yard wall. Keep both figures exactly as they are.
- `lair`: The mud porch. The low fire is reduced to embers, so the seven stones glow dull orange in it and are the brightest thing in the frame. The tall arch at the right opens on black thorn bushes with no light at all. Keep the arch interior empty: the `dodo-lair` cutout is revealed there. The doorposts are plain cracked wood and clay, unstained.
- `dawn`: The path outside the walls before sunrise. The amber line on the horizon is thin and cold. The trees are black against it. The three women with baskets stay as they are, small and lit only from the horizon. Keep empty the area where the `dodo-dawn` cutout lies.
- `court`: The palace courtyard. The torches burn low and smoky. The king and attendants stay in shadow, faces unreadable. The tall carved doorway at the left is black inside. The courtyard floor is in darkness. The palace must read as a Hausa palace, with no minaret (PL-7).

### dodo-magic-door (Full Dark)
- `s1`: The plank door in the mud-brick wall at the forest edge. The forest behind is an unlit black mass. The tiny lamp glow at the door is the only light and is almost out. The gourd vine is black. Deep cracks in the door planks. No creature drawn; the door itself is the threat.

### water-of-ladi (Night)
- `s1`: The thatched hut among pale bare trees. The trees turn grey-black. The doorway heap of thorn branches is black against a faint lamp inside. The night beyond the trees is total.
- `s3`: The hut under the moon. The moon shrinks to a small cold disc, half veiled. The lamp on the step is the only warm point. Keep empty the place where the `water-of-ladi-brother-s3` cutout stands.
- `s4`: The earth mound and burrow. The burrow mouth is a perfect black void. The beads and the other objects on the path stay, barely lit. Roots read as long crooked fingers.
- `s5`: The dry waterhole. The sky goes near black, the amber band dull and low. The twisted tree is black. Keep empty the area of the `water-of-ladi-elephant-s5` cutout.
- `s6`: The waterhole at first grey light. Grey, cold and thin. The trickle of water is the only highlight. Keep empty the area of the `water-of-ladi-lion-s6` cutout and the dust cloud at the left.

### cheated-death (Full Dark)
- `s1`: The walled city at dusk. The amber band at the horizon narrows to a thread. The gateway at the right is a black void. The large tree is black and crooked. Keep empty the area of the `cheated-death-young-man-s1` cutout.
- `s2`: The track across dry grass. The horizon is fading to nothing. The thatched workshop shelter is black inside. Keep empty the area of the `cheated-death-rider-s2` cutout.
- `s3`: The furrows and the broken wall. The open doorway is a solid black void. The houses are silhouettes against a near-black sky. Nothing in the doorway.
- `s4`: The narrow track to the huge tree. The roots that fill the way read as gripping fingers. The pale hill goes grey and the glow behind it almost dies. Keep empty the area of the `cheated-death-chase-s4` cutout.
- `s5`: The compound front at evening. The arched doorway's light becomes one small tallow glow. The carved patterns stay but sink into shadow. Keep empty the area of the `cheated-death-two-sons-s5` cutout.
- `s6`: The courtyard at night. The single lamp in the arched doorway is the only light, small and low. The round houses are black. The yard is empty.
- `s7`: The square at first light. Cold grey light, no warmth. The carved double door at the right stays shut and dark. The square is empty.

### baby-witch-town (Full Dark, heaviest tale)
Nothing violent is drawn in this tale (FRIGHT-R6.1). No witch, no daughters, no body, no milk, no pot with anything in it, no blood. The fear is only empty rooms and dark. If an edit adds a figure or a mark, reject it.
- `s1`: The lone compound in the thorn scrub. The faint glow in the doorway is the only light. The scrub is black and close around it.
- `s2`: The mud room from the doorway. The benches and rolled mats sink into black. The beams overhead are barely visible. The room is empty.
- `s3`: The bare tree on open ground. The grey sky darkens to ash. The roots are black and twisted. Anything far off at the right edge stays tiny and unreadable.
- `s4`: The town edge at dusk. The houses go dark, the road empty, the upturned calabashes black shapes. No one on the road.
- `s5`: The smoke-darkened house. The cold hearth of three stones and grey ash is the only pale thing. The tipped water-pot is empty and dry. The room is otherwise black. No mark on the floor.
- `s6`: The roof beams in the dark house. The thin line of grey light under the narrow door is the only light.
- `s7`: The town at first light, with the new wall and the gate. Cold grey dawn. This is the tale's end, so it is a little lighter than s1 to s6, but still no warmth.

## Checks after each render (before it replaces the shipped plate)
1. Log it in this tale's brief (`art/briefs/<tale>.md`): model, the exact prompt sent, the input file, the output file, size, SHA-256 and date. The last MAI round logged no prompts; this round must.
2. Composite every cutout over the new plate and confirm its bounding box sits in its aperture, clear of other figures and the caption third (PL-3). Re-derive hotspots from the new plate (PL-6).
3. Compare at 360 px wide with the brief: figure sizes and positions, objects that must read, the gesture the beat names (PL-6).
4. No face, brow, muzzle or mouth on any threat (PL-1). No red mark that reads as blood.
5. Architecture fits a Hausa compound or palace, not a mosque front or Southwest adobe. Flag each plate for the Hausa reader (PL-7).
6. Measure text contrast over the new plate, at its brightest point (UI-7).
7. Check the plate's file size against `pack.plateTargetBytes`, then regenerate the derived files (packs, previews) before any test (TE-8).
