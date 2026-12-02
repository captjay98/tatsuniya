# Devpost listing (draft, updated 2 Dec 2026)

Draft only. Placeholders to fill by the owner: [live URL], [repo URL], [video URL]. Figures were re-read on 2 Dec 2026 (task counts, hook runner, `blocks.jsonl`, audio manifests, dry run; see `docs/kiro-writeup.md`). Re-measure before pasting. Category: Costume Contest.

## Project name
Tatsuniya

## Tagline
Hausa night tales from 1913 and 1914, read beside their page scans, under a lamp that closes in.

## Inspiration
R. S. Rattray printed Hausa tales told by Malam Shaihu in 1913. A. J. N. Tremearne collected others in 1913 and 1914. The books are in the public domain, and the Hausa is printed in a spelling most readers today cannot read easily. We wanted the tales readable and the source visible: the modern spelling first, the printed page one tap away.

## What it does
- Seven tales, with more to come: *Auta da Dodo*, *Gizo and the Greedy Birds*, *The Lion and the Leopard*, *Dodo and the Magic Door*, *The Water of Ladi*, *The Boy Who Cheated Death* and *The Baby Who Outwitted the Witch and Built the First Walled Town*. 166 beats in all.
- Each beat names its source page. The Source sheet shows the scan beside the text. The printed English and word notes sit alongside the Hausa.
- The Hausa shown first is a **modern-Boko draft**: the print re-spelled, same words in the same order. No native Hausa reader has signed any of the seven tales yet, and the app says "Modern Boko draft".
- Narration is a **synthetic voice (AI)**, one clip per beat. It is not a human narrator and not a reviewed reading. Word highlights are estimated from each clip's length; they are not aligned to the audio word by word.
- The lamp follows your finger. Four levels (Gentle, Night, Full Dark, Nightmare) set how far the dark closes in; each tale has a dread budget, sound stays off until the first tap, and Gentle and Reduced Motion are one tap away. Violence in *The Baby Who Outwitted the Witch and Built the First Walled Town* is told through darkness and sound and is never drawn.
- Painted plates are labelled "AI-assisted art".
- Offline once a tale is cached. No accounts, no analytics, no live checkout (a pricing page and a waitlist only).

## How we built it with Kiro
- Specs: 10 specs; 232 of 281 tasks ticked. Tasks are ticked only by a separate audit lane, and a hook refuses a tick that has not passed.
- Hooks: 22 hook files; the runner reports 1450 of 1450 checks passed. `blocks.jsonl` holds 162 refused actions, 142 of them on shell commands (tool `execute_bash`) and the rest on file edits. The shell guard can be bypassed; a hash manifest makes an edit visible after the fact.
- Steering: 21 files, including an always-on honesty file (what we never claim) and a lessons checklist built from faults we hit.
- Agents: 16 lanes. Builders and checkers are separate. Three checkers (`tale-auditor`, `tatsuniya-reviewer`, `visual-reviewer`) are configured on `claude-opus-5.5`; `task-auditor`, which ticks tasks, is on `auto`. No checker audits its own work.
- Gate: `npm run verify` on 2 Dec ends `20 passed, 0 failed, 0 skipped` (1890 unit tests, 909 end-to-end, 5 on the built preview, 1086 script tests).
- Full account, failures included: `docs/kiro-writeup.md`, `docs/kiro-usage-tracker.md`, `docs/devlog.md`.

## Challenges
- Two lane reports claimed writes that did not exist (`docs/lessons.md` PR-4 and PR-10); we now verify every claimed write on disk.
- Two lanes building at once, and stale builds, cost review rounds.
- Narration hit a quota error (HTTP 429) and then a credit error (402) before the last tale finished.
- A visual review (B-1) found the FAQ's voice claim did not match the tales; the FAQ now reads "5 of 7 launch tales have a voice" (`docs/evidence/visual/ui-d41-marketing-r1-verdict.md`).

## What is not done
- No native Hausa review. Every tale is a draft.
- No human narration.
- The visual reviews are not approved. The reader's failed two rounds, and its reading screen was redesigned on 1 Dec and not reviewed since. The marketing pages' latest round (28 Nov) found 2 blockers; the wording they quoted is gone from `src/`, but no reviewer has looked again. All reviews are agent-checked, not human reviews.
- Not deployed: the Cloudflare dry run reads 545 files and lists its bindings. No live checkout.
- All seven tales have a `tale-auditor` PASS (an agent check, not a human review; one tale needed a second round after the auditor found a changed word, which was restored). Every tale is still a "Modern Boko draft" until Jamal Ibrahim Umar signs it. Findings are in `docs/tale-audits.md`.

## Built with
TanStack Start, React, Cloudflare Workers and D1 (dry run only), Vite, Vitest, Playwright, Gemini text-to-speech (`gemini-3.8-flash-tts`) Gemini image tools and Microsoft MAI-Image-2.7 (Azure AI Foundry) for plates, Kiro (specs, steering, hooks, agents, a power, MCP for documentation lookups).

## Credits
Tales told by Malam Shaihu and translated by R. S. Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913). Collected by A. J. N. Tremearne, *Hausa Superstitions and Customs* (1913) and *Hausa Folk-Tales* (1914). Scans from the Internet Archive. Code under the MIT licence.

## Links
- Live: [live URL]
- Repository: [repo URL]
- Video: [video URL]
