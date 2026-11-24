// V-1 follow-up (visual review auta-dodo-reader): the compiled tale names its plates "art/auta-dodo/town.avif"
// (no leading "./"). The reader lives at /tales/<slug>/read, so a page-relative path would 404 there.
import { describe, it, expect } from "vitest";
import { asset } from "../../src/stage/asset-path.js";

describe("asset", () => {
  it("roots the mock's ./ paths", () => {
    expect(asset("./art/tale-29-cow.jpg")).toBe("/art/tale-29-cow.jpg");
  });
  it("roots the compiled tale's bare relative paths", () => {
    expect(asset("art/auta-dodo/town.avif")).toBe("/art/auta-dodo/town.avif");
  });
  it("keeps root paths, blob and data URLs as they are", () => {
    expect(asset("/art/x.webp")).toBe("/art/x.webp");
    expect(asset("blob:http://localhost/1")).toBe("blob:http://localhost/1");
    expect(asset("data:image/png;base64,AA")).toBe("data:image/png;base64,AA");
  });
  it("passes a non-string through", () => {
    expect(asset(undefined as unknown as string)).toBeUndefined();
  });
});
