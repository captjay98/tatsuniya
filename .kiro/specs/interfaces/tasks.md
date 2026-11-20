# Implementation Plan: Interfaces

Implements `requirements.md` (IFACE-R1 to IFACE-R12) per `design.md` (properties IFACE-P1 to IFACE-P16). Conventions: red first (the named test is written and seen failing before the code); a task is ticked only after its test is green and the gate passes. Pin tasks add the test that compares a block of `docs/interfaces.md` with the code or data; build tasks create the parser. Section numbers match `docs/interfaces.md` references (for example `IFACE 6.2` is the pack pin).

**Order.** Section 1 runs first, right after `TATSU 1.1`. Sections 3, 8.1 to 8.3 and 10 can be pinned today (the contract, hooks, scripts, MCP file and mocks exist). Sections 2, 4 to 7 and 9 are pinned as the tasks that build the code land; until then each prints `SKIP (not built)`.

## 1. The parser and the gate

- [ ] 1.1 Test then implement `scripts/lib/interfaces-doc.mjs` and `scripts/verify-interfaces.mjs`: parse blocks, fail on a duplicate or missing block or a block cited by a task but absent, exit 1 listing every problem.
  - _Requirements: IFACE-R1.1, IFACE-R1.2_
  - _Properties: IFACE-P1_
  - _Test: `scripts/tests/interfaces-doc.test.mjs`_
- [ ] 1.2 Test that every section has an owner and a status, names an existing task, carries no secret-like string and that every Assumption has a spec-issues entry.
  - _Requirements: IFACE-R1.3, IFACE-R1.4, IFACE-R1.5, IFACE-R11.3_
  - _Properties: IFACE-P2, IFACE-P3, IFACE-P4_
  - _Test: `scripts/tests/interfaces-hygiene.test.mjs`_

## 2. Tale data pins

- [ ] 2.1 Add the pin for `iface:tale-v2`: block key and enum sets equal the schema validator; the mock tale validates; one-key mutations are rejected.
  - _Requirements: IFACE-R2.1, IFACE-R2.4_
  - _Properties: IFACE-P5_
  - _Depends: CORP 1.2_
  - _Test: `tests/unit/TaleBlockPinTest.ts`_
- [ ] 2.2 Add the pins for `iface:tale-index`, `iface:candidates` and `iface:clean-transcript`.
  - _Requirements: IFACE-R2.2, IFACE-R2.3_
  - _Properties: IFACE-P6_
  - _Depends: CORP 3.3_
  - _Test: `tests/unit/CatalogueBlockPinTest.ts`_

## 3. Contract pins

- [ ] 3.1 Add the pin for `iface:stage-contract` against `contract/stage-contract.json`, including the Option B prohibition.
  - _Requirements: IFACE-R3.1, IFACE-R3.3_
  - _Properties: IFACE-P7_
  - _Test: `scripts/tests/contract-block-pin.test.mjs`_
- [ ] 3.2 Add the check that every DOM id in `docs/ui/screens.md` is a contract id or marked `new`, and that `new` ids are listed as additions.
  - _Requirements: IFACE-R3.2, IFACE-R10.3_
  - _Properties: IFACE-P8_
  - _Test: `scripts/tests/screens-ids.test.mjs`_

## 4. Engine pins

- [ ] 4.1 Add the pins for `iface:mount-stage` and `iface:events` against the exports of `src/stage/mount.js`.
  - _Requirements: IFACE-R4.1_
  - _Properties: IFACE-P9_
  - _Depends: READ 4.1_
  - _Test: `tests/unit/MountStageBlockPinTest.ts`_
- [ ] 4.2 Add the pin for `iface:hotspot-position` against `clampPin` constants and formulas.
  - _Requirements: IFACE-R4.2_
  - _Properties: IFACE-P9_
  - _Depends: READ 1.1_
  - _Test: `tests/unit/HotspotBlockPinTest.ts`_

## 5. Routes and server pins

- [ ] 5.1 Add the pin for `iface:routes` against the generated route tree and render modes.
  - _Requirements: IFACE-R5.1_
  - _Properties: IFACE-P10_
  - _Depends: DEPLOY 2.1_
  - _Test: `scripts/tests/routes-block-pin.test.mjs`_
- [ ] 5.2 Add the pin for `iface:server-functions`: send one body per documented status and compare.
  - _Requirements: IFACE-R5.2_
  - _Properties: IFACE-P10_
  - _Depends: DEPLOY 3.2_
  - _Test: `tests/unit/ServerFunctionsBlockPinTest.ts`_

## 6. Offline pins

- [ ] 6.1 Add the pin for `iface:service-worker` against `public/sw.js`.
  - _Requirements: IFACE-R6.1_
  - _Properties: IFACE-P11_
  - _Depends: LIB 3.2_
  - _Test: `tests/unit/ServiceWorkerBlockPinTest.ts`_
