# Narration agreement: <slug>

Copy this file to `docs/narration/<slug>.md` and fill every line. `node scripts/check-narration-rights.mjs <slug>`
refuses a recording while any field is missing, empty or still a placeholder. Fill in only what the written
agreement says; never invent a name, date or term (CORP-R6.1).

- Narrator name: <name>
- Credit line: <as it will appear in the reader>
- Dialect: <dialect and town>
- Right to publish and sell: <must begin with "yes", then the scope: app, video, paid edition>
- Payment: <amount or terms agreed, and whether paid>
- Signed: <how the agreement was made in writing, its date, and who holds it>
- Aligner and version: <tool and version once aligned (CORP-R6.3); "none yet" until then>

## Notes

- Recording date and place:
- Alignment result (words within 150 ms, or beat-level timing only):
- The `narrator` block (`name`, `dialect`, `year`) is set in the tale only after the audio passes the audio asset check (CORP-R6.4).
