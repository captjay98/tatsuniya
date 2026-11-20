# Design: Class packet, exam mode, share card and mistake report

Implements `requirements.md` (PACK-R1 to PACK-R5). Cites READ-R17, `docs/decisions.md` D8, LIB-R3, LIB-R4, DEPLOY-R7, TATSU-R2, `docs/spec-issues.md` TATSU-SI-8, SI-11, SI-26.

## Overview

All four tools are client-side functions over the tale JSON and the local stores. Pure builders (`buildPacket`, `packetToMarkdown`, `layoutShareCard`, `outboxStep`) are separated from DOM and canvas code so that the rules are property-tested. The only network call is `submitMistakeReport`, wrapped by the outbox state machine.

## Components

- **`workbench.ts`** (shared with LIB): `buildPacket(tale) -> { rows, vocab, prompts, label, credits }`, `packetToMarkdown(packet) -> string`.
- **`share-card.ts`**: `layoutShareCard(tale, beat, metrics) -> { lines, fontPx, truncated }` (pure, with a text-measure function injected) and `drawShareCard(ctx, layout)`.
- **`outbox.ts`**: `outboxStep(state, event) -> { state, effects }` reducer with events `submit`, `online`, `ok`, `tooMany`, `rejected`, `networkError`, `tick`.
- **`print.css`**: `@media print` rules.
- **Exam mode**: a `data-exam` attribute on `#theater-shell` and CSS; a `reveal` handler.

## Data models

Report body and error responses: `docs/interfaces.md` section 6 (`submitMistakeReport`). Outbox record: section 8. Packet and share card are generated, never stored.

## Correctness properties

- **P1: The packet has every beat.** For any tale, the packet has one row per beat in order, with the three text columns equal to the beat's fields, and a vocabulary row for every distinct headword of the notes and no other. Validates: PACK-R1.1, PACK-R1.2.
- **P2: Prompts are never invented.** The packet's prompts equal the tale's `prompts`; an empty array yields none. Validates: PACK-R1.3.
- **P3: Markdown matches the screen.** For any packet, parsing the markdown table returns the same rows and columns, hooked letters unchanged, pipes escaped. Validates: PACK-R1.4.
- **P4: Provenance travels.** For any tale with `needsNativeReview: true`, the packet, the markdown and the share card contain "Modern Boko draft" and the collector credit. Validates: PACK-R1.5, PACK-R4.3.
- **P5: Print is clean.** In print emulation, the stage, the player bar and controls are not displayed, text is black on white, rows do not split, the header repeats and the page margin is at least 15 mm on A4 and Letter. Validates: PACK-R2.1, PACK-R2.2, PACK-R2.3.
- **P6: Exam mode masks and reveals.** With Exam Mode on, the English line is blurred and hidden from the accessibility tree, Reveal unmasks the current beat only, underlines are hidden until focus or hover, and the setting persists. Validates: PACK-R3.1, PACK-R3.2, PACK-R3.3, PACK-R3.4.
- **P7: The share card never loses its attribution.** For any Hausa and English text lengths from 1 to 1200 characters, `layoutShareCard` returns lines that all fit the width, a font of at least 28 px, and the attribution line intact, truncating the body when needed. Validates: PACK-R4.2, PACK-R4.3.
- **P8: The share card is 1080x1350 and untainted.** The downloaded PNG decodes to 1080x1350, `toBlob` succeeds (the canvas is not tainted), the file name matches the pattern and fonts were loaded before drawing. Validates: PACK-R4.1, PACK-R4.4, PACK-R4.5.
- **P9: Report validation.** For any input, a report with a type outside the five, an empty note, a note over 1000 characters or a missing field is refused on the client with a field message and nothing is sent. Validates: PACK-R5.1, PACK-R5.2.
- **P10: Outbox is at-most-once and never loses a report.** For any sequence of events, an entry is removed only after `ok` or `rejected`, `tooMany` and `networkError` keep it, a successful send happens at most once per entry, and retries after `tooMany` are at least 60 s apart. Validates: PACK-R5.3, PACK-R5.4, PACK-R5.5, PACK-R5.6.
- **P11: The report collects only five fields.** The request body has exactly the keys `tale`, `beat`, `sourcePage`, `type`, `note`. Validates: PACK-R5.6.
- **P12: The sheet is usable on a phone.** At 360x800 the sheet has no horizontal scroll, status text is in an `aria-live` region and every control is at least 44 px. Validates: PACK-R5.7.
- **P13: Inner pages pass the visual gate.** For the overflow menu, source sheet, packet dialog, share dialog and report sheet at 360x800, 390x844 and 1440x900, there is no horizontal overflow, no clipped text, every control is at least 44x44 px, the menu box never intersects `#sub-boko` or `#sub-en`, and a screenshot file with the qa review and the owner's signature exists for each page and viewport. Validates: PACK-R6.2, PACK-R6.3, PACK-R6.4.
- **P14: Ported, parity recorded.** Every id and token these pages take from the mock exists in the app, and the parity report lists each screenshot difference with its status (accepted or fixed). Validates: PACK-R6.1, PACK-R6.5.
- **P15: Dialogs are accessible in every mode.** Each dialog traps focus, closes on Escape, returns focus, works with reduced motion, Gentle and sound off, and states its status in an `aria-live` region. Validates: PACK-R6.6.

## Error handling

- Canvas or `toBlob` failure shows "Could not make the card" and leaves the dialog open.
- A malformed outbox record is dropped (LIB-R4.3). A server 5xx is treated as `networkError`.
- Print never fails silently: if `window.print` is missing the Markdown export is offered.

## Testing strategy

Builders and reducers are property-tested. Canvas tests use `@napi-rs/canvas` or a Playwright page; print emulation uses Playwright `emulateMedia({ media: "print" })`. The outbox is tested with a fake clock and a fake network.
