// Mistake-report outbox. PACK 4.2. Requirements PACK-R5.3 to PACK-R5.6. Property PACK-P10.
// A pure reducer over `tatsuniya.reports.v2` (docs/interfaces.md section 8). It never touches the network, the clock or storage:
// the caller passes `now` (ms) in every event, runs each `send` effect, feeds the answer back as an event, and writes
// `state.entries` to the store after each step. One entry is in flight at a time, so an entry has at most one successful send.
import { OutboxSchema, type Outbox } from "./storage";
import { REPORT_MESSAGES, REPORT_TYPES, type ReportBody, type ReportType } from "./report";

/** After a 429 nothing is sent for this long (PACK-R5.4: at most once per minute). */
export const TOO_MANY_HOLD_MS = 60_000;
/** A network error waits this long before the timer retries; `online` retries at once. */
export const NETWORK_RETRY_MS = 15_000;

export type OutboxStatus = "idle" | "sent" | "queued" | "tooMany" | "rejected";

export interface OutboxState {
  entries: Outbox[];
  /** The head entry has been handed to the network and no answer has come back. */
  sending: boolean;
  /** No send before this time (ms); set by a 429. */
  holdUntil: number;
  status: OutboxStatus;
  message: string;
}

export type OutboxEvent =
  | { type: "submit"; now: number; report: ReportBody }
  | { type: "online" | "tick" | "ok" | "tooMany" | "rejected" | "networkError"; now: number };

export interface OutboxEffect { type: "send"; report: ReportBody }

export const emptyOutbox = (): OutboxState => ({ entries: [], sending: false, holdUntil: 0, status: "idle", message: "" });

/** Start from the stored list. A malformed record is dropped (LIB-R4.3). */
export function loadOutbox(raw: unknown, now = 0): OutboxState {
  const list = Array.isArray(raw) ? raw : [];
  const entries: Outbox[] = [];
  for (const r of list) {
    const p = OutboxSchema.safeParse(r);
    if (p.success && (REPORT_TYPES as readonly string[]).includes(p.data.type)) entries.push(p.data);
  }
  // S-4: a wait that was running when the page closed is still running (the head's `nextAt`), so a reload cannot skip it.
  const next = entries[0]?.nextAt === undefined ? 0 : Date.parse(entries[0].nextAt);
  return { ...emptyOutbox(), entries, holdUntil: Number.isFinite(next) && next > now ? next : 0 };
}

const iso = (ms: number): string => new Date(ms).toISOString();

/** Exactly the five fields, nothing else (PACK-R5.6). */
const bodyOf = (e: Outbox): ReportBody => ({ tale: e.tale, beat: e.beat, sourcePage: e.sourcePage, type: e.type as ReportType, note: e.note });

function trySend(s: OutboxState, now: number, respectNextAt: boolean): { state: OutboxState; effects: OutboxEffect[] } {
  const head = s.entries[0];
  if (!head || s.sending || now < s.holdUntil) return { state: s, effects: [] };
  if (respectNextAt && head.nextAt !== undefined && Date.parse(head.nextAt) > now) return { state: s, effects: [] };
  return { state: { ...s, sending: true }, effects: [{ type: "send", report: bodyOf(head) }] };
}

const patchHead = (s: OutboxState, patch: Partial<Outbox>): Outbox[] => s.entries.map((e, i) => (i === 0 ? { ...e, ...patch } : e));

/** One step. Answers (`ok`, `tooMany`, `rejected`, `networkError`) count only while a send is in flight. */
export function outboxStep(s: OutboxState, ev: OutboxEvent): { state: OutboxState; effects: OutboxEffect[] } {
  switch (ev.type) {
    case "submit": {
      const entry: Outbox = { ...ev.report, ts: iso(ev.now) };
      return trySend({ ...s, entries: [...s.entries, entry] }, ev.now, false);
    }
    case "online":
      return trySend(s, ev.now, false);
    case "tick":
      return trySend(s, ev.now, true);
    case "ok":
      if (!s.sending) return { state: s, effects: [] };
      return trySend({ ...s, entries: s.entries.slice(1), sending: false, status: "sent", message: REPORT_MESSAGES.sent }, ev.now, true);
    case "rejected":
      if (!s.sending) return { state: s, effects: [] };
      return trySend({ ...s, entries: s.entries.slice(1), sending: false, status: "rejected", message: REPORT_MESSAGES.rejected }, ev.now, true);
    case "tooMany": {
      if (!s.sending) return { state: s, effects: [] };
      const until = ev.now + TOO_MANY_HOLD_MS;
      const attempts = (s.entries[0]?.attempts ?? 0) + 1;
      return { state: { ...s, entries: patchHead(s, { attempts, nextAt: iso(until) }), sending: false, holdUntil: until, status: "tooMany", message: REPORT_MESSAGES.tooMany }, effects: [] };
    }
    case "networkError": {
      if (!s.sending) return { state: s, effects: [] };
      const attempts = (s.entries[0]?.attempts ?? 0) + 1;
      return { state: { ...s, entries: patchHead(s, { attempts, nextAt: iso(ev.now + NETWORK_RETRY_MS) }), sending: false, status: "queued", message: REPORT_MESSAGES.queued }, effects: [] };
    }
  }
}
