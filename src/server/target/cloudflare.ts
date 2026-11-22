// Cloudflare implementation of DeployTarget (docs/interfaces.md section 13, DEPLOY-R4.4).
// Takes the bindings as an argument so it is testable; the Worker entry passes `env` from "cloudflare:workers".
import type { DeployTarget, Table } from "./types";
import { StoreError } from "./types";

interface D1Like {
  prepare(sql: string): { bind(...v: unknown[]): { run(): Promise<unknown> } };
}
export interface CloudflareBindings {
  DB: D1Like;
  WRITE_LIMITER: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

// Allow-lists: table and column names are never taken from a request, and values are always bound.
const COLUMNS: Record<Table, readonly string[]> = {
  waitlist: ["email", "tier", "institution", "created_at"],
  mistake_reports: ["tale", "beat", "source_page", "type", "note", "created_at"],
};
const WINDOW_SEC = 60; // matches wrangler.jsonc ratelimits[WRITE_LIMITER].simple.period

export function createCloudflareTarget(env: CloudflareBindings): DeployTarget {
  return {
    store: {
      async insert(table, row) {
        const cols = COLUMNS[table];
        if (!cols) throw new StoreError("unknown table");
        const keys = Object.keys(row);
        if (keys.length !== cols.length || !keys.every((k) => cols.includes(k))) throw new StoreError("unexpected columns");
        const sql = `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`;
        await env.DB.prepare(sql).bind(...cols.map((c) => row[c] ?? null)).run();
      },
    },
    limiter: {
      async check(key) {
        const { success } = await env.WRITE_LIMITER.limit({ key });
        return { allowed: success, retryAfterSec: success ? 0 : WINDOW_SEC };
      },
    },
    env: { read: () => undefined }, // no secret is read by the two writes
  };
}

/** The limiter key. x-forwarded-for is client-controlled and is never used. */
export function cloudflareClientKey(headers: Headers): string | undefined {
  return headers.get("cf-connecting-ip") ?? undefined;
}
