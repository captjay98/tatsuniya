# A lamp, a page scan and a draft: building Tatsuniya with Kiro

Draft, updated 4 Dec 2026. Links to fill: [repo URL], [video URL]. Live: https://tatsuniya.jamalibrahim.dev. Numbers were re-read on 2 Dec (`docs/kiro-writeup.md`).

I wrote this post as part of the Kiroween 2026 hackathon, where Tatsuniya is my Costume Contest entry.

In 1913 R. S. Rattray published Hausa tales told by Malam Shaihu, with the Hausa text and an English translation. In 1913 and 1914 A. J. N. Tremearne published more, collected in the field. All of it is in the public domain on the Internet Archive.

Tatsuniya is a reader for seven of those tales, with more to come. The idea is small. Show the Hausa in a spelling a reader today can follow. Keep the printed page within one tap. Tell the tale in the dark, with a lamp you move by hand and a sound bed that stays off until you tap.

## What is on the screen

Each tale is cut into beats of one to three sentences, 166 beats across seven tales. A beat carries the modern-Boko Hausa, the Hausa as printed, the printed English, word notes and the page it came from. The Source sheet puts the scan beside the text.

The modern Hausa is a draft. It re-spells the print and changes no word. A native Hausa reader has to check it, and none has: every tale file says `needsNativeReview: true`, and the app says "Modern Boko draft". We prepared review packs for all seven tales (`docs/review-packs/`); they are agent-prepared and unsigned.

The narration is a synthetic voice (AI), one clip per beat. It is not a person and not a reviewed reading. When we tied words to the audio we only had each clip's length, so the highlight is an estimate spread across the clip. It is not word-by-word alignment, and we say so.

The plates are painted with AI tools and disclosed as "AI-assisted art" in the footer, `/how-its-made` and `/sources`. We did not write or improve any tale text with a model.

## Fear without gore

Four levels (Gentle, Night, Full Dark, Nightmare) change how far the dark closes in. Each tale has a dread budget: how many peaks, how much total fright, a quiet start and a quiet close, and silence after a peak. In *The Baby Who Outwitted the Witch and Built the First Walled Town* the violence is told by darkness and sound and is never drawn. Reduced Motion forces Gentle.

## How Kiro shaped the build

Specs came first: 10 of them, with 237 of 281 tasks ticked. A builder never ticks its own task; a separate audit lane does, and a hook refuses a tick that has not passed the gate. Hooks are written to guard secrets, provenance rules and the 44 px touch targets; the log shows blocks for the secret hooks (`no-secret-read` 7, `guard-secrets` 1) and `a11y-min-target` (4), and none for `provenance-lock`. The hook log has 162 refused actions; 142 were shell commands, 135 of them `protect-kiro`. The shell guard can be bypassed, so a hash manifest makes an edit visible after the fact. The gate (`npm run verify`) ended at 20 steps passed, 0 failed, 0 skipped on 2 Dec.

What went wrong is in the devlog. Two lane reports claimed files that did not exist until we checked the disk (`docs/lessons.md` PR-4, PR-10). Two lanes building at once broke each other's reviews. Narration ran into a quota error and then a credit error before the last tale finished.

## What is not done

- No native Hausa review of any tale.
- No human narration.
- The visual reviews are not approved. The reader's failed two rounds, and its reading screen was redesigned on 1 Dec and not reviewed since. The marketing pages' latest round found 2 blockers, the wording they quoted is gone from the source, but no reviewer has looked again. All are agent-checked.
- All seven tales passed a `tale-auditor` agent check; one needed a second round after the auditor caught a changed word, which we restored. That is an agent check, not a human review, and every tale stays a "Modern Boko draft" until Jamal Ibrahim Umar signs it.
- Live at https://tatsuniya.jamalibrahim.dev on Cloudflare Workers + D1 (owner-run deploy, reported by the owner, 4 Dec 2026). There is no live checkout, only a pricing page and a waitlist.

Repository: [repo URL]. Try it: https://tatsuniya.jamalibrahim.dev. Video: [video URL].
