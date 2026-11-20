# Requirements: Class packet, exam mode, share card and mistake report

Ids: `PACK-R<n>`, criteria `PACK-R<n>.<m>`. Source: `docs/build-plan.md` R6, design §5.1, Group 6; `docs/decisions.md` D8; `mocks/theater/index.html` dialogs 4 to 6; `.kiro/steering/tech-and-budgets.md`. Where the build plan and this file differ, this file wins (`docs/spec-issues.md`).

## Introduction

Four tools for teachers and sharers: a printable interlinear class packet, an exam or recitation mode, a dark share card and a zero-login mistake report. The wordbook and Anki export belong to `library-offline-pwa` (LIB-R3); the two server functions are owned by `deploy` (DEPLOY-R7), this spec owns their client behaviour and the offline outbox.

## Glossary

- **Packet**: the generated interlinear handout of one tale.
- **Share card**: a 1080x1350 PNG of one beat.
- **Outbox**: `tatsuniya.reports.v2`, reports waiting to be sent.
- **Report type**: one of `spelling`, `meaning`, `audio`, `hotspot`, `content` (TATSU-SI-8).

## Requirements

### PACK-R1: Class packet

_User story: As a Hausa teacher, I want a clean handout of a tale, so that I can teach from paper or a file._

1. WHEN the reader opens `#packet-dialog` THEN THE SYSTEM SHALL generate for the current tale an interlinear table of every beat with columns Beat, 1914 printed Hausa (`colonial1913`), Modern Kano Boko (`ha`) and 1913 English (`en`), where a Rattray tale's first column is its Romanised line.
2. THE SYSTEM SHALL add a vocabulary table (`Hausa`, `POS`, `English`, `1913 -> Modern Boko`) built from every `notes[]` entry of the tale, without duplicate headwords.
3. THE SYSTEM SHALL add three comprehension and discussion prompts, taken from the tale's `prompts` array, and SHALL NOT invent a prompt when the array is empty.
4. THE SYSTEM SHALL provide a `.md` download of the packet whose table has exactly the rows and columns shown.
5. THE SYSTEM SHALL carry the provenance label of the tale ("Modern Boko draft" while unreviewed) and the source credits on the packet and in the `.md`.

### PACK-R2: Print stylesheet

_User story: As a teacher printing, I want a clean A4 or Letter page, so that no dark theme or button wastes ink._

1. WHEN the reader chooses "Print view" THEN THE SYSTEM SHALL apply `src/styles/print.css` so the page prints black on white, hides the stage, the player bar and every control, and shows only the packet.
2. THE SYSTEM SHALL avoid a table row breaking across a page, repeat the table header on each page and keep hooked letters legible.
3. THE SYSTEM SHALL fit A4 and Letter with a margin of at least 15 mm and no clipped column.

### PACK-R3: Exam and recitation mode

_User story: As a teacher or learner, I want to hide the English so that I can recite and test, so that the tale doubles as an exercise._

1. WHEN `#chk-exam` is on THEN THE SYSTEM SHALL blur the English line (`filter: blur(5px)`), hide the dotted underlines and the popover trigger until a token is hovered, focused or revealed, and keep the Hausa readable.
2. THE SYSTEM SHALL reveal the English for the current beat on a single press of a "Reveal" control, which is keyboard-operable and at least 44x44 px.
3. THE SYSTEM SHALL ensure the blurred English stays in the DOM for assistive technology only when Exam Mode is off, and SHALL hide it from the accessibility tree while masked.
4. THE SYSTEM SHALL keep the setting across reloads.

### PACK-R4: Dark share card

_User story: As a reader sharing a line, I want a good-looking image with the credit on it, so that the source travels with the quote._

1. WHEN the reader opens `#share-dialog` THEN THE SYSTEM SHALL draw the current beat's Hausa line, English line and attribution onto a soot-and-amber canvas whose download is 1080x1350 px, and a scaled preview in `#share-canvas`.
2. THE SYSTEM SHALL wrap text so no line is cut off, shrink the font down to a floor of 28 px at 1080 px width, and truncate with the provenance line kept if the text is still too long (the attribution is never dropped).
3. THE SYSTEM SHALL include the tale title, the collector and year and the label "Modern Boko draft" while unreviewed.
4. THE SYSTEM SHALL provide `#btn-download-card` (PNG) with the file name `tatsuniya-<slug>-<beat>.png` and SHALL use only local fonts and local images so the canvas is never tainted.
5. THE SYSTEM SHALL draw with the loaded Gentium Plus so hooked letters render, and SHALL wait for the font before drawing.

### PACK-R5: Mistake report

_User story: As a Hausa reviewer or reader, I want to point at a wrong word without signing up, so that errors are fixed._

1. WHEN the reader opens `#report-dialog` THEN THE SYSTEM SHALL show the tale, beat and source page being reported and a type selector with the five report types and a required details box of at most 1000 characters.
2. WHEN the reader submits THEN THE SYSTEM SHALL validate the fields and send `{ tale, beat, sourcePage, type, note }` to `submitMistakeReport`, and show "Sent, thank you" on success.
3. IF the reader is offline or the request fails with a network error THEN THE SYSTEM SHALL store the report in the outbox, show "Saved on this device; it will be sent when you are back online" and send it when the connection returns.
4. WHEN the server answers 429 THEN THE SYSTEM SHALL keep the report in the outbox, show a short "Try again later" message and retry at most once per minute.
5. WHEN the server answers 400 THEN THE SYSTEM SHALL drop that outbox entry and tell the reader the report was not accepted.
6. THE SYSTEM SHALL send each outbox entry at most once successfully, remove it on success, and SHALL collect nothing beyond the five fields.
7. THE SYSTEM SHALL keep the sheet usable at 360x800 with the status line in an `aria-live` region.

### PACK-R6: Inner pages are designed pages (visual review gate)

_User story: As the owner and a reviewer, I want the overflow menu, the source sheet, the class packet and wordbook, the share card and the report sheet to be as polished as the reader, so that nothing behind the story looks like an afterthought (decision D8)._

1. THE SYSTEM SHALL treat the overflow menu, the source sheet, the class packet and wordbook dialog, the share-card dialog, the report sheet and the exam-mode controls as first-class design work, built by porting the mock code (`mocks/theater/index.html` dialogs 4 to 6 and the menu) into the app and adapting it, and SHALL NOT regenerate them from the specs.
2. THE SYSTEM SHALL give each of those pages the same visual language as the reader (soot and amber, Gentium Plus, the lamp motif), a title and a Hausa label where the mock has one, a clear close control of at least 44x44 px, and states for empty, loading, error and success.
3. THE SYSTEM SHALL pass the visual review gate of `.kiro/steering/design-quality.md` for each of these pages: a screenshot at 360x800, 390x844 and 1440x900 saved under `docs/evidence/ui/inner/` (D18), reviewed against the art-direction steering by the qa agent, with the review recorded and signed by the owner.
4. THE SYSTEM SHALL fail the gate for a page whose screenshot shows horizontal overflow, text clipped by its container, a control below 44x44 px, or a menu or sheet covering the line the reader is on (the overflow menu SHALL NOT cover `#sub-boko` or `#sub-en`, READ-R17.2).
5. THE SYSTEM SHALL provide a visual-parity task that screenshots each of these pages in the app and in the mock at the three viewports and records every difference, each one accepted by the owner or fixed.
6. THE SYSTEM SHALL keep every page of this spec usable with reduced motion, in Gentle mode and with sound off, and SHALL read each dialog correctly with a screen reader (focus trapped, Escape closes, focus returns).
