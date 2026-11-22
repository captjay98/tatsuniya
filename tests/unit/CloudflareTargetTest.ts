// DEPLOY 4.3. Requirement DEPLOY-R4.4: limiter.check uses WRITE_LIMITER; the key is cf-connecting-ip.
import { describe, expect, it } from "vitest";
import { createCloudflareTarget, cloudflareClientKey } from "../../src/server/target/cloudflare";

describe("cloudflare target", () => {
  it("limiter.check calls WRITE_LIMITER.limit with the key and maps success", async () => {
    const calls: unknown[] = [];
    const t = createCloudflareTarget({
      DB: {} as never,
      WRITE_LIMITER: { limit: async (o: { key: string }) => (calls.push(o), { success: o.key !== "bad" }) },
    });
    expect((await t.limiter.check("1.2.3.4")).allowed).toBe(true);
    const denied = await t.limiter.check("bad");
    expect(denied.allowed).toBe(false);
    expect(denied.retryAfterSec).toBeGreaterThanOrEqual(1);
    expect(calls).toEqual([{ key: "1.2.3.4" }, { key: "bad" }]);
  });

  it("store.insert is a prepared statement with bound values and an allow-listed table", async () => {
    const seen: { sql: string; args: unknown[] }[] = [];
    const DB = { prepare: (sql: string) => ({ bind: (...args: unknown[]) => ({ run: async () => (seen.push({ sql, args }), {}) }) }) };
    const t = createCloudflareTarget({ DB: DB as never, WRITE_LIMITER: { limit: async () => ({ success: true }) } });
    await t.store.insert("waitlist", { email: "a@b.co", tier: "night-edition", institution: null, created_at: "t" });
    expect(seen[0]!.sql).toBe("INSERT INTO waitlist (email, tier, institution, created_at) VALUES (?, ?, ?, ?)");
    expect(seen[0]!.args).toEqual(["a@b.co", "night-edition", null, "t"]);
    await expect(t.store.insert("evil; DROP" as never, { a: 1 })).rejects.toThrow();
    await expect(t.store.insert("waitlist", { "x) VALUES (1); --": 1 })).rejects.toThrow();
  });

  it("a failing insert rejects (the handler answers 500)", async () => {
    const DB = { prepare: () => ({ bind: () => ({ run: async () => { throw new Error("d1 down"); } }) }) };
    const t = createCloudflareTarget({ DB: DB as never, WRITE_LIMITER: { limit: async () => ({ success: true }) } });
    await expect(t.store.insert("waitlist", { email: "a@b.co", tier: "night-edition", institution: null, created_at: "t" })).rejects.toThrow();
  });

  it("the client key is cf-connecting-ip, never x-forwarded-for", () => {
    expect(cloudflareClientKey(new Headers({ "cf-connecting-ip": "9.9.9.9", "x-forwarded-for": "1.1.1.1" }))).toBe("9.9.9.9");
    expect(cloudflareClientKey(new Headers({ "x-forwarded-for": "1.1.1.1" }))).toBeUndefined();
  });
});
