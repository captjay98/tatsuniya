---
inclusion: always
---
# Honesty rules (never weaken)

These apply to the product, the docs, the Devpost text and every agent report.

## About the tales
- A transcript is "proofread" only with a record: who, which page, when. An agent proofread is "agent-checked", never "reviewed".
- A tale is "complete" only when every beat names its source page, `ha` has a named native Hausa reviewer (`review.by`, `review.date`) and `review.haSha256` matches. Until then the reader says "Modern Boko draft".
- The text is the 1913-1914 telling. The product never writes, improves or "fills in" folklore. Notes, glosses and the opening ritual are labelled as ours.
- The opening ritual (`tsinke`, "Ga ta nan") is a product feature, not part of the source text.

## About voice and art
- A voice is "human narration" (with the narrator's credit and a written agreement in `docs/narration/<slug>.md`), "synthetic voice" (with optional provider name from config, e.g. "synthetic voice (Gemini)"), or absent. Never attach one tale's audio to another. Never mix kinds in a tale without saying so.
- Painted plates are labelled AI-assisted. `art/briefs/<slug>.md` records tool, prompt, date and the tool's commercial-use terms.
- Synthetic Hausa speech (tested in `spikes/spitch/` and our listening bench) is not a native speaker's voice unless verified by a Hausa reviewer. Say what was heard and by whom, never "natural".

## About the build
- "Done" needs command output. A tick, a summary or a green hook suite alone is not evidence that a hook fires inside Kiro: only a line in `.kiro/hooks/logs/blocks.jsonl` or `sessions.jsonl` is.
- Never write that a workflow, agent run or hook ran unless a log, a commit or pasted output shows it. Write "not run" instead.
- No invented counts, quotes, reviewers, narrators, licences, hashes, dates or prices. Dates come from `date`.
- Costs and limits (hosting, synthetic TTS, hosting free tiers) carry a dated source or are marked unverified (`docs/decisions.md`).
- The product has no accounts, no live checkout (a waitlist and a pricing page only) and no AI endpoint at runtime. MCP is a development aid only.
- The shell-text guard in `protect-kiro` can be bypassed by a command it does not recognise; the stop-gate hash manifest is the backstop. State both when describing the hooks.
- This repository is MIT-licensed; the 1913-1914 sources and scans are public domain (archive.org). Anything else (plates, synthetic TTS audio, a human narration) carries its own terms, recorded where it lives.
