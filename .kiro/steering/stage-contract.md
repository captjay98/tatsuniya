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
- Changing the contract needs Jamal's approval. Regenerate it with `node scripts/make-contract.mjs`, record the approval in the contract's `amendments`, and say so in `docs/kiro-usage-log.md`.

## Amendment 1 (approved by Jamal, 2026-11-15)
The one-transcript decision retires the two-text view. These ids may be removed or renamed: `sub-boko`, `sub-boko-wrap`, `src-colonial-line`, `src-modern-line`, `src-corpus-note`, `note-pop-diff`. They are recorded under `amendments` in the contract and stay listed there as retired.
`src-ajami-box` and `src-ajami-img` are NOT retired: the Ajami scan image stays in the Source dialog as proof of origin, so both ids stay locked.

Current contract: #[[file:contract/stage-contract.json]]
