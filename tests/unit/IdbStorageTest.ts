// LIB 1.1 follow-up: S-A. `idbKV` run against fake-indexeddb in Node.
import { describe, expect, it } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { createStorage, idbKV, STORE_KEYS } from "../../src/lib/storage";
import { saveWord } from "../../src/lib/workbench";

const word = (w: string) => ({ w, pos: "n", gloss: "g", diff1913: "", taleId: "auta-dodo", beat: 1, sourcePage: "p. 1" });

describe("idbKV", () => {
  it("round-trips a string and reports a missing key as undefined", async () => {
    const kv = idbKV(new IDBFactory());
    expect(await kv.get("k")).toBeUndefined();
    await kv.set("k", "v");
    expect(await kv.get("k")).toBe("v");
    await kv.remove("k");
    expect(await kv.get("k")).toBeUndefined();
  });

  it("keeps data across a new handle on the same database", async () => {
    const f = new IDBFactory();
    await idbKV(f).set("k", "kept");
    expect(await idbKV(f).get("k")).toBe("kept");
  });

  it("works under createStorage, including overlapping saves and clear", async () => {
    const kv = idbKV(new IDBFactory());
    const s = createStorage({ backends: [kv] });
    await Promise.all(["a", "b", "c", "d"].map((w) => saveWord(s, word(w))));
    const got = await s.get("savedWords");
    expect(got.ok && got.value.length).toBe(4);
    expect((await s.clear()).ok).toBe(true);
    expect(await kv.get(STORE_KEYS.savedWords)).toBeUndefined();
  });

  it("rejects when the factory cannot open", async () => {
    const bad = { open() { throw new Error("blocked"); } } as unknown as IDBFactory;
    await expect(idbKV(bad).get("k")).rejects.toThrow();
  });
});
