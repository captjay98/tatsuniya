# Kiro usage log

An honest record of how Kiro was used on Tatsuniya, per piece of work: which feature ran (steering, hook, agent, skill, workflow, MCP, spec task), what it produced, and what was done outside Kiro. The submission write-up is built from this file and from `.kiro/hooks/logs/blocks.jsonl`.

Rules: write an entry when the work happens. Never add a block, a count or a result that is not in a log file or a command output. Work done in another tool is recorded as such.

| Date | Work | Kiro feature | Evidence | Done outside Kiro |
|---|---|---|---|---|
| 2026-11-15 | Decision: one Hausa transcript, the proofread print. Contract amendment 1 approved: six dual-text ids retired, two Ajami ids kept. Steering (`tale-pipeline`, `orthography-and-provenance`, `stage-contract`) and `make-contract.mjs` updated. | Steering, contract, `scripts/kiro-ready.mjs` | `node scripts/kiro-ready.mjs`: decision rows PASS. `--live`: 7 of 7 agents answered READY on V3; `kiro-hook-smoke.sh` passed. | Decision made by Jamal in chat. Edits made by an assistant session, not by a Kiro agent run. |
