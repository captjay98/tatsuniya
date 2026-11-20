# Design: Interfaces

Implements `requirements.md` (IFACE-R1 to IFACE-R11). Cites TATSU-R3, CORP-R3, READ-R1, READ-R8, LIB-R4, DEPLOY-R5, `docs/spec-issues.md` TATSU-SI-4, SI-19, SI-32.

## Overview

One file is the source of truth for every boundary, `docs/interfaces.md`, written for humans and structured for machines: each interface family has a fenced block tagged `<!-- iface:<name> -->` (`tale-v2`, `tale-index`, `candidates`, `launch-config`, `clean-transcript`, `stage-contract`, `mount-stage`, `events`, `hotspot-position`, `routes`, `server-functions`, `judge-facts`, `service-worker`, `pack`, `scans`, `stores`, `speech-adapter`, `audio-names`, `hooks`, `cli`, `narration`, `deploy-target`, `mcp`, `env`, `errors`). A parser reads the blocks into data; pin tests compare that data with the code, the JSON and the hook files, in both directions.

This spec also owns the pieces no other spec owns: the parser, the screens pin and the check that the document names every block a pin task cites.

## Architecture

```mermaid
flowchart TD
  DOC[docs/interfaces.md + docs/ui/screens.md] --> PARSE[scripts/lib/interfaces-doc.mjs parser]
  PARSE --> T1[tale-v2 / tale-index / candidates pins]
  PARSE --> T2[stage-contract + screens ids pins]
  PARSE --> T3[mount-stage / events / hotspot pins]
  PARSE --> T4[routes / server-functions pins]
  PARSE --> T5[service-worker / pack / stores pins]
  PARSE --> T6[speech / audio / narration pins]
  PARSE --> T7[hooks / cli / mcp pins]
  PARSE --> T8[deploy-target / env / errors pins]
  T1 & T2 & T3 & T4 & T5 & T6 & T7 & T8 --> CODE[(code, data, hook files, scripts)]
  VI[scripts/verify-interfaces.mjs] --> PARSE
  GATE[scripts/gate.mjs] --> VI
```

## Components

- **`scripts/lib/interfaces-doc.mjs`**: `parse(markdown) -> { blocks: Map<string, string>, headings }`; fails on a duplicate or missing named block.
- **`scripts/verify-interfaces.mjs`**: runs the parser, checks the set of block names against the spec tasks' cited names, then runs each pin check that needs no app build (contract, CLI help, MCP, hooks, candidates); exits 1 on the first named drift and prints all of them.
- **Pin tests**: `tests/unit/*Pin*.test.ts` and `scripts/tests/*pin*.test.mjs`, one per block family.
- **Screens check**: reads `docs/ui/screens.md` ids and compares with the contract and the mocks' dialogs.

## Data models

The blocks are free-form typed pseudo-code, not JSON Schema. Each pin test converts the block's key and enum lists into sets (a tiny parser per block family, tested on its own) and compares with the set from the code or data. A block is therefore regular enough to be parsed but readable by a person.

## Correctness properties

- **P1: Blocks parse and are unique.** For any generated document, the parser returns each named block once; a duplicate or an unclosed block makes `verify-interfaces` exit 1 naming it; the real document has every block name the tasks cite. Validates: IFACE-R1.1, IFACE-R1.2.
- **P2: Every interface has owner and status.** Each section of the real document has an `Owner:` and a `Status:` line (or a table column), and each block's section names a task id that exists in `docs/traceability.md`. Validates: IFACE-R1.3, IFACE-R11.3.
- **P3: No secret appears.** For every line of the document, no string matches the secret patterns of the `guard-secrets` hook. Validates: IFACE-R1.4.
- **P4: Assumptions are listed.** Every block or line marked Assumption has a matching entry in `docs/spec-issues.md`. Validates: IFACE-R1.5.
- **P5: The tale block equals the validator.** For the set of keys and enums of the block and of the Zod schema, the symmetric difference is empty; the mock tale validates; a tale with one key removed or added is rejected. Validates: IFACE-R2.1, IFACE-R2.4.
- **P6: Catalogue and candidates agree.** The `tale-index` block's keys equal the catalogue builder's output keys, and the `candidates` block's used keys all exist in `corpus/candidates.json`. Validates: IFACE-R2.2, IFACE-R2.3.
- **P7: The contract block is the contract.** The block's token list, id count, amendment ids and id lists equal `contract/stage-contract.json`; the document never allows the Option B ids. Validates: IFACE-R3.1, IFACE-R3.3.
- **P8: Screen ids resolve.** Every DOM id in `docs/ui/screens.md` is in the contract or tagged `new`, every `new` id is in the block's additions, each screen id is unique and every dialog and popover of the mock has an entry. Validates: IFACE-R3.2, IFACE-R10.1, IFACE-R10.2, IFACE-R10.3.
- **P9: The engine seam is as written.** The exported signature, `Settings` keys, error names and event types of `mount.js` equal the blocks; the clamp formulas equal the block's constants. Validates: IFACE-R4.1, IFACE-R4.2.
- **P10: Routes and handlers are as written.** The generated route tree equals the route table with render modes; each documented status of each handler is produced by a matching body. Validates: IFACE-R5.1, IFACE-R5.2.
- **P11: Offline description equals the files.** The worker's cache names, precache list and fetch rules, the `packs.json` shape and sizes, the limits in `bundle-budget` and the store names and schemas equal their blocks. Validates: IFACE-R6.1, IFACE-R6.2, IFACE-R6.3.
- **P12: Audio description equals the checks.** The adapter's exported methods, the audio name pattern and size limits and the narration required fields equal their blocks. Validates: IFACE-R7.1, IFACE-R7.2.
- **P13: Automation description equals the files.** The hook JSON files (triggers, matchers, commands, rule list, fixtures) equal `iface:hooks`; every script's help and exit codes equal `iface:cli`; `mcp.json` equals `iface:mcp` with exact versions and no literal secret. Validates: IFACE-R8.1, IFACE-R8.2, IFACE-R8.3.
- **P14: Deploy description equals the types.** The `DeployTarget` type, its implementations, the environment variables the code reads and the exported errors equal their blocks. Validates: IFACE-R9.1, IFACE-R9.2.
- **P15: Drift fails the gate.** In a fixture tree where one block or one code constant is changed, `scripts/gate.mjs` exits 1 and names the block. Validates: IFACE-R11.1, IFACE-R11.2.
- **P16: The decisions D3 to D11 are in the pinned shapes.** The `iface:config`, `iface:tale-v2`, `iface:events`, `iface:mount-stage`, `iface:pack` and `iface:cli` blocks equal the loaders, the validator, the exported event union and settings type, `packs.json` and the scripts; a limit literal in a script, a surviving `shock` event or `fright.shock` key, or an undocumented animation key fails and names the block. Validates: IFACE-R12.1, IFACE-R12.2, IFACE-R12.3, IFACE-R12.4, IFACE-R12.5.

## Error handling

- The parser never throws on a bad document; it returns a list of problems and `verify-interfaces` prints them all before exiting 1.
- A pin whose target does not exist yet (application code not built) is reported `SKIP (not built)` and counted; the gate treats a skipped pin as a failure once the task that builds it is ticked.

## Testing strategy

The parser and each block-family comparer are tested on small fixture documents in `scripts/tests/fixtures/interfaces/`. The real document is tested against the real files in every run. A mutation test copies the repository files to a temp tree, changes one constant and expects exit 1 (P15).
