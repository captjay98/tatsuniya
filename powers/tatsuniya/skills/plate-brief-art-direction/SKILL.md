---
name: "plate-brief-art-direction"
description: "Write the plate brief for a tale in the soot-and-lamp style (prompt, negative prompt, composition, alt text, hotspots, provenance) without drawing violence or caricature. Use after a tale's 3 to 5 scenes are fixed, or when checking a plate before it ships."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Plate brief and art direction

Read `.kiro/steering/art-direction.md`, `fright-and-safety.md` and `cultural-respect-and-content-safety.md` first. You write the brief; you do not generate the image. The output is `art/briefs/<tale-id>.md` and nothing else.

Per scene (3 to 5 per tale):
1. Scene id and the beats it covers, with the beat's English as a quote.
2. Generation prompt: hand-painted gouache or woodcut warmth, ember amber on near-black soot, 16:9 (1376x768 today). Not photoreal, glossy or cartoon.
3. Negative prompt: gore, clear face on a threat, real person, text, modern objects, caricature.
4. Composition: lower third dark and quiet for the caption; where the lamp sits (`--lx`, `--ly`); where the threat sits in the mid plane. Threats are silhouettes and eyes in the dark; the lamp reveals the monster, the painting does not.
5. Camera hints for consecutive beats: `artFocus` [x, y] and `artZoom` as fractions of the plate.
6. Alt text for screen readers: what is visible, in plain English, no new story facts.
7. Hotspots as fractions of the plate (x, y, radius) with an English label. They must stay anchored in plate coordinates.
8. Provenance block: tool, prompt, date (`date`), commercial-use terms as `unverified` until a person fills them. Plates are labelled AI-assisted in the product.

Hard rules
- Stay faithful to what the printed text says happens. Do not add events, creatures or details.
- `baby-witch-town`: the throat-cutting, the eyes in the milk and the boiled daughter are never drawn, silhouetted or hotspotted. The brief for those beats shows the dark, the lamp edge, a doorway or an empty hearth.
- Hausa people, compounds, dress and objects fit the tale and period; no caricature; no real, identifiable person.
- End every brief with: "Not reviewed by a Hausa reader." Only a person removes that line.
