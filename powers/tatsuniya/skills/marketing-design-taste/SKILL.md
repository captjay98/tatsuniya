---
name: "marketing-design-taste"
description: "Design and review Tatsuniya's public pages (home, tales preview, how it's made, pricing, FAQ, press, 404, offline) so they are plain, honest, haunting and consistent with the reader. Use when building or reviewing any marketing route or the trailer, or when a page looks generic or templated."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Marketing design taste (Tatsuniya)

Adapted for this repository from the idea of a "taste" checklist for frontend work. The global skill `design-taste-frontend` lives outside the repository (global skills are not visible to Kiro or to a judge reading the repo); this file is a short, repo-owned distillation written for Tatsuniya, not a copy. Read `.kiro/specs/marketing-site/requirements.md`, `.kiro/steering/design-quality.md`, `art-direction.md`, `fright-and-safety.md` and `honesty.md` first; they win over anything here.

## Rules

1. **Plain copy, honest.** Short sentences, no hype words, no exclamation marks in headings, no claim that AI wrote or improved a tale. Every number comes from a file. The banned list lives in `scripts/copy-lint.mjs`.
2. **One system.** Use only the reader's tokens, fonts (Gentium Plus, Cormorant Garamond, self-hosted), buttons and the lamp. No new colour, font or spacing value on a marketing page.
3. **One idea per screen on a phone.** A section is one heading, one short block and one image or action. Equal outer edges. Tested at 360x800, 390x844 and 1440x900.
4. **Art leads, text supports, text stays complete.** The first visual is a plate or the lamp. With art and sound off the page still says everything.
5. **Real material only.** Use the repository's plates, creature frames, captures and the mark, each labelled "AI-assisted art". No stock photography, no third-party asset, no invented testimonial, rating or count.
6. **A hero entrance and one or two dealt moments** (the lamp hero; the trailer). Not a motion on every element. Every animation has a reduced-motion override. No flash above 3 per second. No sound without a visitor's action.
7. **Effects serve the lamp.** Fog, flicker and embers only inside or around the lamp, never as page decoration, and never in a way that costs the budget in `config/marketing.json`.
8. **Quiet micro-interactions.** Focus rings, hover and press states that are visible and short; controls at least 44x44; text at least 12 px.
9. **Check before done.** Run the marketing checks (copy lint, budget script, axe, the visual review gate) and look at the screenshots; do not report a page as done on a unit test alone.

## Decided points (D18)

Home at `/`, shelf at `/shelf`; screenshots in `docs/evidence/ui/`; trailer voice is the narrator-male voice (provisional `aliyu`); the trailer carries "Ga ta nan" (ear check pending); a WebM clip only within 600 KB per tale, otherwise plates and frames. The top fright level is shown as "Nightmare (tsoro)" (D15).

## Do not
- Do not regenerate a screen the mock already has; port it.
- Do not draw violence. The darkest tales are shown by silhouette, light and caption.
- Do not name the contest, a prize or a placing anywhere but `/press`.
- Do not claim a design MCP or a global skill was used unless a recorded output (`docs/ui/marketing/direction.md`) says so.
