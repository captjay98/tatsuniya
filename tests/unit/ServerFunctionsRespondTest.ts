// IFACE 5.2 (review S-3). `respond()` in src/server/functions.ts sets the HTTP status and copies Retry-After; the handler pins
// never reach it. createServerFn and the request helpers are mocked so the real handlers run through the real `respond`.
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ status: 0, headers: {} as Record<string, string>, request: new Headers() }));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const chain = { validator: () => chain, handler: (fn: (a: { data: unknown }) => unknown) => (data: unknown) => fn({ data }) };
    return chain;
  },
}));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => ({ headers: state.request }),
  setResponseStatus: (s: number) => { state.status = s; },
  setResponseHeader: (k: string, v: string) => { state.headers[k] = v; },
}));

import { createFakeTarget } from "../../src/server/target/fake";
import { registerRuntime } from "../../src/server/runtime";
import { submitMistakeReport, submitWaitlist } from "../../src/server/functions";

const call = (fn: unknown, data: unknown) => (fn as (d: unknown) => Promise<unknown>)(data);
const waitlist = { email: "reader@example.org", tier: "night-edition" };

beforeEach(() => {
  state.status = 0;
  state.headers = {};
  state.request = new Headers();
  registerRuntime(null);
});

describe("respond(): the HTTP status and headers of the two server functions", () => {
  it("200 with { ok: true } and no Retry-After", async () => {
    registerRuntime({ target: createFakeTarget(), clientKey: () => "k" });
    expect(await call(submitWaitlist, waitlist)).toEqual({ ok: true });
    expect(state.status).toBe(200);
    expect(state.headers).toEqual({});
  });

  it("400 for an invalid body", async () => {
    registerRuntime({ target: createFakeTarget(), clientKey: () => "k" });
    const body = (await call(submitWaitlist, { email: "bad" })) as { error: string };
    expect(body.error).toBe("invalid");
    expect(state.status).toBe(400);
  });

  it("429 copies Retry-After onto the response", async () => {
    registerRuntime({ target: createFakeTarget({ limit: 0, windowSec: 30 }), clientKey: () => "k" });
    expect(await call(submitMistakeReport, { tale: "auta-dodo", beat: 1, sourcePage: "EN p. 409", type: "spelling", note: "x" })).toEqual({ error: "rate_limited" });
    expect(state.status).toBe(429);
    expect(state.headers).toEqual({ "Retry-After": "30" });
  });

  it("500 when the store fails", async () => {
    registerRuntime({ target: createFakeTarget({ storeFails: true }), clientKey: () => "k" });
    expect(await call(submitWaitlist, waitlist)).toEqual({ error: "server" });
    expect(state.status).toBe(500);
  });

  it("500 { error: 'server' } when no runtime is registered", async () => {
    expect(await call(submitWaitlist, waitlist)).toEqual({ error: "server" });
    expect(state.status).toBe(500);
  });

  it("a request without a readable key shares one bucket and still answers", async () => {
    registerRuntime({ target: createFakeTarget(), clientKey: () => { throw new Error("no key"); } });
    expect(await call(submitWaitlist, waitlist)).toEqual({ ok: true });
    expect(state.status).toBe(200);
  });
});
