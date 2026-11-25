// PACK 4.3 (PACK-R5.3, PACK-R5.7, PACK-P12). The glue between the report sheet, the outbox reducer, the store and the send function.
// Storage and the send function are injected; no network, no clock.
import { describe, expect, it } from "vitest";
import { createReportClient, sendViaServerFn } from "../../src/lib/report-client";
import type { ReportBody } from "../../src/lib/report";
import { createStorage, type KV } from "../../src/lib/storage";

const mem = (): KV => {
  const m = new Map<string, string>();
  return { get: async (k: string) => m.get(k), set: async (k: string, v: string) => void m.set(k, v), remove: async (k: string) => void m.delete(k) };
};
const body = (note = "wrong word"): ReportBody => ({ tale: "auta-dodo", beat: 2, sourcePage: "p. 151", type: "spelling", note });
const make = (send: (b: ReportBody) => Promise<{ status: number }>, online = () => true) => {
  const storage = createStorage({ backends: [mem()] });
  let t = 1_000_000;
  const client = createReportClient({ storage, send, online, now: () => t });
  return { storage, client, advance: (ms: number) => { t += ms; } };
};

describe("PACK-R5.3 report client", () => {
  it("sends once and says Sent when the server answers 200", async () => {
    let calls = 0;
    const { client, storage } = make(async () => { calls++; return { status: 200 }; });
    const r = await client.submit(body());
    expect(r.kind).toBe("sent");
    expect(r.message).toBe("Sent, thank you");
    expect(calls).toBe(1);
    const s = await storage.get("reports");
    expect(s.ok && s.value).toEqual([]);
  });

  it("keeps the report in the store when offline, and sends it when the connection returns", async () => {
    let on = false;
    let calls = 0;
    const { client, storage } = make(async () => { calls++; return { status: 200 }; }, () => on);
    const r = await client.submit(body());
    expect(r.kind).toBe("queued");
    expect(calls).toBe(0);
    const s = await storage.get("reports");
    expect(s.ok && s.value.length).toBe(1);
    on = true;
    const after = await client.flush();
    expect(after?.kind).toBe("sent");
    expect(calls).toBe(1);
    const s2 = await storage.get("reports");
    expect(s2.ok && s2.value).toEqual([]);
  });

  it("keeps a report after a network error and after 5xx", async () => {
    const { client, storage } = make(async () => { throw new TypeError("Failed to fetch"); });
    expect((await client.submit(body())).kind).toBe("queued");
    const s = await storage.get("reports");
    expect(s.ok && s.value.length).toBe(1);
  });

  it("keeps a report after a 503 answer (S-2)", async () => {
    const { client, storage } = make(async () => ({ status: 503 }));
    expect((await client.submit(body())).kind).toBe("queued");
    const s = await storage.get("reports");
    expect(s.ok && s.value.length).toBe(1);
  });

  it("writes the report to the store before the send starts, so a closed tab loses nothing (S-5)", async () => {
    const storage = createStorage({ backends: [mem()] });
    let seenDuringSend = -1;
    const client = createReportClient({
      storage, online: () => true, now: () => 1_000_000,
      send: async () => { const s = await storage.get("reports"); seenDuringSend = s.ok ? s.value.length : -2; return { status: 200 }; },
    });
    await client.submit(body());
    expect(seenDuringSend).toBe(1);
  });

  it("a reload does not skip the one-minute wait after a 429 (S-4)", async () => {
    const storage = createStorage({ backends: [mem()] });
    let calls = 0;
    const send = async () => { calls++; return { status: 429 }; };
    let t = 1_000_000;
    const first = createReportClient({ storage, send, online: () => true, now: () => t });
    expect((await first.submit(body())).kind).toBe("tooMany");
    expect(calls).toBe(1);
    t += 5_000;
    const second = createReportClient({ storage, send, online: () => true, now: () => t });
    expect(await second.flush("online")).toBeNull();
    expect(calls).toBe(1);
    t += 61_000;
    await second.flush("online");
    expect(calls).toBe(2);
  });

  it("does not send an invalid form", async () => {
    let calls = 0;
    const { client } = make(async () => { calls++; return { status: 200 }; });
    const r = await client.submit({ ...body(), note: "   " });
    expect(r.kind).toBe("invalid");
    expect(calls).toBe(0);
  });

  it("429 keeps the entry and says Try again later; a second send waits a minute", async () => {
    let calls = 0;
    const { client, advance } = make(async () => { calls++; return { status: 429 }; });
    expect((await client.submit(body())).kind).toBe("tooMany");
    expect(calls).toBe(1);
    expect(await client.flush()).toBeNull();
    expect(calls).toBe(1);
    advance(61_000);
    await client.flush();
    expect(calls).toBe(2);
  });

  it("400 drops the report and says it was not accepted", async () => {
    const { client, storage } = make(async () => ({ status: 400 }));
    expect((await client.submit(body())).kind).toBe("rejected");
    const s = await storage.get("reports");
    expect(s.ok && s.value).toEqual([]);
  });

  it("reports an unwritable store as not saved when offline", async () => {
    const bad: KV = { ...mem(), set: async () => { throw new Error("full"); } };
    const client = createReportClient({ storage: createStorage({ backends: [bad] }), send: async () => ({ status: 200 }), online: () => false, now: () => 1 });
    const r = await client.submit(body());
    expect(r.kind).toBe("queued");
    expect(r.message).toMatch(/not saved/i);
  });
});

