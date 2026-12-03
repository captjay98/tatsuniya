# Stale audio after the owner-ruled Hausa edits (3 Dec 2026)

Status: **STAGED, not applied.** `corpus/clean/**` is write-denied to the engineer lane, so the change list edits are in `docs/drafts/owner-ruled-3dec/boko-owner-ruled.patch` (checked with `git apply --check`: applies clean). Owner-ruled edits applied by agent in a scratch compile, not signed. No review field was touched; every tale stays Modern Boko draft, `needsNativeReview` true.

Method (no live call): `node scripts/narrate.mjs --tale <slug> --dry-run --include-unreviewed --tale-file <scratch compiled tale>` prints the cache key per beat (SHA-256 of provider, model, text, voice, style, speed, format). Compared with `key` in `public/audio/<slug>/manifest.json`. Audio exists as `<nn>.synthetic.opus` for every beat of every affected tale.

| Tale | Beats whose `ha` changed by this ruling | Audio file exists for them | Beats stale against the manifest after the edit (includes beats already stale before it) |
|---|---|---|---|
| auta-dodo | 3, 4, 6, 7, 8, 9, 10, 13, 16 | yes, all | 2, 3, 4, 6, 7, 8, 9, 10, 13, 15, 16 (2 and 15 were already stale before this ruling) |
| baby-witch-town | 1, 2, 3, 4, 6, 13, 24, 25, 32 | yes, all | 1-8, 10-18, 21-27, 30-45 (40 beats; all 40 were already stale before this ruling and are still the same 40 after the second ruling of 3 Dec: re-checked by dry-run keys against the manifest, no new stale beat; the third ruling, beat 6 `gidan buduri -> gidan budurwa`, changes only beat 6, which was already in the changed and stale lists, so no new stale beat; not re-run by dry-run) |
| dodo-magic-door | 7 | yes | 6, 7, 12 (6 and 12 were already stale before this ruling) |
| gizo-greedy-birds, lion-leopard, cheated-death, water-of-ladi | none | yes | not changed by this ruling; dry-run against the current manifest already differs for 2, 10, 23 and 16 beats respectively (earlier edits, not part of this task) |

Beat 15 of auta-dodo keeps `wuciyar Dodo` (source-fidelity ruling); its audio is stale only from the earlier `wuchiar -> wuciyar` edit.

## Owner commands (agents make no live call)

Apply the staged edits first, then recompile and regenerate:

```
git apply docs/drafts/owner-ruled-3dec/boko-owner-ruled.patch
node scripts/compile-tales.mjs --tale auta-dodo
node scripts/compile-tales.mjs --tale baby-witch-town
node scripts/compile-tales.mjs --tale dodo-magic-door
node scripts/make-tale-previews.mjs && node scripts/make-packs.mjs && node scripts/sources-facts.mjs
```

Review sign-off is the owner's only: `REVIEW_AS_OWNER=1 node scripts/apply-review.mjs`

Narration, per tale (key in the environment; the cache re-speaks only beats whose key changed):

```
node scripts/narrate.mjs --tale auta-dodo --include-unreviewed --max-usd 1
node scripts/wire-audio.mjs auta-dodo
node scripts/narrate.mjs --tale baby-witch-town --include-unreviewed --max-usd 1
node scripts/wire-audio.mjs baby-witch-town
node scripts/narrate.mjs --tale dodo-magic-door --include-unreviewed --max-usd 1
node scripts/wire-audio.mjs dodo-magic-door
```

Compile also recomputes `review.haSha256` and the per-word timing estimates; that is a derived hash of the draft, not a sign-off (`review.by` and `review.date` stay null).
