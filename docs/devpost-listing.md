# Devpost listing: Tatsuniya

Category: **Costume Contest** · Live: **https://tatsuniya.jamalibrahim.dev** · License: **MIT**

## Project name
Tatsuniya

## Tagline
1913–1914 Hausa night folk-horror read by dragging an oil lamp across the dark, with the original archival page scan one tap away.

## Inspiration
In 1913 and 1914, Malam Shaihu's Hausa tales were printed by R. S. Rattray (*Hausa Folk-Lore, Customs, Proverbs, Etc.*) and A. J. N. Tremearne (*Hausa Superstitions and Customs*, *Hausa Folk-Tales*). Those public-domain books hold some of West Africa's sharpest folk horror — shapeshifting Dodos, walled-town witches, trickster spiders, and Death with an axe — trapped in century-old colonial orthography that modern readers struggle to read.

Tatsuniya brings those stories back to the fireside: modern Boko Hausa first, a draggable clay oil lamp cutting through pitch darkness, low-register night soundscapes, and the exact 1913–1914 Internet Archive page scan one tap away on every beat.

## What it does
- **Seven Hausa night tales (166 beats):** *Auta da Dodo*, *Gizo and the Greedy Birds*, *The Lion and the Leopard*, *Dodo and the Magic Door*, *The Water of Ladi*, *The Boy Who Cheated Death*, and *The Baby Who Outwitted the Witch and Built the First Walled Town*.
- **Interactive oil-lamp theater:** Drag your finger or cursor through the dark to reveal hidden corners and horned-beast cutout layers. Choose from four darkness levels — **Gentle**, **Night**, **Full Dark**, and **Nightmare (*tsoro*)** — each governed by a per-tale dread budget, with **Gentle** and **Reduced Motion** always one tap away.
- **Line-by-line archival provenance:** Tap **Source** on any beat to open the original 1913–1914 printed scan beside the modern Boko Hausa, historical English translation, and word notes.
- **Atmospheric WebAudio & synthetic Hausa narration:** Zero-file WebAudio synthesis (low sub-bass drone, breathing Harmattan wind, filtered bowed-dark swells, sparse thumps) that ducks cleanly under beat-by-beat Hausa narration and never autoplays before your first tap.
- **Offline-ready PWA & zero tracking:** Works offline once a tale pack is cached, with strict zero-third-party CSP, no accounts, and no analytics.

## How we built it with Kiro
- **10 Specs (237 of 281 tasks ticked):** Every feature, corpus rule, fright budget, and marketing contract lives in `.kiro/specs/`, gated by a separate `task-auditor` lane and `tick-gate` hook.
- **22 Blocking Hooks (`1,450 / 1,450` hook checks passing, `163` logged refusals in `blocks.jsonl`):** Enforced provenance locks, secret protection, zero-third-party asset checks, and owner-only boundaries on corpus and deployment files.
- **21 Steering Files & 16 Specialized Agents:** Builders and checkers run in separate lanes (`tale-auditor`, `tatsuniya-reviewer`, `visual-reviewer` on `claude-opus-5.5`; builders on `auto`). No agent audits its own work.
- **Automated Verification Gate (`npm run verify`):** 20-step gate covering **1,950 unit tests**, **912 Playwright E2E tests**, **5 built-preview offline tests**, and **1,089 script tests** (bundle budgets, provenance checks, header checks, accessibility, and dark-plate legibility).
- **Portfolio thread:** Tatsuniya shares one core rule with my other two Kiroween entries (**Warden + Kobo** and **Kira**): *an AI may draft, but only a person's verified yes makes it real.*

## Challenges
- **Keeping dark chiaroscuro art readable on phones:** Balancing pitch-black folk-horror plates with WCAG legibility across 360 px viewports and four fright levels, verified with automated corner-luma and axe-core Playwright tests.
- **Preventing duplicate creatures & prompt drift:** Enforcing plate provenance and `revealInDark` cutout alignment across 37 plates and 18 creature cutouts while staying under strict per-pack byte budgets.
- **Multi-agent discipline:** Separating builder and reviewer lanes, catching unverified write claims with disk-level checks, and enforcing owner-only boundaries on Hausa text edits and live deploys.

## Transparency notes
- **Text:** Modern Boko drafts respelled from the 1913–1914 public-domain print (with owner-ruled Hausa spelling edits applied 3 Dec 2026); the original scan sits one tap away on every beat.
- **Voice & Art:** Narration is synthetic AI voice (`gemini-3.8-flash-tts`, not human narration) with duration-estimated word highlights; painted plates are AI-assisted art (`MAI-Image-2.7`, commercial-use terms unconfirmed).
- **Commerce:** Pricing and waitlist are preview-only (no live checkout).

## Built with
TanStack Start, React 19, TypeScript, Cloudflare Workers, Cloudflare D1, Vite, Vitest, Playwright, WebAudio API, Gemini TTS (`gemini-3.8-flash-tts`), Microsoft `MAI-Image-2.7` (Azure AI Foundry), Kiro (specs, steering, hooks, custom agents, workflows, skills, MCP).

## Credits
Tales told by Malam Shaihu and collected/translated by R. S. Rattray (*Hausa Folk-Lore, Customs, Proverbs, Etc.*, 1913); collected by A. J. N. Tremearne (*Hausa Superstitions and Customs*, 1913; *Hausa Folk-Tales*, 1914). Public-domain page scans from the Internet Archive. Code under the MIT license.

## Links
- **Live:** https://tatsuniya.jamalibrahim.dev
- **Repository:** https://github.com/captjay98/tatsuniya
- **Video:** [Paste YouTube URL]
