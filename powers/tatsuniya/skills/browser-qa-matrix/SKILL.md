---
name: "browser-qa-matrix"
description: "Run the browser QA matrix (3 viewports x 3 fright levels x reduced motion on/off) against the reader or the static mocks and report PASS, FAIL or UNVERIFIED per check with evidence. Use at every UI gate, after changing the stage CSS or hotspot code, and before submission."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Browser QA matrix

Script: `scripts/qa-matrix.mjs` (read-only on the app; writes `docs/evidence/qa/results.json` and small JPEGs).

1. Pin the browser library: `npm i --prefix /tmp/tatsu-qa-pw --save-exact playwright-core@1.65.0` (matches chromium headless shell 1254 in `~/Library/Caches/ms-playwright`; if that cache is missing, `npx playwright@1.65.0 install chromium-headless-shell`).
2. Run: `QA_PW_DIR=/tmp/tatsu-qa-pw node scripts/qa-matrix.mjs`. Exit 1 means at least one FAIL.
3. Checks per combination: zero external requests, zero console errors, zero 4xx, `scrollWidth <= clientWidth`, `html[data-fright]` and `data-reduced-motion` set through the real Settings UI, hooked-letter font loads and renders, every id in `contract/stage-contract.json`, forbidden ids absent, player bar targets >= 44x44, hotspot clamp (`left >= 8`, `right <= vw-8`) on every beat, pins >= 44 px, reduced motion: planes static and no infinite animations, no audio before a tap, each token declared once.
4. `#player-bar` and `#threshold-gate` are `UNVERIFIED` until the app has them. UNVERIFIED is never a pass.
5. Look at the screenshots: text overlap and hidden art are not visible to the metrics (see QA-4, QA-5 in `docs/evidence/qa/defects.md`).
6. Write defects to `docs/evidence/qa/defects.md`; fix only plain bugs, and only in the mocks; never edit hooks. Never commit.

When the app exists, point `ROOT/mocks` and the two page URLs at the built app (edit the list at the end of the script) and add its routes.
