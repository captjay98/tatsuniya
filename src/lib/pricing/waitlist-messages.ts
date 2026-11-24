// The parts of the waitlist logic that need no schema library: types, the state messages and the input trim. Split out of
// waitlist-form.ts (review B-1 of marketing-site 6.x) so the form can sit in the first chunk while zod loads on the first submit.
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

/** Trims what the visitor typed. An empty institution is left out for the Night Edition. */
export function buildWaitlistInput(tier: Tier, raw: { email: string; institution?: string }): WaitlistInput {
  const email = raw.email.trim();
  const institution = (raw.institution ?? "").trim();
  if (tier === "course-licence") return { email, tier, institution };
  return { email, tier };
}
