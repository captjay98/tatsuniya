// TATSU-R1.4, TATSU-R6.6, TATSU-P4 (task 1.5): the e2e check runs the same scanner as verify-tales and the hook.
import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
// plain JS module shared with scripts/verify-tales.mjs and the hook
import { scanTree } from "../../scripts/lib/external-requests.mjs";

test("src, public and mocks carry no outbound request (scripts/lib/external-requests.mjs)", () => {
  const r = scanTree(resolve("."), ["src", "public", "mocks"], { strict: true }) as { ok: boolean; faults: unknown[]; missing?: string[] };
  expect(r.missing ?? []).toEqual([]);
  expect(r.faults).toEqual([]);
});
