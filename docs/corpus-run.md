# Corpus run (CORP 3.4)

Run on Thu 26 Nov 2026 03:1x WAT (from `date`), branch `autopilot/run-1`, by `tatsuniya-engineer` (agent-checked, not a review).

## What ran

1. `node scripts/compile-tales.mjs --index --check` first reported `public/data/tales/index.json differs from a fresh build` (exit 1). Cause: stale derived `packBytes` for three tales (water-of-ladi 485175 -> 485691, lion-leopard 507901 -> 507903, baby-witch-town 765778 -> 747962). Nothing else changed.
2. `node scripts/compile-tales.mjs --index` rebuilt it: `compile-tales: 10 entries -> public/data/tales/index.json` (exit 0).
3. Re-run:

```
$ node scripts/compile-tales.mjs --index --check
compile-tales: public/data/tales/index.json matches a fresh build        (exit 0)
$ node scripts/compile-tales.mjs --index --release --check
compile-tales: public/data/tales/index.json matches a fresh build        (exit 0)
$ node scripts/verify-tales.mjs
public/data/tales/dodo-magic-door.json: warning scenes: 1 scenes is outside the guideline of 5 to 9 (a monster tale may have more); a warning, not a fault
viewport: skipped (pass --viewport to run the hotspot bounds check; CORP 2.2)
verify-tales: 8 tale file(s) checked, 0 fault(s), 1 warning(s)           (exit 0)
```

## Coverage

The index lists the seven launch tales (`launch: "locked"`): auta-dodo, gizo-greedy-birds, lion-leopard, dodo-magic-door, water-of-ladi, cheated-death, baby-witch-town; and three stretch entries (goat-hyena, gizo-hyena-cubs, gizo-lion). The 8 files verified are the 7 launch tales plus the mock tale under `mocks/theater`.

## Not claimed

- `--release` passing the index check is the index only; it does not mean any tale is complete. Every tale is still "Modern Boko draft" until a named Hausa reader signs it.
- One warning stands: `dodo-magic-door` has 1 scene against a guideline of 5 to 9 (a warning, never a fault). It is a plate-count item for the plate lane, not fixed here.
- `--viewport` (hotspot bounds) was not run here.
