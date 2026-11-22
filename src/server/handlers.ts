// Pure handlers behind the two server functions. Order: limiter, validation, one insert.
// Logs nothing; stores no address, cookie or user agent (DEPLOY-R7.6). The key is used only for the limiter.
import type { z } from "zod";
import { mistakeReportSchema, waitlistSchema } from "./schemas";
import type { DeployTarget, Table } from "./target/types";

export interface HandlerResult {
  status: 200 | 400 | 429 | 500;
  body: { ok: true } | { error: "invalid"; fields: Record<string, string> } | { error: "rate_limited" } | { error: "server" };
  headers?: Record<string, string>;
}

const FAIL_CLOSED_SEC = 60;

async function limit(target: DeployTarget, key: string): Promise<HandlerResult | null> {
  let retry = FAIL_CLOSED_SEC;
  try {
    const r = await target.limiter.check(key);
    if (r && r.allowed === true) return null;
    if (r && Number.isFinite(r.retryAfterSec)) retry = r.retryAfterSec;
  } catch {
    // unavailable limiter: fail closed
  }
  return { status: 429, body: { error: "rate_limited" }, headers: { "Retry-After": String(Math.max(1, Math.ceil(retry))) } };
}

function fieldsOf(err: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    if (issue.code === "unrecognized_keys") {
      for (const k of issue.keys.slice(0, 20)) fields[k.slice(0, 60)] = "unknown field";
    } else {
      const name = issue.path.length ? String(issue.path[0]) : "body";
      fields[name] ??= issue.message;
    }
  }
  return fields;
}

async function run<S extends z.ZodType>(
  target: DeployTarget, key: string, input: unknown, schema: S, table: Table,
  toRow: (v: z.infer<S>, createdAt: string) => Record<string, unknown>,
): Promise<HandlerResult> {
  const denied = await limit(target, key);
  if (denied) return denied;
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { status: 400, body: { error: "invalid", fields: fieldsOf(parsed.error) } };
  try {
    await target.store.insert(table, toRow(parsed.data, new Date().toISOString()));
  } catch {
    return { status: 500, body: { error: "server" } };
  }
  return { status: 200, body: { ok: true } };
}

export const handleSubmitWaitlist = (target: DeployTarget, key: string, input: unknown) =>
  run(target, key, input, waitlistSchema, "waitlist", (v, created_at) => ({
    email: v.email, tier: v.tier, institution: v.institution ?? null, created_at,
  }));

export const handleSubmitMistakeReport = (target: DeployTarget, key: string, input: unknown) =>
  run(target, key, input, mistakeReportSchema, "mistake_reports", (v, created_at) => ({
    tale: v.tale, beat: v.beat, source_page: v.sourcePage, type: v.type, note: v.note, created_at,
  }));
