# gizo-greedy-birds: plate fixes for visual review r1 pass 3 (staged for `art/briefs/gizo-greedy-birds.md`)

Staged here because `art/**` is not the engineer's path (lesson SP-4); the plate-brief-writer lane should carry this into the brief's render log. Date from `date -u`: Wed Nov 25 2026, files written about 08:44 UTC (09:44 local file times). Tool: ImageMagick `magick` only; no image tool was called and nothing was re-rendered (PL-4). Answers F4, F5, F6 and F8 of `docs/evidence/visual/ui-gizo-greedy-birds-r1-verdict.md` (pass 3). Agent-checked by eye, not reviewed; the Hausa reader's review of every plate is still owed (PL-7, D11, D29). Commercial-use terms NOT confirmed (PL-10). The files before this round are kept as `build/art-scratch/gizo-greedy-birds/pass3/*-before.{webp,avif}`.

## What changed

- s2, s3, s4 cutouts (F5, F6): the figure's alpha was levelled (0 to 45 percent mapped to 0 to 100, so the body is opaque, not see-through), the body painted soot black `#0b0806`, and a thin ember rim `#c9812f` (1.5 px dilate, 0.6 px blur) added under it, the same soot-and-lamp treatment the s5 Spider had in retry 2. Green fringe (alpha > 0.02, G more than 0.16 above R and B): 0 px in all three.
- s3 cutout (F6): scaled to 60 percent about its centre (688, 322). Figure box 252x163+562+241 (x 0.41-0.59), was 420x272+478+186.
- s4 cutout (F5): scaled to 80 percent and moved off the dark leaves onto the crown's right edge against the amber sky. Figure box 144x104+1100+310 (x 0.80-0.90, y 0.40-0.54), was 180x130+667+227.
- s2 cutout: same place, 150x93+420+338 (inside the doorway).
- s5 plate (F8): the twig and rings at about (0.51, 0.77) were covered with a soft-edged patch of the same water row (taken at x 880); a dark twig line and three faint pale rings were drawn with `magick -draw` at (0.50, 0.58), just below the far shore, so they sit above the caption shading at 1440. The drowning is still not drawn; no figure. Changed region 232x188+579+429 plus the patch at +550+545.
- Tale JSON camera (`public/data/tales/gizo-greedy-birds.json`, no text touched): beat 3 `artFocus` [0.36, 0.5] (was [0.46, 0.5]); beat 4 [0.36, 0.5] (was [0.42, 0.5]); beat 6 [0.95, 0.45] zoom 1.1 (was [0.55, 0.38] 1.3); beat 7 [0.98, 0.45] 1.1 (was [0.7, 0.45] 1.15); beat 8 [0.5, 0.5] 1.1 (was [0.35, 0.3] 1.2); beat 9 [0.5, 0.55] 1.1 (was [0.5, 0.58] 1.4); beat 10 [0.5, 0.55] 1.05 (was [0.5, 0.6] 1.25). The brief's camera lines for beats 3, 4, 6 and 7 are superseded by these.

## Shipped files (`shasum -a 256`, `ls -la`)

| File | Bytes | sha256 |
|---|---|---|
| s2-creature.webp | 11042 | c6d869cf061a690e4f8a763c4c9b99bf47ece559eaf93765da845dd6ec18727e |
| s2-creature.avif | 4740 | 7b7263cde4246999d63458d55d9f3b67dc6816b55033c1593e01a875ac63045d |
| s3-creature.webp | 15478 | 8749960e1706869406962b1cf1cc906758cff5a120ad0e88f82287fe3272013e |
| s3-creature.avif | 7321 | d901e687ef17580c81a8ffef3156f66185059c9102a178b4cff1506bdc816bb1 |
| s4-creature.webp | 9646 | 3e73b34dab531de4527d9090782ded03ff6c8d91995e29cc22797377e439011f |
| s4-creature.avif | 4254 | f18cd2dcde59ea0e3446781984b1cddb701d45a4d8701a7a497fadde40639496 |
| s5.webp | 54674 | 937e0a1f49047edf416ef8e1cc6da36838821b27c5006853a0d2b5aa0d59bd94 |
| s5.avif | 46794 | d923f9554c7c079604a5ed99b09a7dbf8140904a25df86fce8e6c8a868eaa804 |

All under `plateTargetBytes` 250000.

## Checks

- `tests/unit/ReaderReviewGizoR1Pass3Test.ts` puts each measured box through the engine's `coverCrop` and `plateLift` at 360x800, 390x844 and 1440x900, at the beat's zoom and at zoom 1 (reduced motion), and pins each box to its file's sha256.
- Smoke shots (scratch, `build/art-scratch/gizo-greedy-birds/pass3/shots/`, from `vite preview` of the fresh build): beats 3, 4, 6 and 7 at 360 show the whole Spider; beat 6 at 1440 shows the Spider at the crown's right edge against amber; beat 8 at 1440 shows the twig and rings just above the meta line (tight: the meta row's left box ends near the twig). Unconfirmed by the second reviewer (UI-2).
