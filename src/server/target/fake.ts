// In-memory DeployTarget for tests (DEPLOY-R3.2).
import { StoreError, type DeployTarget, type Table } from "./types";

export interface FakeOptions {
  /** Requests allowed per key before the limiter denies. Default 5. */
  limit?: number;
  windowSec?: number;
  limiterDown?: boolean;
  storeFails?: boolean;
  env?: Record<string, string>;
}

export interface FakeTarget extends DeployTarget {
  rows: Record<Table, Record<string, unknown>[]>;
}

export function createFakeTarget(opts: FakeOptions = {}): FakeTarget {
  const limit = opts.limit ?? 5;
  const windowSec = opts.windowSec ?? 60;
  const counts = new Map<string, number>();
  const rows: FakeTarget["rows"] = { waitlist: [], mistake_reports: [] };
  return {
    rows,
    store: {
      async insert(table, row) {
        if (opts.storeFails || !(table in rows)) throw new StoreError();
        rows[table].push({ ...row });
      },
    },
    limiter: {
      async check(key) {
        if (opts.limiterDown) return { allowed: false, retryAfterSec: windowSec };
        const n = (counts.get(key) ?? 0) + 1;
        counts.set(key, n);
        return n <= limit ? { allowed: true, retryAfterSec: 0 } : { allowed: false, retryAfterSec: windowSec };
      },
    },
    env: { read: (name) => opts.env?.[name] },
  };
}
