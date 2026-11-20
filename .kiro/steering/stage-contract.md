---
inclusion: fileMatch
fileMatchPattern: ["mocks/theater/**", "src/reader/**", "src/routes/**"]
---
# Stage contract (locked)

The reader stage (its DOM ids, CSS tokens, layers, bottom bar and dialogs) is the UI baseline. `contract/stage-contract.json` lists the ids and tokens that exist at lock time.

- Never remove or rename a listed id or token. Adding new ids is allowed.
- The six tokens `--soot`, `--lamp`, `--lx`, `--ly`, `--creep` and `--dawn` are each declared exactly once, in `:root`.
- In the TanStack Start app the reader is a client-only island that mounts once. React never renders, diffs or re-renders the stage markup, and the engine initialises exactly once per page. Shell pages may be React; the stage is not.
- Font sizes, spacing and colours are not part of the contract. They may change when a rule in `tech-and-budgets` requires it.
- Changing the contract needs Jamal's approval. Regenerate it with `node scripts/make-contract.mjs`, record the approval in the contract's `amendments`, and say so in `docs/devlog.md` (section Kiro usage log).

## Amendments (recorded in `contract/stage-contract.json` under `amendments`)
- **Amendment 1** (Jamal, 2026-11-15, stated in chat): one Hausa transcript, so six dual-text ids were retired. It is superseded.
- **Amendment 2** (Jamal, 2026-11-15, 20:00, stated in chat): two Hausa texts again (modern Boko `beat.ha` first, the proofread print `beat.colonial1913` beside it). These ids are required: `sub-boko`, `sub-boko-wrap`, `src-colonial-line`, `src-modern-line`, `src-corpus-note`, `note-pop-diff`. This is the current state.
- `src-ajami-box` and `src-ajami-img` were never retired: the Ajami scan image is proof of origin in the Source dialog.
- `#player-bar` and `#threshold-gate` are named in `docs/build-plan.md` but are not in the mock or the contract. They are added ids and need the owner's recorded approval when added (TATSU-SI-4).

Current contract: #[[file:contract/stage-contract.json]]
