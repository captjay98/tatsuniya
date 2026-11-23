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

// Review SF-4: a connection the browser closed must not strand writes in localStorage.
describe("idbKV closed connection", () => {
  const spy = () => {
    const f = new IDBFactory();
    const dbs: IDBDatabase[] = [];
    const wrapped = {
      open(name: string, v?: number) {
        const req = f.open(name, v);
        req.addEventListener("success", () => dbs.push(req.result));
        return req;
      },
    } as unknown as IDBFactory;
    return { f, wrapped, dbs };
  };

  it("reopens and writes when the cached connection was closed", async () => {
    const { f, wrapped, dbs } = spy();
    const kv = idbKV(wrapped);
    await kv.set("k", "one");
    dbs[0]?.close();
    await kv.set("k", "two");
    expect(await kv.get("k")).toBe("two");
    expect(await idbKV(f).get("k")).toBe("two");
    expect(dbs.length).toBe(2);
  });

  it("reopens after another tab upgrades the database (versionchange)", async () => {
    const { f, wrapped } = spy();
    const kv = idbKV(wrapped);
    await kv.set("k", "one");
    // A second connection asks for version 2: the first must close or the upgrade stays blocked.
    await new Promise<void>((resolve, reject) => {
      const up = f.open("tatsuniya", 2);
      up.onupgradeneeded = () => undefined;
      up.onsuccess = () => { up.result.close(); resolve(); };
      up.onerror = () => reject(up.error);
      up.onblocked = () => reject(new Error("upgrade blocked: the old connection did not close"));
    });
    await expect(kv.get("k")).rejects.toThrow(); // this code opens version 1; the upgraded database is newer, so the app falls back to localStorage
  });

  it("keeps the IndexedDB copy the newest through createStorage after a close", async () => {
    const { wrapped, dbs } = spy();
    const kv = idbKV(wrapped);
    const mem = new Map<string, string>();
    const ls = { async get(k: string) { return mem.get(k); }, async set(k: string, v: string) { mem.set(k, v); }, async remove(k: string) { mem.delete(k); } };
    const s = createStorage({ backends: [kv, ls] });
    await saveWord(s, word("a"));
    dbs[0]?.close();
    await saveWord(s, word("b"));
    const got = await createStorage({ backends: [idbKV(wrapped), ls] }).get("savedWords");
    expect(got.ok && got.value.map((x) => x.w).sort()).toEqual(["a", "b"]);
  });
});