describe("sendViaServerFn maps the server function's answers to a status", () => {
  const call = (fn: () => Promise<unknown>) => sendViaServerFn(async () => fn())(body());
  it("ok body is 200", async () => expect(await call(async () => ({ ok: true }))).toEqual({ status: 200 }));
  it("invalid body is 400", async () => expect(await call(async () => ({ error: "invalid", fields: {} }))).toEqual({ status: 400 }));
  it("rate_limited body is 429", async () => expect(await call(async () => ({ error: "rate_limited" }))).toEqual({ status: 429 }));
  it("a thrown 429 is 429", async () => expect(await call(async () => { throw Object.assign(new Error("x"), { status: 429 }); })).toEqual({ status: 429 }));
  it("a thrown 500 is 500", async () => expect(await call(async () => { throw Object.assign(new Error("x"), { status: 500 }); })).toEqual({ status: 500 }));
  it("a TypeError propagates as a network error", async () => { await expect(call(async () => { throw new TypeError("Failed to fetch"); })).rejects.toBeInstanceOf(TypeError); });
});

// Round-2 review (S-2, S-3, S-5): a send that never answers, the same report twice, and two clients on one store.
describe("review fixes: hung send, duplicates, two clients", () => {
  it("S-2: a send that never answers is a network error after the timeout, and later reports are not blocked", async () => {
    const { vi } = await import("vitest");
    vi.useFakeTimers();
    try {
      let calls = 0;
      const { client, storage } = make(() => { calls++; return new Promise<{ status: number }>(() => undefined); });
      const first = client.submit(body("first"));
      await vi.advanceTimersByTimeAsync(16_000);
      const r = await first;
      expect(r.kind).toBe("queued");
      const s = await storage.get("reports");
      expect(s.ok && s.value.length).toBe(1);
      const second = client.submit(body("second"));
      await vi.advanceTimersByTimeAsync(16_000);
      expect((await second).kind).toBe("queued");
      expect(calls).toBeGreaterThanOrEqual(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("S-3: the same report sent again after a 429 is not queued twice and is not sent inside the hold", async () => {
    let calls = 0;
    const { client, storage } = make(async () => { calls++; return { status: 429 }; });
    expect((await client.submit(body("same"))).kind).toBe("tooMany");
    expect((await client.submit(body("same"))).kind).toBe("tooMany");
    expect(calls).toBe(1);
    const s = await storage.get("reports");
    expect(s.ok && s.value.length).toBe(1);
  });

  it("S-5: two clients on one store both keep their report", async () => {
    const storage = createStorage({ backends: [mem()] });
    const mk = () => createReportClient({ storage, send: async () => ({ status: 200 }), online: () => false, now: () => 1_000_000 });
    const a = mk();
    const b = mk();
    await a.flush(); // both load the (empty) store first
    await b.flush();
    await a.submit(body("from a"));
    await b.submit(body("from b"));
    const s = await storage.get("reports");
    expect(s.ok && s.value.map((e) => e.note).sort()).toEqual(["from a", "from b"]);
  });
});
