// IFACE 8.3 (IFACE-R8.3; IFACE-P13). The `iface:mcp` block of docs/interfaces.md (section 14) against .kiro/settings/mcp.json: exact
// versions, an empty `autoApprove` on every server, no literal secret. READ ONLY: the file is never written. Where the block and the
// file differ today the difference is pinned as a named DRIFT test with its docs/spec-issues.md entry (IFACE 8.3).
// Run: node --test scripts/tests/mcp-block-pin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../lib/interfaces-doc.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("mcp") ?? "";
const issues = read("docs/spec-issues.md");
const raw = read(".kiro/settings/mcp.json");
const servers = JSON.parse(raw).mcpServers;
const EXACT = /^(@?[a-z0-9][\w./-]*)@(\d+\.\d+\.\d+)$/;

// "  playwright  npx -y @playwright/mcp@0.0.85" lines of the block.
const listed = new Map([...block.matchAll(/^\s{2}([a-z0-9-]+)\s+npx -y (\S+)/gm)].map((m) => [m[1], m[2]]));

test("the block says the product exposes no MCP server, names the two rules and the tale-text rule", () => {
  assert.match(block, /The product exposes no MCP server and no AI endpoint at runtime\. MCP is a development aid only\./);
  assert.match(block, /versions pinned exactly; secrets only as \$\{ENV\}; autoApprove stays empty; a server is added only with a dated source/);
  assert.match(block, /No tool may write folk-tale text/);
  assert.ok(listed.has("playwright") && listed.has("context7"));
});

test("every server in mcp.json that runs a package pins it to an exact version (no ^, ~, latest or range)", () => {
  const names = Object.keys(servers);
  assert.ok(names.length >= 2);
  for (const [n, s] of Object.entries(servers)) {
    if (!s.command) continue; // a remote server has a url, checked below
    assert.equal(s.command, "npx", n);
    const pkg = (s.args ?? []).find((a) => !a.startsWith("-"));
    assert.match(String(pkg), EXACT, `${n}: ${pkg} is name@x.y.z`);
    assert.ok(!/latest|[\^~*]/.test(String(pkg)), n);
  }
});

test("every server has autoApprove present and empty", () => {
  for (const [n, s] of Object.entries(servers)) {
    assert.ok(Array.isArray(s.autoApprove), `${n}: autoApprove is an array`);
    assert.deepEqual(s.autoApprove, [], `${n}: autoApprove stays empty`);
  }
});

test("no literal secret: env values and headers are ${ENV} references, and no key-shaped string appears anywhere in the file", () => {
  for (const [n, s] of Object.entries(servers)) {
    for (const bag of [s.env, s.headers]) for (const [k, v] of Object.entries(bag ?? {})) {
      assert.match(String(v), /^\$\{[A-Z0-9_]+\}$/, `${n}.${k} is a \${ENV} reference`);
    }
  }
  for (const re of [/AIza[0-9A-Za-z_-]{20,}/, /sk-[A-Za-z0-9]{20,}/, /gh[pous]_[A-Za-z0-9]{20,}/, /Bearer\s+[A-Za-z0-9._-]{16,}/i, /-----BEGIN [A-Z ]*PRIVATE KEY/, /[?&](?:key|token|api_key)=/i]) {
    assert.equal(re.test(raw), false, String(re));
  }
});

test("a remote server uses https and carries no credential in its url", () => {
  for (const [n, s] of Object.entries(servers)) {
    if (!s.url) continue;
    const u = new URL(s.url);
    assert.equal(u.protocol, "https:", n);
    assert.equal(u.username + u.password + u.search, "", `${n}: no credential or query in the url`);
  }
});

test("the block's pinned servers that mcp.json also has run the same package", () => {
  assert.equal(servers.playwright?.args?.includes(listed.get("playwright")), true, "playwright matches the block");
});

test("DRIFT IFACE 8.3: context7 is pinned at 4.7.3 in mcp.json and 4.7.0 in the block", () => {
  assert.equal(listed.get("context7"), "@upstash/context7-mcp@4.7.0");
  assert.equal(servers.context7?.args?.includes("@upstash/context7-mcp@4.7.3"), true);
  assert.match(issues, /IFACE 8\.3 DRIFT/);
});

test("DRIFT IFACE 8.3: mcp.json has a remote cloudflare-docs server (url, no version) that the block does not list", () => {
  assert.deepEqual(Object.keys(servers).sort(), ["cloudflare-docs", "context7", "playwright"]);
  assert.equal(listed.has("cloudflare-docs"), false);
  assert.equal(servers["cloudflare-docs"]?.url, "https://docs.mcp.cloudflare.com/mcp");
  assert.equal(servers["cloudflare-docs"]?.command, undefined, "a remote server cannot be pinned by version in this file");
  assert.match(block, /Status: `exists`|servers today:/);
  assert.match(issues, /IFACE 8\.3 DRIFT/);
});
