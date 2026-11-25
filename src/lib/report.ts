// Mistake report, client side. PACK 4.1. Requirements PACK-R5.1, PACK-R5.2, PACK-R5.6. Properties PACK-P9, PACK-P11.
// Body shape: docs/interfaces.md section 6 (the mistake-report server function). The outbox is `outbox.ts` (task 4.2).
// The form collects five fields and nothing else: no address, no cookie, no user agent.

/** The closed list of report types (TATSU-SI-8). */
export const REPORT_TYPES = ["spelling", "meaning", "audio", "hotspot", "content"] as const;
export type ReportType = (typeof REPORT_TYPES)[number];
export const REPORT_NOTE_MAX = 1000;
export const REPORT_PAGE_MAX = 60;

export interface ReportBody { tale: string; beat: number; sourcePage: string; type: ReportType; note: string }

export type ReportValidation = { ok: true; body: ReportBody } | { ok: false; fields: Record<string, string> };

export const REPORT_MESSAGES = {
  sent: "Sent, thank you",
  queued: "Saved on this device; it will be sent when you are back online",
  tooMany: "Try again later",
  rejected: "The report was not accepted",
  invalid: "Please check the fields marked below",
} as const;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Check a form value. Unknown keys are dropped: the result has exactly the five fields. */
export function validateReport(input: unknown): ReportValidation {
  const r = isRecord(input) ? input : {};
  const fields: Record<string, string> = {};
  const tale = r["tale"];
  if (typeof tale !== "string" || !/^[a-z0-9][a-z0-9-]{0,59}$/.test(tale)) fields["tale"] = "The tale is missing.";
  const beat = r["beat"];
  if (typeof beat !== "number" || !Number.isInteger(beat) || beat < 1) fields["beat"] = "The beat number is missing.";
  const sourcePage = r["sourcePage"];
  if (typeof sourcePage !== "string") fields["sourcePage"] = "The source page is missing.";
  else if (sourcePage.length > REPORT_PAGE_MAX) fields["sourcePage"] = `The source page is at most ${REPORT_PAGE_MAX} characters.`;
  const type = r["type"];
  if (typeof type !== "string" || !(REPORT_TYPES as readonly string[]).includes(type)) fields["type"] = "Choose one of the five report types.";
  const note = r["note"];
  const trimmed = typeof note === "string" ? note.trim() : "";
  if (typeof note !== "string" || trimmed.length === 0) fields["note"] = "Tell us what is wrong (1 to 1000 characters).";
  else if (trimmed.length > REPORT_NOTE_MAX) fields["note"] = `Details are at most ${REPORT_NOTE_MAX} characters.`;
  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, body: { tale: tale as string, beat: beat as number, sourcePage: sourcePage as string, type: type as ReportType, note: trimmed } };
}

export type ReportOutcome =
  | { kind: "invalid"; message: string; fields: Record<string, string> }
  | { kind: "sent" | "queued" | "tooMany" | "rejected"; message: string };

/** What the transport answers: an HTTP status. A network error is a thrown error. */
export type ReportSend = (body: ReportBody) => Promise<{ status: number }>;

/** Classify a status the way docs/interfaces.md section 6 says: 200 sent, 400 dropped, 429 kept, 5xx or network kept. */
export function classifyStatus(status: number): "sent" | "rejected" | "tooMany" | "queued" {
  if (status >= 200 && status < 300) return "sent";
  if (status === 429) return "tooMany";
  if (status >= 500) return "queued";
  return "rejected";
}

/** Validate, then send once. Nothing is sent when the form is invalid. Never throws. */
export async function submitReportForm(input: unknown, send: ReportSend): Promise<ReportOutcome> {
  const v = validateReport(input);
  if (!v.ok) return { kind: "invalid", message: REPORT_MESSAGES.invalid, fields: v.fields };
  try {
    const kind = classifyStatus((await send(v.body)).status);
    return { kind, message: REPORT_MESSAGES[kind] };
  } catch {
    return { kind: "queued", message: REPORT_MESSAGES.queued };
  }
}
