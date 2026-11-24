// DEPLOY 3.2. Properties DEPLOY-P11, DEPLOY-P13. Requirements DEPLOY-R7.1, R7.2, R7.4, R7.7.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { createFakeTarget } from "../../src/server/target/fake";
import { handleSubmitWaitlist, handleSubmitMistakeReport } from "../../src/server/handlers";
import { TALE_SLUGS } from "../../src/server/schemas";
import { readCatalogue } from "../../scripts/lib/catalogue.mjs";

const ROOT = path.resolve(__dirname, "../..");
const email = fc.tuple(fc.stringMatching(/^[a-z0-9]{1,20}$/), fc.stringMatching(/^[a-z0-9]{1,12}$/)).map(([a, b]) => `${a}@${b}.com`);
const validWaitlist = fc.oneof(
  fc.record({ email, tier: fc.constant("night-edition") }),
  fc.record({ email, tier: fc.constant("night-edition"), institution: fc.string({ maxLength: 200 }) }),
  fc.record({ email, tier: fc.constant("course-licence"), institution: fc.string({ minLength: 1, maxLength: 200 }).filter((s) => s.trim().length > 0) }),
);
const validReport = fc.record({
  tale: fc.constantFrom(...TALE_SLUGS),
  beat: fc.integer({ min: 1, max: 500 }),
  sourcePage: fc.string({ maxLength: 60 }),
  type: fc.constantFrom("spelling", "meaning", "audio", "hotspot", "content"),
  note: fc.string({ minLength: 1, maxLength: 1000 }).filter((s) => s.trim().length > 0),
});

describe("DEPLOY-P11 inputs are validated exactly", () => {
  it("the slug list equals the catalogue (launch + stretch)", () => {
    const c = readCatalogue(ROOT);
    expect([...TALE_SLUGS].sort()).toEqual([...c.launch, ...c.stretch].sort());
  });

  it("a valid waitlist body returns 200 and inserts one row", async () => {
    await fc.assert(fc.asyncProperty(validWaitlist, async (body) => {
      const t = createFakeTarget();
      const r = await handleSubmitWaitlist(t, "k", body);
      expect(r.status).toBe(200);
      expect(r.body).toEqual({ ok: true });
      expect(t.rows.waitlist).toHaveLength(1);
      expect(Object.keys(t.rows.waitlist[0]!).sort()).toEqual(["created_at", "email", "institution", "tier"]);
    }));
  });

  it("a valid mistake report returns 200 and inserts one row", async () => {
    await fc.assert(fc.asyncProperty(validReport, async (body) => {
      const t = createFakeTarget();
      const r = await handleSubmitMistakeReport(t, "k", body);
      expect(r.status).toBe(200);
      expect(t.rows.mistake_reports).toHaveLength(1);
      expect(Object.keys(t.rows.mistake_reports[0]!).sort()).toEqual(["beat", "created_at", "note", "source_page", "tale", "type"]);
    }));
  });

  it("an unknown key, a missing key, a wrong type or an over-length field returns 400 and inserts nothing", async () => {
    const bad = (valid: fc.Arbitrary<Record<string, unknown>>) => valid.chain((b) => fc.oneof(
      fc.constant({ ...b, extra: "x" }),
      fc.constantFrom(...Object.keys(b)).map((k) => {
        const { [k]: _omit, ...rest } = b; return rest;
      }),
      fc.constantFrom(...Object.keys(b)).map((k) => ({ ...b, [k]: { nested: 1 } })),
      fc.constantFrom(...Object.keys(b)).map((k) => ({ ...b, [k]: 12.5 })),
    ));
    const w = bad(validWaitlist as never);
    await fc.assert(fc.asyncProperty(w, async (body) => {
      // omitting the optional institution of a night-edition body is still valid; skip that case
      const isStillValid = (body as any).tier === "night-edition" && !("institution" in body) && Object.keys(body).length === 2 && typeof (body as any).email === "string";
      fc.pre(!isStillValid);
      const t = createFakeTarget();
      const r = await handleSubmitWaitlist(t, "k", body);
      expect(r.status).toBe(400);
      expect((r.body as any).error).toBe("invalid");
      expect(typeof (r.body as any).fields).toBe("object");
      expect(t.rows.waitlist).toHaveLength(0);
    }));
    const m = bad(validReport as never);
    await fc.assert(fc.asyncProperty(m, async (body) => {
      const t = createFakeTarget();
      const r = await handleSubmitMistakeReport(t, "k", body);
      expect(r.status).toBe(400);
      expect(t.rows.mistake_reports).toHaveLength(0);
    }));
  });

  it("over-length fields and out-of-range values are 400", async () => {
    const t = createFakeTarget({ limit: 1000 });
    const ok = { email: "a@b.com", tier: "night-edition" };
    const cases: unknown[] = [
      { ...ok, email: "a".repeat(250) + "@b.com" },
      { ...ok, email: "not-an-email" },
      { ...ok, tier: "free" },
      { ...ok, institution: "x".repeat(201) },
      { email: "a@b.com", tier: "course-licence" },
      { email: "a@b.com", tier: "course-licence", institution: "   " },
      null, "str", 5, [],
    ];
    for (const c of cases) expect((await handleSubmitWaitlist(t, "k", c)).status).toBe(400);
    const rep = { tale: "auta-dodo", beat: 1, sourcePage: "p1", type: "spelling", note: "n" };
    const rcases: unknown[] = [
      { ...rep, tale: "not-a-tale" }, { ...rep, beat: 0 }, { ...rep, beat: 1.5 }, { ...rep, beat: "1" },
      { ...rep, sourcePage: "x".repeat(61) }, { ...rep, type: "other" }, { ...rep, note: "" }, { ...rep, note: "x".repeat(1001) },
      { ...rep, __proto__x: 1 }, undefined,
    ];
    for (const c of rcases) expect((await handleSubmitMistakeReport(t, "k", c)).status).toBe(400);
    expect(t.rows.waitlist).toHaveLength(0);
    expect(t.rows.mistake_reports).toHaveLength(0);
  });

  it("400 fields name the failing keys", async () => {
    const r = await handleSubmitWaitlist(createFakeTarget(), "k", { email: "bad", tier: "night-edition", extra: 1 });
    expect(Object.keys((r.body as any).fields).sort()).toEqual(["email", "extra"]);
  });

  it("a store failure is 500 { error: 'server' } with no detail", async () => {
    const t = createFakeTarget({ storeFails: true });
    const r = await handleSubmitWaitlist(t, "k", { email: "a@b.com", tier: "night-edition" });
    expect(r.status).toBe(500);
    expect(r.body).toEqual({ error: "server" });
  });
});

