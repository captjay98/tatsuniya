---
inclusion: fileMatch
fileMatchPattern: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.mjs", "**/*.css", "**/*.html"]
---
# Tech, budgets and accessibility

## Code
- TypeScript `strict`, plus `noUncheckedIndexedAccess`, `noImplicitReturns`, `noUnusedLocals`.
- Zod at every boundary. One tale schema, in a module both the app and `scripts/verify-tales.mjs` can import (plain JS, or compiled before the script runs).
- Defaults unless a spec says otherwise: Vitest for logic, Playwright at 360x800 and 1440x900 for layout, targets and console errors.
- "Done" means `npm run verify` is green: verify-tales, hook tests, types, tests and the bundle budget. (Once those scripts exist.)
- Pin exact dependency versions (no `^` or `~`) and pin the Node version.

## Budgets
- Reader JS (engine, audio, shadows, island glue) is at most 200 KB gzipped. `scripts/bundle-budget.mjs` fails the gate above it.
- No runtime request leaves the origin. Fonts are self-hosted woff2 (Gentium Plus, Cormorant Garamond; latin + latin-ext cover the hooked letters).
- Audio is opus at 24-32 kbps. Images are AVIF or WebP. Each page scan is at most 140 KB.

## Accessibility
- 360x800 with no horizontal scroll. Every control at least 44x44 px. WCAG AA contrast.
- Text is at least 12 px. Anything smaller is a defect, including in the baseline mock: fix it in CSS (font sizes are not part of the stage contract).
- Status is never colour alone.
- Motion, flash and sound rules are in `fright-and-safety` (the single source). A new animation ships with its reduced-motion override.
