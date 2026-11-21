# Tatsuniya

**1913–1914 Hausa night tales, read beside their archival page scans under lamplight that closes in as the tale darkens.**  
Kiroween 2026 — **Costume Contest** entry. MIT licence.

Tatsuniya is an offline-first progressive web reader for the unabridged Hausa folklore collected by R. S. Rattray (from Malam Shaihu, 1913) and A. J. N. Tremearne (1914). Every beat links to its printed primary-source page scan, pairs Modern Boko Hausa with English and word notes, plays Hausa narration, and tracks atmospheric intensity through a calibrated **dread budget** with full `Gentle` and `prefers-reduced-motion` safety controls.

## Launch Scope
- **Seven launch tales** (five late-night horror tales and two gentle tales, with more to come): *Auta da Dodo*, *Gizo and the Greedy Birds*, *The Lion and the Leopard*, *Dodo and the Magic Door*, *The Water of Ladi*, *The Man Who Cheated Death*, and *The Baby-Witch Town*.
- **Surfaces:** Shelf, Lamplight Reader, Source View (1913–1914 scan beside text), Wordbook, Classroom Packet & Exam Mode, `/judges` (90-second path), and offline PWA support.

## Honesty Standards
- No AI-written or AI-"improved" folklore text: every tale comes verbatim from the 1913–1914 public-domain editions with exact page citations.
- A transcript is marked `"proofread"` only with a named human reviewer and matching SHA-256 hash; agent checks are labelled `"agent-checked"`.
- Every voice track is explicitly labelled `"human narration"`, `"synthetic voice (Spitch)"`, or absent.
- Painted plates are explicitly labelled `"AI-assisted"`.

## Built with Kiro
- **Specs & steering:** `.kiro/specs/` (10 specs), `.kiro/steering/` (20 domain/safety rules), `.kiro/hooks/` (22 fail-closed hooks enforcing provenance, dread budget, audio labelling, and tick gating), `.kiro/agents/` (16 lanes), `.kiro/workflows/` (8 workflows), and `powers/tatsuniya/`.
- **Docs:** [docs/kiro-writeup.md](docs/kiro-writeup.md), [docs/kiro-usage-tracker.md](docs/kiro-usage-tracker.md), [docs/devlog.md](docs/devlog.md), [docs/interfaces.md](docs/interfaces.md).

## Licence
Licensed under the [MIT License](LICENSE).
