// DEPLOY 3.4. Property DEPLOY-P13. Requirements DEPLOY-R7.5, DEPLOY-R7.6.
// .kiroignore denies *.sql to the engineer, so the checker runs on the SQL the owner will copy
// (fenced block of docs/owner-sql-0001-waitlist-reports.md). When migrations/0001_waitlist_reports.sql
// exists it is checked too and must equal that block. `npm run verify` reports step migration-0001 as SKIPPED until then.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createFakeTarget } from "../../src/server/target/fake";
import { handleSubmitWaitlist, handleSubmitMistakeReport } from "../../src/server/handlers";

const ROOT = path.resolve(__dirname, "../..");
const DOC = path.join(ROOT, "docs/owner-sql-0001-waitlist-reports.md");
const MIGRATION = path.join(ROOT, "migrations/0001_waitlist_reports.sql");

function docSql(): string {
  const m = fs.readFileSync(DOC, "utf8").match(/```sql\n([\s\S]*?)```/);
  if (!m) throw new Error("no fenced sql block in docs/owner-sql-0001-waitlist-reports.md");
  return m[1]!;
}

const tablesOf = (sql: string) => [...sql.matchAll(/CREATE TABLE(?: IF NOT EXISTS)?\s+(\w+)/gi)].map((m) => m[1]!).sort();

function columns(sql: string, table: string): string[] {
  const m = sql.match(new RegExp(`CREATE TABLE(?: IF NOT EXISTS)? ${table}\\s*\\(([\\s\\S]*?)\\);`, "i"));
  if (!m) throw new Error(`table ${table} not found`);
  return m[1]!.split("\n").map((l) => l.trim().replace(/--.*$/, "")).filter((l) => l && !/^(PRIMARY|UNIQUE|CHECK|CONSTRAINT)/i.test(l)).map((l) => l.split(/\s+/)[0]!.toLowerCase());
}

const PERSONAL = /ip|addr|cookie|agent|ua$|header|body|request|session|fingerprint/;

/** The checker: returns the list of problems; empty means the migration is acceptable. */
function problems(sql: string): string[] {
  const out: string[] = [];
  const t = tablesOf(sql);
  if (t.join() !== "mistake_reports,waitlist") out.push(`tables: ${t.join(",")}`);
  if (/\b(DROP|ALTER|ATTACH)\b/i.test(sql)) out.push("drop/alter/attach");
  if (out.length) return out;
  const w = columns(sql, "waitlist").filter((c) => c !== "id").join();
  if (w !== "email,tier,institution,created_at") out.push(`waitlist columns: ${w}`);
  const r = columns(sql, "mistake_reports").filter((c) => c !== "id").join();
  if (r !== "tale,beat,source_page,type,note,created_at") out.push(`mistake_reports columns: ${r}`);
  for (const c of [...columns(sql, "waitlist"), ...columns(sql, "mistake_reports")]) if (PERSONAL.test(c)) out.push(`personal column: ${c}`);
  return out;
}

describe("DEPLOY-R7.5/R7.6 the no-PII migration checker", () => {
  it("accepts the SQL the owner will copy (docs/owner-sql-0001-waitlist-reports.md)", () => {
    expect(problems(docSql())).toEqual([]);
  });
  it("rejects a client address column", () => {
    expect(problems(docSql().replace("created_at TEXT NOT NULL\n);\n\nCREATE TABLE mistake", "created_at TEXT NOT NULL,\n  client_ip TEXT\n);\n\nCREATE TABLE mistake"))).not.toEqual([]);
  });
  it("rejects a user agent column in mistake_reports", () => {
    const bad = docSql().replace(/(note TEXT NOT NULL[^\n]*\n)/, "$1  user_agent TEXT,\n");
    expect(problems(bad)).not.toEqual([]);
  });
  it("rejects a third table and a DROP", () => {
    expect(problems(docSql() + "\nCREATE TABLE users (id INTEGER);\n")).not.toEqual([]);
    expect(problems(docSql() + "\nDROP TABLE waitlist;\n")).not.toEqual([]);
  });
  it("rejects a renamed or reordered column", () => {
    expect(problems(docSql().replace("source_page", "page"))).not.toEqual([]);
  });
  it.skipIf(!fs.existsSync(MIGRATION))("the migration file passes the checker and equals the doc's SQL (skipped until the owner adds it; npm run verify prints SKIPPED migration-0001)", () => {
    const sql = fs.readFileSync(MIGRATION, "utf8");
    expect(problems(sql)).toEqual([]);
    expect(sql.trim()).toBe(docSql().trim());
  });
});

describe("DEPLOY-R7.6 nothing personal is stored or logged by the handlers", () => {
  it("stored rows never hold the limiter key", async () => {
    const t = createFakeTarget();
    await handleSubmitWaitlist(t, "203.0.113.9", { email: "a@b.com", tier: "night-edition" });
    await handleSubmitMistakeReport(t, "203.0.113.9", { tale: "auta-dodo", beat: 2, sourcePage: "p2", type: "audio", note: "n" });
    expect(JSON.stringify([t.rows.waitlist, t.rows.mistake_reports])).not.toContain("203.0.113.9");
  });
  it("handlers log nothing while handling a request, success or failure", async () => {
    const seen: unknown[][] = [];
    const orig = { log: console.log, info: console.info, warn: console.warn, error: console.error, debug: console.debug };
    for (const k of Object.keys(orig) as (keyof typeof orig)[]) console[k] = (...a: unknown[]) => { seen.push(a); };
    try {
      await handleSubmitWaitlist(createFakeTarget(), "k", { email: "secret@b.com", tier: "night-edition" });
      await handleSubmitWaitlist(createFakeTarget(), "k", { email: "secret-bad", tier: "night-edition" });
      await handleSubmitWaitlist(createFakeTarget({ storeFails: true }), "k", { email: "secret@b.com", tier: "night-edition" });
      await handleSubmitWaitlist(createFakeTarget({ limiterDown: true }), "k", { email: "secret@b.com", tier: "night-edition" });
    } finally { Object.assign(console, orig); }
    expect(seen).toEqual([]);
  });
  it("no file under src/server logs or reads a cookie, user agent or request body", () => {
    const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
    for (const f of walk(path.join(ROOT, "src/server"))) {
      const s = fs.readFileSync(f, "utf8");
      expect(s, f).not.toMatch(/console\.\w+\s*\(/);
      expect(s, f).not.toMatch(/user-agent|getCookie|["']cookie["']|getRequestHeaders\b|getRequestIP|\.json\(\)|\.text\(\)/i);
    }
  });
});