- [ ] 6.2 Add the pins for `iface:pack` and `iface:scans` against `public/data/packs.json`, the files and `bundle-budget`.
  - _Requirements: IFACE-R6.2_
  - _Properties: IFACE-P11_
  - _Depends: LIB 4.1_
  - _Test: `scripts/tests/pack-block-pin.test.mjs`_
- [ ] 6.3 Add the pin for `iface:stores` against the storage module's names and schemas.
  - _Requirements: IFACE-R6.3_
  - _Properties: IFACE-P11_
  - _Depends: LIB 1.1_
  - _Test: `tests/unit/StoresBlockPinTest.ts`_

## 7. Audio pins

- [ ] 7.1 Add the pins for `iface:speech-adapter` and `iface:audio-names`.
  - _Requirements: IFACE-R7.1_
  - _Properties: IFACE-P12_
  - _Depends: CORP 4.3, CORP 4.4_
  - _Test: `tests/unit/AudioBlockPinTest.ts`_
- [ ] 7.2 Add the pin for `iface:narration` against the narration rights check.
  - _Requirements: IFACE-R7.2_
  - _Properties: IFACE-P12_
  - _Depends: CORP 4.7_
  - _Test: `scripts/tests/narration-block-pin.test.mjs`_

## 8. Automation pins

- [ ] 8.1 Add the pin for `iface:hooks` against `.kiro/hooks/*.json`, the rule list and the fixtures present per rule.
  - _Requirements: IFACE-R8.1_
  - _Properties: IFACE-P13_
  - _Test: `scripts/tests/hooks-block-pin.test.mjs`_
- [ ] 8.2 Add the pin for `iface:cli`: run each existing script with a bad argument and compare its exit code and usage with the block.
  - _Requirements: IFACE-R8.2_
  - _Properties: IFACE-P13_
  - _Test: `scripts/tests/cli-block-pin.test.mjs`_
- [ ] 8.3 Add the pin for `iface:mcp` against `.kiro/settings/mcp.json` (exact versions, empty `autoApprove`, no literal secret).
  - _Requirements: IFACE-R8.3_
  - _Properties: IFACE-P13_
  - _Test: `scripts/tests/mcp-block-pin.test.mjs`_

## 9. Deploy pins

- [ ] 9.1 Add the pin for `iface:deploy-target` against the `DeployTarget` type and its implementations.
  - _Requirements: IFACE-R9.1_
  - _Properties: IFACE-P14_
  - _Depends: DEPLOY 3.1_
  - _Test: `tests/unit/DeployTargetBlockPinTest.ts`_
- [ ] 9.2 Add the pins for `iface:env` and `iface:errors`.
  - _Requirements: IFACE-R9.2_
  - _Properties: IFACE-P14_
  - _Test: `tests/unit/EnvAndErrorsBlockPinTest.ts`_

## 10. Screens

- [ ] 10.1 Add the screens check: unique screen ids, every dialog and popover of `mocks/theater/index.html` and every `mocks/monster-compare` panel has an entry, each entry has data, states, reduced-motion and 360x800 lines.
  - _Requirements: IFACE-R10.1, IFACE-R10.2_
  - _Properties: IFACE-P8_
  - _Test: `scripts/tests/screens-doc.test.mjs`_

## 11. Drift in the gate

- [ ] 11.1 Add the mutation test: change one block or one code constant in a temp tree and expect `scripts/gate.mjs` to exit 1 naming the block; wire `verify-interfaces` into the gate.
  - _Requirements: IFACE-R11.1, IFACE-R11.2_
  - _Properties: IFACE-P15_
  - _Depends: TATSU 2.1_
  - _Test: `scripts/tests/interfaces-drift.test.mjs`_

## 12. Owner decisions D3 to D11 (17 Nov 2026)

- [ ] 12.1 Add the pin for `iface:config` against the three loaders, with the no-literal-limit check.
  - _Requirements: IFACE-R12.1_
  - _Properties: IFACE-P16_
  - _Depends: CORP 5.2, CORP 7.1, FRIGHT 1.6_
  - _Test: `scripts/tests/interfaces-config.test.mjs`_
- [ ] 12.2 Extend the pins for `iface:tale-v2`, `iface:events`, `iface:mount-stage`, `iface:pack` and `iface:cli` to the keys, events, settings, file kinds and script added by D3 to D11, with the `shock` removal and the mock-mode exception.
  - _Requirements: IFACE-R12.2, IFACE-R12.3, IFACE-R12.4, IFACE-R12.5_
  - _Properties: IFACE-P16_
  - _Depends: CORP 6.1, READ 5.1, LIB 4.1, CORP 9.0_
  - _Test: `scripts/tests/interfaces-d3-d11.test.mjs`_
