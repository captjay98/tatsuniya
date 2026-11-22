// DEPLOY 4.1. Property DEPLOY-P7. Requirement DEPLOY-R3.3: every limit has a check date and a source link, or is marked unverified.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const doc = readFileSync(new URL("../../docs/hosting-options.md", import.meta.url), "utf8");

// A target section is "## <name>"; a limit row is "| limit | value | checked | source |".
function sections(text) {
  const out = {};
  let cur = null;
  for (const line of text.split("\n")) {
    const h = /^## (.+)$/.exec(line);
    if (h) { cur = h[1].trim(); out[cur] = []; continue; }
    if (cur && line.startsWith("|")) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (cells.length === 4 && !/^-+$/.test(cells[0].replace(/\s/g, "")) && cells[0] !== "Limit") out[cur].push(cells);
    }
  }
  return out;
}

const s = sections(doc);

test("lists Cloudflare and at least one compared option", () => {
  assert.ok(s["Cloudflare Workers"], "Cloudflare Workers section");
  assert.ok(Object.keys(s).length >= 2, "a compared option");
});

test("every limit row has a date and an https source, or says unverified in both cells", () => {
  for (const [name, rows] of Object.entries(s)) {
    assert.ok(rows.length > 0, `${name} has limit rows`);
    for (const [limit, value, checked, source] of rows) {
      assert.ok(limit && value, `${name}: empty cell`);
      const dated = /^\d{4}-\d{2}-\d{2}$/.test(checked) && /^https:\/\/\S+$/.test(source);
      const unverified = checked === "unverified" && source === "unverified";
      assert.ok(dated || unverified, `${name} / ${limit}: needs a date and an https source, or unverified`);
    }
  }
});

test("Cloudflare covers requests, bandwidth, storage, per-file size and file count", () => {
  const text = (s["Cloudflare Workers"] ?? []).map((r) => r[0].toLowerCase()).join("\n");
  for (const k of ["requests", "bandwidth", "d1 storage", "per-file", "file count"]) {
    assert.ok(text.includes(k), `Cloudflare row for ${k}`);
  }
});

test("the dated Cloudflare figures DEPLOY-R10.3 checks are the ones the build uses", async () => {
  const { HOST_LIMITS } = await import("../lib/host-limits.mjs");
  const rows = s["Cloudflare Workers"] ?? [];
  const per = rows.find((r) => r[0].toLowerCase().includes("per-file"));
  const count = rows.find((r) => r[0].toLowerCase().includes("file count"));
  assert.ok(per && /25 MiB/.test(per[1]), "25 MiB per file recorded");
  assert.ok(count && /20,000/.test(count[1]), "20,000 files recorded");
  assert.equal(HOST_LIMITS.perFileBytes, 25 * 1024 * 1024);
  assert.equal(HOST_LIMITS.maxFiles, 20000);
  assert.match(per[2], /^\d{4}-\d{2}-\d{2}$/, "per-file figure is dated, not unverified");
});
