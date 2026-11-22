import { describe, expect, it } from "vitest";
import { getRouter } from "../../src/router";
import { Route as RootRoute } from "../../src/routes/__root";

describe("scaffold router", () => {
  it("builds a router whose route tree serves the index path", () => {
    const router = getRouter();
    expect(router.routesByPath["/"]).toBeDefined();
    expect(router.routesByPath["/"].fullPath).toBe("/");
  });

  it("returns a fresh router per call (no shared state between requests)", () => {
    expect(getRouter()).not.toBe(getRouter());
  });

  it("root route head sets utf-8, a mobile viewport and the Tatsuniya title", () => {
    const head = RootRoute.options.head;
    expect(head).toBeTypeOf("function");
    const { meta } = (head as unknown as () => { meta: Record<string, string>[] })();
    expect(meta).toContainEqual({ charSet: "utf-8" });
    expect(meta).toContainEqual({ name: "viewport", content: "width=device-width, initial-scale=1" });
    expect(meta).toContainEqual({ title: "Tatsuniya" });
  });
});
