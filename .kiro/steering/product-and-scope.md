---
inclusion: always
---
# Product and scope

Tatsuniya is a reader for the 1913-1914 Hausa night tales collected by R. S. Rattray (from Malam Shaihu) and A. J. N. Tremearne: the printed text beside its page scan, a narrated voice, and lamplight that closes in as the tale darkens. It is a real product, first shown at the Kiroween 2026 Costume Contest (deadline 4 Dec 2026, 2:00 pm PT).

## Scope for 4 Dec
- Seven launch tales (D22), all playable (reader, beats, English, word notes, art, sound, fright levels), built one at a time in this build order, which is also the native-review order: `auta-dodo` (lead, full-dark, Seven Stones, free after judging per the master plan §3C, owner to confirm: TATSU-SI-6; human narration if a narrator is recorded by 25 Nov, otherwise text only), `gizo-greedy-birds` (gentle, free), `lion-leopard` (gentle, chant, free), `dodo-magic-door` (full-dark), `water-of-ladi` (sung refrain), `cheated-death` (full-dark, heavy), `baby-witch-town` (full-dark, the heaviest and last; violence told through darkness and sound, never drawn). Five scary late-night tales and a gentle pair. Free tier: `auta-dodo`, `gizo-greedy-birds`, `lion-leopard`; paid Night Edition: the seven-tale bundle. Three stretch tales (`goat-hyena`, `gizo-hyena-cubs`, `gizo-lion`, `launch: "stretch"`) are built only if time remains, shown on the shelf as "Coming", never advertised as launch tales; they arrive as updates if built. Public wording: "seven tales, with more to come", never "ten tales". The list and sources live in `corpus/candidates.json` (`launch: "locked"` or `"stretch"`) and plan §3C; the order and the free tier are pinned by `scripts/lib/catalogue.mjs` and `scripts/tests/catalogue.test.mjs`. Hausa text and its audio appear only once that tale's transcript is proofread; what an unproofread tale shows on 4 Dec is an open decision (plan §3C).
- Surfaces: shelf, reader, Source (scan beside the text), About and sources, `/judges` (the 90-second path), wordbook, class packet, Exam mode, share card, report a mistake, an installable offline PWA.
- Not built: accounts, streaks, social feeds, live checkout (a waitlist and a pricing page only), a children's product, any AI-written or AI-"improved" tale.

## What we never claim
- A transcript is "proofread" only with a record (who, which page, when). An agent proofread is labelled "agent-checked", never "reviewed".
- A voice is "human narration", "synthetic voice" (or provider-qualified from config) or absent. Never attach one tale's audio to another tale.
- Painted plates are labelled AI-assisted.
- Nothing is called complete unless every beat names its source page and a named human reviewer has signed the tale.

## Cut order if time is short
First the stretch tales (never started unless the seven are done), then synthetic TTS audio for the last tales in the build order (`cheated-death`, `baby-witch-town`), then Exam mode and share-card polish, then extra art scenes (keep at least one plate per tale). No launch tale is cut, but the product may ship at five or six if the two heaviest are not done, and the copy then says what is complete; an unproofread tale follows the open decision in plan §3C.
Never cut: the hooks, the verify gate, offline, accessibility, the judges path.
