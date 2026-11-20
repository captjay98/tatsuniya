---
inclusion: fileMatch
fileMatchPattern: [".kiro/settings/**", "powers/**", ".kiro/agents/**"]
---
# MCP and tools

- The product exposes no MCP server and no AI endpoint at runtime. MCP is a development aid only (`docs/interfaces.md` section 14).
- Servers are listed in `.kiro/settings/mcp.json` with the evidence for each in `docs/kiro-usage-tracker.md` (dated). Add a server only with a dated source showing it exists, a pinned version (a hosted server has none: say so), and a decision, enabled or disabled, with the reason.
- Secrets appear only as `${ENV_NAME}`. Never write a key in a config, a log or a report. `autoApprove` stays empty: a server that can browse or fetch is never auto-approved.
- Read-only by default. Do not add the Cloudflare API-management server (`@cloudflare/mcp-server-cloudflare`): it can change the live account. The Cloudflare and AWS entries are documentation servers only.
- No tool may write folk-tale text. Tale text enters only through the clean transcript (`orthography-and-provenance`).
- Agents that audit or review get no MCP (`includeMcpJson: false`) unless a check needs it (the a11y auditor uses Playwright).
- After changing `mcp.json`, run `node scripts/kiro-ready.mjs`; its `mcp` rows fail an unpinned local server.
