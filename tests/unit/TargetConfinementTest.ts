// DEPLOY 3.1. Property DEPLOY-P5. Requirements DEPLOY-R3.1, DEPLOY-R3.2.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createFakeTarget } from "../../src/server/target/fake";
import type { DeployTarget } from "../../src/server/target/types";
import { StoreError } from "../../src/server/target/types";

const SRC = path.resolve(__dirname, "../../src");
const HOST_API = /env\.DB\b|\bD1Database\b|\bwrangler\b|aws-sdk|cloudflare:|WRITE_LIMITER|cf-connecting-ip/i;

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

describe("DEPLOY-P5 host code is confined", () => {
  it("no file under src/ outside src/server/target/ names a host API", () => {
    const targetDir = path.join(SRC, "server", "target") + path.sep;
    const offenders = walk(SRC)
      .filter((f) => /\.(ts|tsx|js|jsx|mjs|css|html)$/.test(f) && !f.startsWith(targetDir) && !f.endsWith("routeTree.gen.ts"))
      .filter((f) => HOST_API.test(fs.readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });

  it("the host-code check sees a planted host name (the check can fail)", () => {
    expect(HOST_API.test("const x = env.DB.prepare('')")).toBe(true);
    expect(HOST_API.test("import 'aws-sdk'")).toBe(true);
    expect(HOST_API.test("// plain text")).toBe(false);
  });
});

describe("DEPLOY-R3.2 fake target obeys the DeployTarget contract", () => {
  const t: DeployTarget = createFakeTarget();
  it("exposes store, limiter and env", () => {
    expect(typeof t.store.insert).toBe("function");
    expect(typeof t.limiter.check).toBe("function");
    expect(typeof t.env.read).toBe("function");
  });
  it("env.read returns undefined for an unset name", () => {
    expect(t.env.read("NOT_SET_ANYWHERE")).toBeUndefined();
  });
  it("store.insert rejects an unknown table with StoreError", async () => {
    await expect(t.store.insert("users" as never, {})).rejects.toBeInstanceOf(StoreError);
  });
  it("store.insert keeps one row per call", async () => {
    const f = createFakeTarget();
    await f.store.insert("waitlist", { email: "a@b.co" });
    expect(f.rows.waitlist).toHaveLength(1);
    expect(f.rows.mistake_reports).toHaveLength(0);
  });
  it("limiter unavailable answers allowed: false", async () => {
    const f = createFakeTarget({ limiterDown: true });
    const r = await f.limiter.check("k");
    expect(r.allowed).toBe(false);
    expect(Number.isInteger(r.retryAfterSec)).toBe(true);
  });
});
