---
name: "hausa-review"
description: "Build the native-review pack for a tale's modern Boko text (change list, word notes, questions) and apply a reviewer's verdicts without ever marking anything reviewed yourself. Use when a tale's `ha` is drafted and needs a Hausa reader, or when a verdict comes back."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Hausa review pack

The owner or another named native Hausa reader is the only reviewer. An agent drafts and prepares; it never signs. Until a person signs, `review.needsNativeReview` is `true` and the reader shows "Modern Boko draft".

Build the pack: `docs/review-packs/<slug>.md`
1. Header: tale id, collection and number (from `corpus/candidates.json`), date from `date`, the `haSha256` the pack was built against.
2. One row per beat: beat number, source page, `colonial1913`, `ha`, the change list entries for that beat (print form to modern form), and a verdict cell left empty (`ok`, `fix: <text>`, `unsure`).
3. A word-notes table: word, modern form, 1913 form, gloss (`unverified` when unknown; never guess).
4. Questions for the reader: archaic words, word division, hooked-letter choices, quotation punctuation, anything where two spellings are defensible.
5. A short audio section if Spitch audio exists: the reader notes pronunciation faults.
6. Footer: "Prepared by an agent. Not reviewed." Remove only when a person has filled the verdicts and signed.

Apply verdicts (only when the owner hands you filled cells)
- Change `ha` only as the verdict says, spelling only. A verdict that asks for a different word is not applied: report it to the owner as a content decision.
- Recompute `haSha256` after the change. Set `review.by` and `review.date` only with the reviewer's name and date given in writing by the owner; do not infer them.
- Run `node scripts/verify-tales.mjs <id>` and the `tale-auditor`.
- Review order (D22): the owner reviews in the build order `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`, `dodo-magic-door`, `water-of-ladi`, `cheated-death`, `baby-witch-town`; stretch tales only after those seven.

End-of-run review (autopilot): the owner reviews at the end in `review/`, built by `node scripts/review-board.mjs` (per-tale proofreading queue with the scan crop, the agent's proposed Boko and a confirm or reject field; decisions go to `review/decisions.json`). `node scripts/apply-review.mjs` writes the review record, and it refuses to run unless the owner sets `REVIEW_AS_OWNER=1` in his own shell. An agent never runs it with that variable, never fills a decision and never sets `complete`; until then every tale stays "Modern Boko draft", "agent-checked".

Never: edit a verdict cell, machine-translate and present it as reviewed, fix a word "from memory", or write that a Hausa reader looked at something that no one did. Wording in the UI and write-up says "agent-checked" or "Modern Boko draft" until the sign-off exists.
