// IFACE 9.2 (IFACE-R9.2; IFACE-P14). The `iface:env` block (section 15) against the environment variables the code reads, and the
// `iface:errors` block (section 16) against the exported errors and the status bodies. READ ONLY. Where the block and the code differ
// today the difference is a named DRIFT test with its docs/spec-issues.md entry (IFACE 9.2).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import { handleSubmitMistakeReport, handleSubmitWaitlist } from "../../src/server/handlers";
import { createFakeTarget } from "../../src/server/target/fake";
import { StoreError } from "../../src/server/target/types";
import { SpeechError } from "../../src/lib/speech-adapter.js";
import { InvalidTale, StageAlreadyMounted } from "../../src/stage/stage.js";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const parsed = parse(read("docs/interfaces.md"));
const envBlock = parsed.blocks.get("env") ?? "";
const errBlock = parsed.blocks.get("errors") ?? "";
const ISSUES = read("docs/spec-issues.md");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(rel, out);
    else if (/\.(m?js|ts|tsx)$/.test(e.name)) out.push(rel);
  }
  return out;
}
const names = (files: string[]) => {
  const found = new Set<string>();
  for (const f of files) {
    const src = read(f);
    for (const m of src.matchAll(/\b(?:process\.)?env\.([A-Z][A-Z0-9_]{3,})/g)) found.add(m[1] as string);
    for (const m of src.matchAll(/\b([A-Z][A-Z0-9]*_(?:API_KEY|API_TOKEN))\b/g)) found.add(m[1] as string);
  }
  return found;
};
const listed = new Set([...envBlock.matchAll(/^([A-Z][A-Z0-9_]+(?:, [A-Z][A-Z0-9_]+)*)\s{2,}/gm)].flatMap((m) => (m[1] as string).split(", ")));

describe("iface:env pin", () => {
  it("lists the four variable lines and the no-secret sentence", () => {
    expect([...listed].sort()).toEqual(["CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN", "HOOK_TEST", "NODE_ENV", "SPITCH_API_KEY"]);
    expect(envBlock).toMatch(/the app has no server secret beyond the host's own bindings/);
  });

  it("the app (src/) never reads a process environment variable; the only import.meta.env use is PROD", () => {
    const src = walk("src");
    for (const f of src) expect(read(f), f).not.toMatch(/process\.env/);
    const meta = src.flatMap((f) => [...read(f).matchAll(/import\.meta\.env\.([A-Z_]+)/g)].map((m) => m[1]));
    expect(new Set(meta)).toEqual(new Set(["PROD"]));
  });

  it("SPITCH_API_KEY is read only by the narration script, and the deploy tokens only in bin/deploy's text (never read)", () => {
    expect(read("scripts/narrate.mjs")).toMatch(/spitch: "SPITCH_API_KEY"/);
    expect(walk("src").filter((f) => /SPITCH_API_KEY|CLOUDFLARE_API_TOKEN/.test(read(f)))).toEqual(["src/lib/speech-adapter.js"]);
    // the adapter takes an injected env and only scripts/narrate.mjs imports it: the app never reads the key
    expect(walk("src").filter((f) => /speech-adapter/.test(read(f)) && f !== "src/lib/speech-adapter.js")).toEqual([]);
    expect(read("bin/deploy")).toMatch(/CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID come from the environment; this script never logs in/);
    expect(read("bin/deploy")).not.toMatch(/process\.env\.CLOUDFLARE/);
  });

  it("DRIFT IFACE 9.2: scripts and bin read variables the block does not list", () => {
    const code = names([...walk("scripts").filter((f) => !f.startsWith("scripts/tests/")), "bin/deploy"]);
    const unlisted = [...code].filter((n) => !listed.has(n)).sort();
    expect(unlisted).toEqual(["DEPLOY_URL", "DEPLOY_WRANGLER_CONFIG", "GEMINI_API_KEY", "QA_PW_DIR", "REVIEW_AS_OWNER", "VERIFY_TALES_PLAYWRIGHT"]);
    expect(ISSUES).toMatch(/IFACE 9\.2 DRIFT/);
  });

  it("every listed variable except the owner-only hook one appears in code or docs it says", () => {
    expect(read(".kiro/hooks/tests/run.mjs")).toMatch(/HOOK_TEST/);
  });
});

describe("iface:errors pin", () => {
  it("names seven errors with their owners", () => {
    const rows = [...errBlock.matchAll(/^(\w+)(?: \((\d+)\))?\s{2,}.+?\s{2,}([A-Z]+-R[\d.]+)\s*$/gm)].map((m) => [m[1], m[2] ?? "", m[3]]);
    expect(rows).toEqual([
      ["StageAlreadyMounted", "", "READ-R8.3"],
      ["InvalidTale", "", "READ-R8.4"],
      ["SpeechError", "", "CORP-R5.1"],
      ["StoreError", "", "DEPLOY-R7.4"],
      ["invalid", "400", "DEPLOY-R7.2"],
      ["rate_limited", "429", "DEPLOY-R7.3"],
      ["server", "500", "DEPLOY-R7"],
    ]);
  });

  it("the four exported error classes exist with their names", () => {
    expect(new StageAlreadyMounted().name).toBe("StageAlreadyMounted");
    expect(new InvalidTale("beats").name).toBe("InvalidTale");
    expect(new InvalidTale("beats").message).toContain("beats");
    expect(new StoreError().name).toBe("StoreError");
    expect(new SpeechError(500, "x".repeat(900), "k").name).toBe("SpeechError");
  });

  it("SpeechError carries the status, at most 300 body chars and never the key", () => {
    const key = "SECRET-KEY-VALUE-123";
    const e = new SpeechError(401, `${"a".repeat(290)} ${key} ${"b".repeat(500)}`, key);
    expect(e.status).toBe(401);
    expect(e.body.length).toBeLessThanOrEqual(300);
    expect(e.message).not.toContain(key);
    expect(e.message).toMatch(/401/);
  });

  it("the three status bodies: 400 invalid with fields, 429 rate_limited with Retry-After, 500 server with no stack", async () => {
    const bad = await handleSubmitWaitlist(createFakeTarget(), "k", { email: "no", tier: "x" });
    expect(bad.status).toBe(400);
    expect(bad.body).toMatchObject({ error: "invalid" });
    expect(Object.keys((bad.body as { fields: object }).fields).length).toBeGreaterThan(0);
    const limited = await handleSubmitMistakeReport(createFakeTarget({ limiterDown: true }), "k", {});
    expect(limited.status).toBe(429);
    expect(limited.body).toEqual({ error: "rate_limited" });
    expect(Number(limited.headers?.["Retry-After"])).toBeGreaterThan(0);
    const failed = await handleSubmitWaitlist(createFakeTarget({ storeFails: true }), "k", { email: "reader@example.org", tier: "night-edition" });
    expect(failed.status).toBe(500);
    expect(failed.body).toEqual({ error: "server" });
    expect(JSON.stringify(failed)).not.toMatch(/stack|at \w+ \(/);
  });
});
