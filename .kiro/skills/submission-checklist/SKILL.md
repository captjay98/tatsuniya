---
name: submission-checklist
description: Check the Kiroween 2026 submission requirements for Tatsuniya and report what is missing. Use in the last two weeks, and again the day before the 4 Dec deadline.
---
# Submission checklist (deadline 4 Dec 2026, 2:00 pm PT)

Verify each item from the repo and the live site, not from memory. Report PASS, FAIL or UNVERIFIED with evidence.

- [ ] Public GitHub repository, with an OSI licence at the root that the platform detects.
- [ ] `.kiro/` is committed and not gitignored (`git check-ignore -v .kiro/steering/product-and-scope.md` prints nothing).
- [ ] A working public URL that loads, installs as a PWA, and works offline after the first visit (run the `a11y-perf-auditor`).
- [ ] The `/judges` page opens without sign-in and leads through the 90-second path.
- [ ] Demo video under 3 minutes, on YouTube, public or unlisted as the rules require, showing the product working.
- [ ] Write-up of how Kiro was used (run the `kiro-writeup` skill). Every claim in it has evidence in the repo.
- [ ] Kiro credits requested before 1 Dec, 12:00 pm PT (Jamal does this).
- [ ] No secrets in the repo or history (`git log -p` search for keys), no API keys in `.env` committed.
- [ ] Source texts and scans are credited. Voice and plate labels (human, synthetic, AI-assisted) are on screen.
- [ ] Category fit: Tatsuniya is entered in the Costume Contest. Re-read that category's judging text on the rules page, and show the haunting interface early in the video.
- [ ] Optional bonus posts: check the current Devpost rules page for the exact wording and hashtag before posting.

Re-read the live Devpost rules page and report any requirement that is not in this list.
