# Requirements: Interfaces

Ids: `IFACE-R<n>`, criteria `IFACE-R<n>.<m>`. Source: `docs/interfaces.md` (the human-readable index and the single place the exact shapes live), `docs/ui/screens.md`, the other eight specs, `docs/build-plan.md`, `contract/stage-contract.json`, `mocks/theater/`, `scripts/*.mjs`, `.kiro/hooks/`, `spikes/spitch/`. Written because the owner said interfaces must be mapped and not skipped.

## Introduction

The other specs say what Tatsuniya does. This spec fixes what crosses each boundary and keeps the description honest: the tale JSON and the catalogue, the stage contract, the reader's API and events, hotspot geometry, routes and server functions, the service worker and pack format, the local stores, the speech adapter and audio names, the narration handoff, the script command lines and exit codes, hook inputs and outputs, MCP, the deploy target and the screens. `docs/interfaces.md` holds the shapes in fenced blocks tagged `<!-- iface:<name> -->`; `scripts/verify-interfaces.mjs` parses them and pin tests compare them with the code and data, so a change to one without the other fails the gate.

## Glossary

- **Interface**: anything another component, a tool, an AI, a host or a person touches: a JSON shape, a DOM id, a function, an event, a route, a store, a file name, a command line, a hook payload or a screen.
- **Pinned**: compared with the code or data by a named test that fails when they differ, in both directions.
- **Block**: a fenced code block directly after an `<!-- iface:<name> -->` comment in `docs/interfaces.md`.
- **Status**: `exists`, `mock` or `new`, as written beside each interface.

## Requirements

### IFACE-R1: One document, machine-checked

_User story: As a maintainer, I want a single place that lists every boundary and fails the build when it drifts, so that nothing is promised twice differently._

1. THE SYSTEM SHALL provide `scripts/verify-interfaces.mjs`, which parses every `<!-- iface:<name> -->` block of `docs/interfaces.md`, fails if a named block is missing or duplicated and exits 1 with the block name.
2. THE SYSTEM SHALL list in `docs/interfaces.md` every block name that a pin task of this spec cites, and SHALL fail if a pin task cites a block that does not exist.
3. THE SYSTEM SHALL give every interface an owner spec, a status and the task that builds or pins it.
4. THE SYSTEM SHALL keep secrets out of the document: only environment variable names appear.
5. THE SYSTEM SHALL write a shape marked Assumption only where the owner has not decided, and list each in `docs/spec-issues.md`.

### IFACE-R2: Tale data

_User story: As a pipeline and app developer, I want the tale and the catalogue pinned to the real file, so that the compiler, the verifier and the reader cannot disagree._

1. THE SYSTEM SHALL keep the `iface:tale-v2` block equal to the schema validator: every key and enum of the block is accepted by the validator and every key the validator accepts is in the block, and `mocks/theater/data/tales/86-auta-da-dodo.json` validates.
2. THE SYSTEM SHALL keep the `iface:tale-index` and `iface:candidates` blocks equal to the catalogue builder's output keys and to the keys of `corpus/candidates.json` it reads.
3. THE SYSTEM SHALL keep the `iface:clean-transcript` block equal to the transcript validator.
4. IF a tale or the catalogue differs from its block THEN THE SYSTEM SHALL fail with the first differing key.

### IFACE-R3: Stage contract and DOM

_User story: As a maintainer, I want the locked ids, tokens and amendments readable in one place and checked against the contract file, so that a restyle cannot remove one._

1. THE SYSTEM SHALL keep the `iface:stage-contract` block equal to `contract/stage-contract.json` for tokens, id count, amendment ids, restored ids and kept ids.
2. THE SYSTEM SHALL check that every id written in `docs/ui/screens.md` exists in the contract or is marked `new` there, and that every `new` id is listed in the block's additions.
3. THE SYSTEM SHALL fail if the block lists `chk-ajami` or `sub-ajami-wrap` as allowed.

### IFACE-R4: Engine API and hotspots

_User story: As a React developer, I want the seam to the engine written down exactly, so that route code never reaches into the stage._

1. THE SYSTEM SHALL keep the `iface:mount-stage` and `iface:events` blocks equal to the exported function signature, the `Settings` type, the thrown error names and the event union of `src/stage/mount.js`.
2. THE SYSTEM SHALL keep the `iface:hotspot-position` block equal to the formulas in `src/stage/stage.js`, checked by the clamp property test.

### IFACE-R5: Routes and server functions

_User story: As a deployer, I want the route table and the two POST contracts pinned, so that every host serves the same app._

1. THE SYSTEM SHALL keep the `iface:routes` block equal to the generated route tree, including the render mode of each route.
2. THE SYSTEM SHALL keep the `iface:server-functions` block equal to the two handlers' Zod schemas, status codes and bodies, checked by sending a body for each status.

### IFACE-R6: Offline and local storage

_User story: As a reader's phone, I want the worker, the packs and the stores to follow one description, so that an update never strands saved data._

