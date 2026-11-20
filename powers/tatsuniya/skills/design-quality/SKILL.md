---
name: "design-quality"
description: "Use when building, porting, polishing or reviewing any screen, inner page (settings, overflow menu, source sheet, shelf, class packet, wordbook, sources, waitlist forms) or layout, or when a task asks for screenshots, visual parity or the visual review gate."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (corpus/, scripts/verify-tales.mjs, docs/interfaces.md). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
(Mirrored from `.kiro/steering/design-quality.md`; the power has no steering folder, so it ships as a skill.)
# Design quality (D7, D8)

Inner pages are first-class design work, not leftovers. The owner's review found them plain; the polish of the mock is the bar.

## Port, do not regenerate
Port the mock code (`mocks/theater` and the other mock folders) into the app and adapt it. Never regenerate a screen from the specs: a regenerated screen drifts from the mock and loses its polish. Keep the mock's tokens, spacing, type scale and motion.

## Visual review gate (every inner page)
1. Screenshot every inner page at **360, 390 and 1440 px** wide (settings, overflow menu, source sheet, shelf and library, class packet and wordbook, sources, waitlist forms, 404 and offline). Use the Orca browser or Playwright; store under `docs/evidence/ui/`.
2. The `qa` agent reviews each shot against `art-direction` (soot and lamp, legibility, tap targets of at least 44x44, no overlap, no clipped text) and writes findings to `docs/evidence/qa/`.
3. The owner signs each page off. A page without a signature is not done and its task is not ticked.

## Visual parity
A parity task screenshots the built app against the mocks at the same viewports and fails on a visible difference in layout, colour or type that is not a recorded decision.

## Known findings that must be fixed (not rediscovered)
- **100dvh needs a `vh` fallback.** The mock sets `height: 100dvh` (`motion-theater.css` line 197) and `min(88dvh, 820px)` (line 1127) with no fallback; it is blank at 360x640 on Android 11 and Chrome 91 (`docs/evidence/device/README.md`). Write `height: 100vh;` first, then `height: 100dvh;`, and the same for every `dvh` use.
- **360px findings** (`docs/evidence/qa/defects.md`, owner review): the header wraps to three lines and drops the "(tsinke)" label; the brand sub-line runs over the source line (QA-4); the plate is almost black at 360 so hotspot labels are barely legible; a long paragraph beat runs under the header; at last beats the text fills the viewport and hides the art (QA-5); the overflow menu covers the English line.
- **Touch.** The mock has no `touch-action: none` or pointer capture on the stage, so finger drag is unproven. Set both, and test on a device.
- **Full Dark first run.** The lamp drifts for the first beat, a "drag the lamp" hint shows, and a slow idle sweep keeps the art visible with no input.
- No text under 12 px (SI-34); controls at least 44x44.