describe("DEPLOY-P13 exactly two writes, nothing read while reading a tale", () => {
  it("src/server exposes exactly submitWaitlist and submitMistakeReport as server functions", () => {
    const src = fs.readFileSync(path.join(ROOT, "src/server/functions.ts"), "utf8");
    const names = [...src.matchAll(/export const (\w+)\s*=\s*createServerFn/g)].map((m) => m[1]);
    expect(names.sort()).toEqual(["submitMistakeReport", "submitWaitlist"]);
    expect([...src.matchAll(/createServerFn\(\{\s*method:\s*"(\w+)"/g)].map((m) => m[1])).toEqual(["POST", "POST"]);
  });
  // Conductor ruling B-1 (docs/decisions.md D37, not an owner decision: the owner confirms or reverts it at S10): the tale landing page
  // /tales/:slug may carry the compact waitlist form,
  // so the pin covers the reader (src/stage) and the reading route (src/routes/tales/$slug/read), and follows relative imports.
  const SERVER_CALL = /submitWaitlist|submitMistakeReport|src\/server|\.\.\/server|\/server\/functions|waitlist-send|waitlistSend/;
  const exts = [".ts", ".tsx", ".js", ".jsx", ".mjs", ""];
  const resolveImport = (from: string, spec: string): string | null => {
    const base = path.resolve(path.dirname(from), spec);
    for (const e of exts) for (const c of [base + e, path.join(base, "index.ts"), path.join(base, "index.tsx"), path.join(base, "index.js")]) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
    }
    return null;
  };
  const walk = (abs: string): string[] => fs.statSync(abs).isDirectory() ? fs.readdirSync(abs).flatMap((n) => walk(path.join(abs, n))) : [abs];
  /** Files reachable from the entries by relative imports, plus the entries themselves. */
  const closure = (entries: string[]): string[] => {
    const seen = new Set<string>();
    const queue = entries.filter((f) => /\.(tsx?|jsx?|mjs)$/.test(f));
    while (queue.length) {
      const f = queue.pop()!;
      if (seen.has(f)) continue;
      seen.add(f);
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']*)["']/g)) {
        const r = resolveImport(f, m[1] ?? "");
        if (r && /\.(tsx?|jsx?|mjs)$/.test(r)) queue.push(r);
      }
    }
    return [...seen];
  };
  const serverHits = (entries: string[]) => closure(entries).filter((f) => SERVER_CALL.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));

  it("no reader route or stage file calls a server function, directly or through an import (DEPLOY-R7.7)", () => {
    const entries = ["src/stage", "src/routes/tales/$slug/read"].flatMap((d) => walk(path.join(ROOT, d)));
    expect(entries.length).toBeGreaterThan(5);
    expect(serverHits(entries)).toEqual([]);
  });
  it("the walker follows a wrapper: a file that imports a file that calls submitWaitlist is a hit", () => {
    const dir = fs.mkdtempSync(path.join(ROOT, "node_modules", ".r77-"));
    try {
      fs.writeFileSync(path.join(dir, "wrapper.ts"), 'import { submitWaitlist } from "../../src/server/functions";\nexport const send = submitWaitlist;\n');
      fs.writeFileSync(path.join(dir, "route.tsx"), 'import { send } from "./wrapper";\nexport const x = send;\n');
      expect(serverHits([path.join(dir, "route.tsx")]).length).toBeGreaterThan(0);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
