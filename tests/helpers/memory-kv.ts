// Test doubles for the storage layer (LIB 1.1 to 1.5). No fake-indexeddb: the storage module takes any KV backend.
import type { KV } from "../../src/lib/storage";

export function memoryKV(seed: Record<string, string> = {}): KV & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(seed));
  return {
    data,
    async get(key) { return data.get(key); },
    async set(key, value) { data.set(key, value); },
    async remove(key) { data.delete(key); },
  };
}

export function brokenKV(): KV {
  const fail = async (): Promise<never> => { throw new Error("unavailable"); };
  return { get: fail, set: fail, remove: fail };
}
