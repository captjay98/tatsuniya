// Shared by pricing.spec.ts and pricing-form-states.spec.ts (JUDGE 2.5, 3.2). The submitWaitlist server function answers in
// TanStack Start's serialised format ({"result": body}, header x-tss-serialized), read from a real 500 answer of the dev
// server, so a plain JSON body is not parsed and shows as "offline". Status 429 and 500 reach the client as thrown errors.
import type { Page, Route } from "@playwright/test";

const str = (s: string) => ({ t: 1, s });
const wire = (body: unknown) => JSON.stringify({ t: 10, i: 0, p: { k: ["result"], v: [body] }, o: 0 });

export const ANSWERS = {
  ok: { status: 200, body: wire({ t: 10, i: 1, p: { k: ["ok"], v: [{ t: 2, s: 2 }] }, o: 0 }) },
  rateLimited: { status: 429, body: wire({ t: 10, i: 1, p: { k: ["error"], v: [str("rate_limited")] }, o: 0 }) },
  server: { status: 500, body: wire({ t: 10, i: 1, p: { k: ["error"], v: [str("server")] }, o: 0 }) },
} as const;

export type Answer = (typeof ANSWERS)[keyof typeof ANSWERS];

export function fulfillWith(route: Route, a: Answer) {
  return route.fulfill({ status: a.status, contentType: "application/json", headers: { "x-tss-serialized": "true" }, body: a.body });
}

export async function mockWaitlist(page: Page, answer: Answer | ((n: number) => Answer)) {
  let n = 0;
  await page.route("**/_serverFn/**", (route) => fulfillWith(route, typeof answer === "function" ? answer(++n) : answer));
}
