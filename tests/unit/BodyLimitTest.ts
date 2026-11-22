// DEPLOY 4.3, carried SF-C (security). Requirement DEPLOY-R7.2 (strict input at the trust boundary).
// A server-function POST whose Content-Length is over the cap is answered 413 before the body is read.
import { describe, expect, it } from "vitest";
import { MAX_BODY_BYTES, oversizeResponse } from "../../src/server/bodyLimit";

const post = (len: string | null, path = "/_serverFn/abc", method = "POST") => {
  const headers = new Headers();
  if (len !== null) headers.set("content-length", len);
  return new Request(`https://tatsuniya.test${path}`, { method, headers });
};

describe("server-function body size cap", () => {
  it("caps at about 8 KB", () => {
    expect(MAX_BODY_BYTES).toBe(8192);
  });

  it("answers 413 { error: 'too_large' } for a POST over the cap", async () => {
    const res = oversizeResponse(post(String(MAX_BODY_BYTES + 1)));
    expect(res).not.toBeNull();
    expect(res!.status).toBe(413);
    expect(await res!.json()).toEqual({ error: "too_large" });
  });

  it("lets a POST at the cap, and a small one, through", () => {
    expect(oversizeResponse(post(String(MAX_BODY_BYTES)))).toBeNull();
    expect(oversizeResponse(post("120"))).toBeNull();
  });

  it("fails closed on a Content-Length that is not a non-negative integer", () => {
    for (const bad of ["abc", "-1", "1e9", "12.5", " "]) {
      expect(oversizeResponse(post(bad))?.status, bad).toBe(413);
    }
  });

  it("ignores other methods and other paths", () => {
    expect(oversizeResponse(post("999999", "/_serverFn/abc", "GET"))).toBeNull();
    expect(oversizeResponse(post("999999", "/shelf"))).toBeNull();
  });

  it("answers 411 { error: 'length_required' } to a POST with no Content-Length (chunked)", async () => {
    const res = oversizeResponse(post(null));
    expect(res?.status).toBe(411);
    expect(await res!.json()).toEqual({ error: "length_required" });
  });

  it("does not demand a length from a GET", () => {
    expect(oversizeResponse(post(null, "/_serverFn/abc", "GET"))).toBeNull();
  });
});
