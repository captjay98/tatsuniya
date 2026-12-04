# Tatsuniya

**1913–1914 Hausa night tales, read beside their archival page scans under lamplight that closes in as the tale darkens.**  
Kiroween 2026, Costume Contest entry. MIT licence. State of this file: 2 Dec 2026 (counts re-read that day with `ls`, `grep`, `wc -l` and the commands named below; see `docs/kiro-writeup.md`).

Tatsuniya is an offline-first progressive web reader for Hausa folk-tales collected by R. S. Rattray (told by Malam Shaihu, 1913) and A. J. N. Tremearne (1913 and 1914). Each beat names its printed source page; the Source sheet shows the scan beside the text. The reader pairs a modern-Boko Hausa draft with the printed 1913–1914 Hausa, the printed English and word notes, plays a synthetic voice (AI), and moves the lamp, silence and sound with a per-tale **dread budget** (levels Gentle, Night, Full Dark, Nightmare). Gentle and Reduced Motion are one tap away.

## What exists today (2 Dec 2026)
- **Seven launch tales, compiled** (more to come): *Auta da Dodo*, *Gizo and the Greedy Birds*, *The Lion and the Leopard*, *Dodo and the Magic Door*, *The Water of Ladi*, *The Boy Who Cheated Death*, *The Baby Who Outwitted the Witch and Built the First Walled Town*. 166 beats in all, and each beat has a synthetic-voice clip (`public/audio/<tale>/manifest.json`, 166 entries).
- **Voice:** "synthetic voice (AI)", model `gemini-3.8-flash-tts`. It is not human narration and not a reviewed reading. Word highlights are **duration-estimated** from each clip's length (`retimeWords` in `scripts/wire-audio.mjs`); they are not forced-aligned.
- **Plates:** painted plates are labelled "AI-assisted art".
- **Hausa text:** every tale is a **"Modern Boko draft"**: `review.needsNativeReview` is `true` in all seven tale files, and **no native Hausa reader has signed any of them**. The print transcripts are "agent-checked" against the scans, not human-proofread.
- **Checks:** `node scripts/verify-tales.mjs` read 8 files, 0 faults, 1 warning (`dodo-magic-door` has 1 scene; re-run 2 Dec). All seven launch tales now have a `tale-auditor` VERDICT: PASS recorded in `docs/RUN-LEDGER.json` (26 Nov; one pass each, and `dodo-magic-door` needed a second round after finding B1, a word change in beat 6 that was reversed). This is an **agent check ("agent-checked")**, not a human review, and the auditor's model name is its own claim, unconfirmed from inside the session. Findings and owner items per tale: `docs/tale-audits.md`. Every tale stays a "Modern Boko draft" with `needsNativeReview: true` until Jamal Ibrahim Umar signs it.
- **Gates:** `npm run verify` on 2 Dec, after the parity specs were added: 20 steps passed, 0 failed, 0 skipped (1890 unit tests, 912 e2e, 5 e2e-preview, 1086 script tests). Visual gates, all agent-checked, none a human review: d41-marketing-r1 APPROVED, but the later marketing-pages-r1 round (28 Nov) is NOT APPROVED with 2 blockers, and their fixes have not been re-reviewed; d41-reader-r1 NOT APPROVED after 2 rounds, and the reading screen was redesigned on 1 Dec and has not been reviewed since.
- **Deploy:** https://tatsuniya.jamalibrahim.dev (live on Cloudflare Workers + D1). Owner-run deploy, reported by the owner on 4 Dec 2026: version `3bd2b5ac-5448-4f9f-aca5-8d419dcde3a5`, 545 static assets, D1 binding `DB`, `WRITE_LIMITER` 5 requests per 60 s. An agent has not checked the live site (`docs/deploy-log.md`).

## Surfaces
Shelf, Lamplight Reader, Source sheet, Wordbook, class packet and Exam mode, `/judges` (90-second path), pricing page and waitlist (no live checkout), an installable offline PWA. No accounts.

## Honesty standards
- No AI-written or AI-"improved" folklore text. Tale text is copied from the transcript; the sources are public-domain editions; `ha` re-spells the print and changes no word.
- A human check of a transcript needs a named record; an agent check is called "agent-checked". "Complete" needs a named native Hausa reviewer and a matching `haSha256`; none exists.
- A voice is "human narration", "synthetic voice (AI)" or absent. No tale carries human narration.
- Hooks: a hook is said to have fired only where `.kiro/hooks/logs/blocks.jsonl` or `sessions.jsonl` shows it. Workflows are said to have run only where a run id is in `docs/RUN-LEDGER.json`; the per-workflow record is in `docs/kiro-usage-tracker.md` (five of the eight have a ledger entry, three are `not run`).

## Built with Kiro
Specs (`.kiro/specs/`, 10), steering (`.kiro/steering/`, 21 files), hooks (`.kiro/hooks/`, 22 hook files), agents (`.kiro/agents/`, 16), workflows (`.kiro/workflows/`, 8), skills (`.kiro/skills/`, 21) and a power (`powers/tatsuniya/`). Counts were read with `ls` on 2 Dec; the hook runner (`node .kiro/hooks/tests/run.mjs`) printed `1450/1450 checks passed.` the same day. See [docs/kiro-writeup.md](docs/kiro-writeup.md), [docs/kiro-usage-tracker.md](docs/kiro-usage-tracker.md), [docs/devlog.md](docs/devlog.md), [docs/interfaces.md](docs/interfaces.md).

## Sources
Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913), tales told by Malam Shaihu; Tremearne, *Hausa Superstitions and Customs* (1913) and *Hausa Folk-Tales* (1914). Scans from archive.org (public domain).

## Licence
Code and docs: [MIT](LICENSE). The 1913–1914 sources are in the public domain. Plates and synthetic audio carry their own tool terms, recorded in `art/briefs/` and `public/audio/*/manifest.json`; commercial-use terms for plates are not confirmed.
