// JUDGE 2.4 (JUDGE-R3.2, R3.3, R3.6; JUDGE-P9, P11). Pure logic behind the two forms on /pricing.
// Validation is the server's own Zod schema (src/server/schemas.ts), so client and server accept the same set.
// The send function is injected: the route passes the submitWaitlist server function, tests pass a fake.
import { waitlistSchema } from "../../server/schemas";

export type Tier = "night-edition" | "course-licence";

export type WaitlistInput = { email: string; tier: Tier; institution?: string };

/** What the server function answers (docs/interfaces.md 6.2). A 429 may arrive as a thrown error with a status. */
export type WaitlistReply = { ok: true } | { error: "invalid"; fields?: Record<string, string> } | { error: "rate_limited" } | { error: "server" };
export type WaitlistSend = (input: WaitlistInput) => Promise<WaitlistReply>;

export type FormState =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success" }
  | { kind: "invalid"; fields: Record<string, string> }
  | { kind: "rate-limited" }
  | { kind: "offline" }
  | { kind: "error" };

/** One distinct, readable message per state (JUDGE-P13). `invalid` is a summary; each field carries its own message. */
export const FORM_MESSAGES = {
  idle: "",
  sending: "Sending…",
  success: "Thank you. You are on the list. Nothing has been charged.",
  invalid: "Check the highlighted fields.",
  "rate-limited": "Try again later",
  offline: "This form needs a connection. What you typed is kept; try again when you are online.",
  error: "Something went wrong on our side. What you typed is kept; try again in a moment.",
} as const satisfies Record<FormState["kind"], string>;

export type Validation = { ok: true; value: WaitlistInput } | { ok: false; fields: Record<string, string> };

const FIELD_TEXT: Record<string, string> = {
  email: "Enter a valid email address",
  institution: "Enter your institution",
  tier: "Choose a tier",
};

/** The same parse the server runs. */
export function validateWaitlist(input: unknown): Validation {
  const r = waitlistSchema.safeParse(input);
  if (r.success) return { ok: true, value: r.data as WaitlistInput };
  const fields: Record<string, string> = {};
  for (const issue of r.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in fields)) fields[key] = FIELD_TEXT[key] ?? "Check this field";
  }
  return { ok: false, fields };
}

/** Trims what the visitor typed. An empty institution is left out for the Night Edition. */
export function buildWaitlistInput(tier: Tier, raw: { email: string; institution?: string }): WaitlistInput {
  const email = raw.email.trim();
  const institution = (raw.institution ?? "").trim();
  if (tier === "course-licence") return { email, tier, institution };
  return { email, tier };
}

function statusOf(e: unknown): number | undefined {
  const o = e as { status?: unknown; response?: { status?: unknown }; statusCode?: unknown } | null;
  const s = o?.status ?? o?.statusCode ?? o?.response?.status;
  return typeof s === "number" ? s : undefined;
}

/** Validates, sends once, and maps every outcome to a FormState. It never throws. The typed values live in the caller and are not touched. */
export async function submitWaitlistForm(send: WaitlistSend, input: unknown, online: boolean): Promise<FormState> {
  const v = validateWaitlist(input);
  if (!v.ok) return { kind: "invalid", fields: v.fields };
  if (!online) return { kind: "offline" };
  try {
    const r = await send(v.value);
    if ("ok" in r && r.ok) return { kind: "success" };
    if ("error" in r) {
      if (r.error === "invalid") return { kind: "invalid", fields: r.fields && Object.keys(r.fields).length ? r.fields : { form: "Check the form" } };
      if (r.error === "rate_limited") return { kind: "rate-limited" };
    }
    return { kind: "error" };
  } catch (e) {
    const s = statusOf(e);
    if (s === 429) return { kind: "rate-limited" };
    if (s !== undefined && s >= 500) return { kind: "error" };
    if (e instanceof TypeError) return { kind: "offline" }; // fetch rejects with a TypeError when the network is gone
    return { kind: "error" };
  }
}
