// IFACE 9.1 (IFACE-R9.1; IFACE-P14). The `iface:deploy-target` block of docs/interfaces.md (section 13) against the DeployTarget type and
// its implementations (target/cloudflare.ts, target/fake.ts, no target/aws.ts), wrangler.jsonc and bin/deploy. READ ONLY. Where the block and
// the code differ today the difference is a named DRIFT test with its docs/spec-issues.md entry (IFACE 9.1).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import { createCloudflareTarget, cloudflareClientKey } from "../../src/server/target/cloudflare";
import { createFakeTarget } from "../../src/server/target/fake";
import { StoreError } from "../../src/server/target/types";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("deploy-target") ?? "";
const ISSUES = read("docs/spec-issues.md");
const types = read("src/server/target/types.ts");

describe("iface:deploy-target pin: the block", () => {
  it("names the four members, the three implementations and the release line", () => {
    expect(block).toMatch(/DeployTarget \{/);
    for (const m of ["static:", "store:", "limiter:", "env:"]) expect(block).toContain(m);
    expect(block).toMatch(/insert\(table: "waitlist" \| "mistake_reports", row: object\) -> Promise<void>\s+\/\/ throws StoreError/);
    expect(block).toMatch(/check\(key: string\) -> Promise<\{ allowed: boolean, retryAfterSec: integer \}>\s+\/\/ unavailable -> allowed: false/);
    expect(block).toMatch(/read\(name: string\) -> string \| undefined/);
    expect(block).toMatch(/target\/cloudflare\.ts/);
    expect(block).toMatch(/target\/aws\.ts\s+not built and not planned/);
    expect(block).toMatch(/target\/fake\.ts\s+in-memory, for tests/);
    expect(block).toMatch(/Release: bin\/deploy --yes-owner-approved .*smoke-url.*docs\/deploy-log\.md/);
  });
});

describe("iface:deploy-target pin: the type and the implementations", () => {
  it("types.ts has store.insert, limiter.check and env.read with the block's signatures", () => {
    expect(types).toMatch(/export type Table = "waitlist" \| "mistake_reports"/);
    expect(types).toMatch(/insert\(table: Table, row: Record<string, unknown>\): Promise<void>/);
    expect(types).toMatch(/check\(key: string\): Promise<\{ allowed: boolean; retryAfterSec: number \}>/);
    expect(types).toMatch(/read\(name: string\): string \| undefined/);
    expect(types).toMatch(/class StoreError extends Error/);
  });

  it("the implementation files are exactly cloudflare.ts, fake.ts and types.ts (no aws.ts)", () => {
    expect(fs.readdirSync(path.join(ROOT, "src/server/target")).sort()).toEqual(["cloudflare.ts", "fake.ts", "types.ts"]);
  });

  it("DRIFT IFACE 9.1: the block lists a `static` member that the DeployTarget type does not have", () => {
    expect(types).not.toMatch(/\bstatic\s*:/);
    expect(Object.keys(createFakeTarget()).sort()).toEqual(["env", "limiter", "rows", "store"]);
    expect(ISSUES).toMatch(/IFACE 9\.1 DRIFT/);
  });

  it("the fake target: insert into both tables, StoreError on failure, limiter unavailable -> allowed false, env.read", async () => {
    const t = createFakeTarget({ env: { A: "b" } });
    await t.store.insert("waitlist", { email: "x" });
    await t.store.insert("mistake_reports", { note: "y" });
    expect(t.rows.waitlist).toHaveLength(1);
    expect(t.rows.mistake_reports).toHaveLength(1);
    await expect(createFakeTarget({ storeFails: true }).store.insert("waitlist", {})).rejects.toBeInstanceOf(StoreError);
    expect(await createFakeTarget({ limiterDown: true }).limiter.check("k")).toEqual({ allowed: false, retryAfterSec: 60 });
    expect(t.env.read("A")).toBe("b");
    expect(t.env.read("MISSING")).toBeUndefined();
  });

  it("the Cloudflare target: a bound insert on the two tables only, WRITE_LIMITER keyed by the caller's key, cf-connecting-ip as the key", async () => {
    const sql: string[] = [];
    const bound: unknown[][] = [];
    const keys: string[] = [];
    const t = createCloudflareTarget({
      DB: { prepare: (s: string) => { sql.push(s); return { bind: (...v: unknown[]) => { bound.push(v); return { run: async () => ({}) }; } }; } },
      WRITE_LIMITER: { limit: async (o: { key: string }) => { keys.push(o.key); return { success: o.key !== "deny" }; } },
    });
    await t.store.insert("waitlist", { email: "a@b.c", tier: "night-edition", institution: null, created_at: "2026-11-25T00:00:00.000Z" });
    expect(sql[0]).toBe("INSERT INTO waitlist (email, tier, institution, created_at) VALUES (?, ?, ?, ?)");
    expect(bound[0]).toHaveLength(4);
    await expect(t.store.insert("waitlist", { email: "a", evil: "1" })).rejects.toBeInstanceOf(StoreError);
    await expect(t.store.insert("nope" as never, {})).rejects.toBeInstanceOf(StoreError);
    expect(await t.limiter.check("ok")).toEqual({ allowed: true, retryAfterSec: 0 });
    expect((await t.limiter.check("deny")).allowed).toBe(false);
    expect(keys).toEqual(["ok", "deny"]);
    expect(cloudflareClientKey(new Headers({ "cf-connecting-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" }))).toBe("1.2.3.4");
    expect(cloudflareClientKey(new Headers({ "x-forwarded-for": "9.9.9.9" }))).toBeUndefined();
    expect(t.env.read("ANYTHING")).toBeUndefined();
  });

  it("wrangler.jsonc binds DB and WRITE_LIMITER, uses custom_domain routes and a migrations_dir that exists", () => {
    const w = read("wrangler.jsonc");
    expect(w).toMatch(/"binding": "DB"/);
    expect(w).toMatch(/"name": "WRITE_LIMITER"/);
    expect(w).toMatch(/routes":\s*\[\{ "pattern": "[^"]+", "custom_domain": true \}\]/);
    expect(w).toMatch(/"migrations_dir": "migrations"/);
    expect(fs.existsSync(path.join(ROOT, "migrations"))).toBe(true);
  });

  it("bin/deploy needs --yes-owner-approved, runs migrations apply, deploy and smoke-url, and names docs/deploy-log.md", () => {
    const b = read("bin/deploy");
    expect(b).toContain('"--yes-owner-approved"');
    expect(b).toContain("wrangler d1 migrations apply DB --remote");
    expect(b).toContain("scripts/smoke-url.mjs");
    expect(b).toContain("docs/deploy-log.md");
    expect(fs.existsSync(path.join(ROOT, "scripts/smoke-url.mjs"))).toBe(true);
  });
});
