---
name: "narration-handoff"
description: "Take a human narrator's recording from raw audio to per-beat opus files with word timings. Use when a narrator delivers a recording, or when planning the recording session for a tale."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Narration handoff

Rights first. Before any recording is used, there is a signed or written agreement with the narrator: name and credit line, dialect, the right to publish and sell, and payment. Record it in `docs/narration/<tale-id>.md`. No agreement, no audio in the product.

1. **Brief.** The narrator reads the tale's proofread printed text as it is. They may pronounce naturally. They read each beat as one take, with a pause between. Quiet room, phone or mic held steady, 48 kHz WAV, mono.
2. **Split.** Cut one file per beat: `audio/<tale-id>/<nn>.wav`.
3. **Encode.** `ffmpeg -i in.wav -ac 1 -ar 24000 -c:a libopus -b:a 28k out/<nn>.opus`. Keep each beat well under 100 KB.
4. **Align.** Produce `words: [{ w, t0, t1 }]` for every beat with a forced aligner. Record which tool and version in `docs/narration/<tale-id>.md`. Accept alignment within 150 ms. If no aligner handles the text reliably, ship beat-level timing only and say so.
5. **Check.** Every beat's audio duration covers its last `t1`. The file belongs to this tale and this narrator. Then set `beat.audio` and the narrator block (`name`, `dialect`, `year`).
6. **Label.** The product shows "human narration" with the narrator's credit. A synthetic voice is labelled "synthetic voice (Spitch)". Never mix them in one tale without saying so.