1. THE SYSTEM SHALL keep the `iface:service-worker` block equal to the worker's cache names, precache list, fetch rules and fallback.
2. THE SYSTEM SHALL keep the `iface:pack` and `iface:scans` blocks equal to `public/data/packs.json` and the files on disk, and the limits equal to `scripts/bundle-budget.mjs`.
3. THE SYSTEM SHALL keep the `iface:stores` block equal to the storage module's store names and record schemas.

### IFACE-R7: Audio and narration

_User story: As the narration owner, I want the adapter, the file names and the handoff written down, so that audio from any source lands in the same place._

1. THE SYSTEM SHALL keep the `iface:speech-adapter` and `iface:audio-names` blocks equal to the adapter's exported methods and to the audio asset check's name pattern and limits.
2. THE SYSTEM SHALL keep the `iface:narration` block equal to the narration rights check's required fields.

### IFACE-R8: Hooks, scripts and tools

_User story: As an agent and as the owner, I want the hook payloads, the script exit codes and the MCP rules written down and tested, so that automation behaves the same every time._

1. THE SYSTEM SHALL keep the `iface:hooks` block equal to the hook JSON files: the trigger names, the matchers, the command form, the rule list and the fixtures present for each rule.
2. THE SYSTEM SHALL keep the `iface:cli` block equal to each script's real usage and exit codes, checked by running each script with `--help` or a bad argument.
3. THE SYSTEM SHALL keep the `iface:mcp` block equal to `.kiro/settings/mcp.json`: server names, exact pinned versions, an empty `autoApprove` and no literal secret.

### IFACE-R9: Deploy target, environment and errors

_User story: As the owner choosing a host, I want the host interface and the error list stable, so that changing host changes one file._

1. THE SYSTEM SHALL keep the `iface:deploy-target` block equal to the `DeployTarget` type and its implementations' exported names.
2. THE SYSTEM SHALL keep the `iface:env` block equal to the environment variables the code and scripts read, and the `iface:errors` block equal to the exported error names and codes.

### IFACE-R10: Screens

_User story: As a designer and tester, I want every screen written down with its data, states and behaviour at 360x800 and with reduced motion, so that the build and the tests share one description._

1. THE SYSTEM SHALL list in `docs/ui/screens.md` every screen of the mocks and the specs with its id, route or trigger, data source, states, reduced-motion behaviour and 360x800 behaviour.
2. THE SYSTEM SHALL check that each screen id of `docs/ui/screens.md` appears exactly once and that each dialog and popover of `mocks/theater/index.html` has a screen entry.
3. THE SYSTEM SHALL check that every DOM id written in `docs/ui/screens.md` is a contract id or marked `new`.

### IFACE-R11: Change discipline

_User story: As the owner, I want an interface change to be a visible decision, so that no boundary moves by accident._

1. THE SYSTEM SHALL fail the gate when `docs/interfaces.md` changes and a pin test did not run, by running `scripts/verify-interfaces.mjs` in `scripts/gate.mjs`.
2. THE SYSTEM SHALL record each change to a shape as a dated line in `docs/spec-issues.md` or a contract amendment.
3. THE SYSTEM SHALL keep the document free of facts it has not checked: anything unverified is marked `(verify with Context7)` or `Assumption`.

### IFACE-R12: Owner decisions D3 to D11 in the shapes

_User story: As a maintainer, I want the new configuration files, animation assets, dread events and reading-density settings pinned like every other boundary, so that the decisions of 17 Nov 2026 cannot drift from the code._

1. THE SYSTEM SHALL keep the `iface:config` block (`config/pack.json`, `config/fright.json`, `config/voices.json`) equal to the loaders' keys, defaults and refusal rules, and SHALL fail if a limit named in the block appears as a literal in the compiler, the verifier or the budget script.
2. THE SYSTEM SHALL keep the `iface:tale-v2` block equal to the validator for the keys added by decisions D3 to D11 (`reason`, `brief`, `aiAssisted`, `layers`, `atlas`, `effects`, `clips`, `speaker`, `fright.events`, `fright.budget`, `interactiveSkipLabel`) and for the removal of `fright.shock`, with the mock instance accepted only in `--mock` mode.
3. THE SYSTEM SHALL keep the `iface:events` and `iface:mount-stage` blocks equal to the exported event union and `Settings` type for the events `dread`, `dread-dropped`, `lamp`, `haptic`, `density`, `show-text`, `level` and `clip` and the settings `density`, `intensityCap`, `vibration` and `firstRunDone`, and SHALL fail if an event named `shock` is still exported.
4. THE SYSTEM SHALL keep the `iface:pack` block equal to `public/data/packs.json` for the file kinds `layer`, `sprite`, `shader`, `clip` and `poster` and the `lazy` flag.
5. THE SYSTEM SHALL keep the `iface:cli` block equal to `scripts/check-tale-done.mjs` and to the config-driven limits of `scripts/bundle-budget.mjs`.
