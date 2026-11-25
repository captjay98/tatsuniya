<!-- DRAFT for art/briefs/dodo-magic-door.md. The engineer lane is denied writes under art/**; the plate-brief-writer lane or the owner moves this file there unchanged. -->
# Plate brief: dodo-magic-door

Status: creature brief only (written 23 Nov 2026, not rendered). Scenes follow the compiled tale (art direction: `.kiro/steering/art-direction.md`). No tool has been run for this tale, so no tool, date or commercial-use record exists to quote. Every plate needs the owner's Hausa-reader review before it ships. Label in the product: "AI-assisted art".

Source: Tremearne, *Hausa Superstitions and Customs* (1913), story 14 (Hausa text: *Hausa Folk-Tales*, 1914, story 14), "Dodo, the Robber and the Magic Door" (from `corpus/candidates.json`). Content notes: killing, eating people, marriage/wives.

## Creature `dodo`

The same creature as in `art/briefs/auta-dodo.md` (section "Creature `dodo`"): reuse that cutout and prompt, do not brief a second Dodo. The Hausa reader has not yet approved the shape or the horns; if the shape changes there, it changes here.

- **Medium:** one WebP cutout revealed only inside the lamp aperture (FRIGHT-R6.5, D4). No clear face, no gore.
- **Prompt, negative prompt, run command:** see `art/briefs/auta-dodo.md`.
- **This tale's own scenes** (the door, the robber) are briefed after the tale is compiled and its scenes are fixed: an empty plate plus the cutout layered on it, as for `auta-dodo`. Nothing is invented here.
- **Alt text rule:** describe the place and the light; the Dodo appears as a silhouette with ember eyes at most.

## Review

Not reviewed by a Hausa reader. Terms for this tale's plates: to be recorded when one is rendered.


## Scene s1 (location: the Dodo's hut door in the forest)

The brief had no scene list; the compiled tale has one scene, `s1` (`art/dodo-magic-door/s1.avif`). The renderer derived it from the tale's beats (Dodo's home in the forest, the creeping gourd, the door that opens to "Zirka bude" and jams on "Zirka Gumgum", pp. HA 63-64 · EN 209-211). Nothing beyond those beats is invented. plate-brief-writer or the owner may replace this scene text. No cutout is rendered for s1: the plate is empty and no `dodo` cutout is wired for this tale yet (the `auta-dodo` cutout is not reused here).

- **Alt text (proposed):** A heavy plank door set in a thick mud-brick wall at the edge of a dark forest; a gourd vine creeps along the ground and a tiny lamp-glow shows at the foot of the door.
- **Hotspots (proposed, fractions of plate):** door x 0.64-0.77, y 0.20-0.72; gourd vine x 0.28-0.52, y 0.55-0.72.

## Render log

### s1 plate (empty)
- Probe: `node scripts/render-plate.mjs --probe` -> `PROBE gemini-nano-banana-2.1 HTTP 200` (25 Nov 2026).
- Tool and model: `gemini-nano-banana-2.1`, Direct Gemini Image API via `render-plate.mjs` (provider gemini, 1 attempt of 3).
- Date: Wed 25 Nov 2026 (`date`, 04:39 WAT).
- Prompt: "Plate for the Hausa folk-tale Dodo and the Magic Door. EMPTY scene, no creature, no people, no figures: the entrance of a lone mud-walled Hausa compound deep in a forest at night, a heavy plank door set tightly into a thick rammed-earth (banco) wall with a low shaped earthen threshold and a clay-rendered doorway arch, a few dark baobab and thorn trees behind, a dry gourd vine creeping along the ground near the wall, one small ember-amber oil-lamp glow spilling from the gap at the door foot. Hand-painted gouache or woodcut warmth, ember amber lamplight on near-black soot, not photoreal, not glossy, not cartoon. 16:9, 1376x768. The lower third is very dark and quiet, nothing detailed there. No text, no watermark, no signature."
- Negative: "creature, monster, person, human, face, eyes, horns, silhouette of a figure, gore, blood, bones, text, letters, watermark, signature, mosque, minaret, dome, Southwest adobe pueblo, ladder, photoreal, glossy, cartoon"
- Source PNG (scratch, gitignored): `build/art-scratch/dodo-magic-door/s1/s1.png`, 1376x768, 1,370,203 bytes.
- Files: `public/art/dodo-magic-door/s1.avif` 32,843 bytes, sha256 `f489142fd00fe74722f60b6a26a681d87320b42f0e8683695d8cc3872a0a2bcb`; `public/art/dodo-magic-door/s1.webp` 40,352 bytes, sha256 `1feb0d65fba92f04121894fe5223748e7f99c80b7780c5f8c56a401b0112e86c`; both 1376x768, under `pack.plateTargetBytes` 250000 (`config/pack.json`).
- Agent check ("agent-checked", not reviewed): no creature, face, gore, text or watermark seen; lower third dark and quiet; wall is rammed-earth with a plank door, no dome or minaret. Whether the door frame and wall suit a Hausa compound (PL-7) is for the Hausa reader to judge; the frame reads somewhat rounded and may look more Sahelian than Hausa-city.
- Terms: AI-assisted art (Gemini Nano Banana 2.1 / agy); commercial-use terms NOT confirmed by the owner; needs the Hausa reader's review (D11, D29).
