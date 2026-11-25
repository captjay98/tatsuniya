// Mistake report, the glue. PACK 4.3. Requirements PACK-R5.3, PACK-R5.4, PACK-R5.7. Property PACK-P12.
// Form -> validateReport -> outbox reducer (outbox.ts) -> store (`tatsuniya.reports.v2`) -> send function.
// Storage, the send function, the online test and the clock are injected, so nothing here touches the network on its own.
import { REPORT_MESSAGES, classifyStatus, validateReport, type ReportBody, type ReportOutcome, type ReportSend } from "./report";
import { emptyOutbox, loadOutbox, outboxStep, type OutboxEvent, type OutboxState } from "./outbox";
import type { Outbox, Storage2 } from "./storage";

/** Said when the report could not be written to this device (the same "not saved" idea as the settings sheet, UI-13). */
export const NOT_SAVED_MESSAGE = "Not saved: this device could not keep the report. Try again when you are online";

export interface ReportClient {
  /** Validate, queue and (when online) send. Never throws. */
  submit(input: unknown): Promise<ReportOutcome>;
  /** Try the head of the queue now (on `online`, on a timer). Returns null when nothing was due. */
  flush(reason?: "online" | "tick"): Promise<ReportOutcome | null>;
}

export interface ReportClientOptions {
  storage: Storage2;
  send: ReportSend;
  online: () => boolean;
  now: () => number;
  /** A send that has not answered by then is a network error (S-2). Default 15 s. */
  timeoutMs?: number;
}

/** Said to the reader's note when a send never answered. */
export const SEND_TIMEOUT_MS = 15_000;

const sameReport = (a: { tale: string; beat: number; sourcePage: string; type: string; note: string }, b: ReportBody): boolean =>
  a.tale === b.tale && a.beat === b.beat && a.sourcePage === b.sourcePage && a.type === b.type && a.note === b.note;
const keyOf = (e: Outbox): string => JSON.stringify([e.ts, e.tale, e.beat, e.sourcePage, e.type, e.note]);

type Kind = "sent" | "queued" | "tooMany" | "rejected";

export function createReportClient(o: ReportClientOptions): ReportClient {
  let state: OutboxState = emptyOutbox();
  let loaded = false;
  let chain: Promise<unknown> = Promise.resolve();
  // One job at a time: two submits never interleave their reads and writes of the store.
  const serial = <T>(job: () => Promise<T>): Promise<T> => {
    const run = chain.then(job, job);
    chain = run.catch(() => undefined);
    return run;
  };

  async function load(): Promise<void> {
    if (loaded) return;
    loaded = true;
    const r = await o.storage.get("reports");
    state = loadOutbox(r.ok ? r.value : [], o.now());
    known = new Set(state.entries.map(keyOf));
  }

  /** Keys of the entries this client last read or wrote; anything else in the store belongs to another client (S-5). */
  let known = new Set<string>();

  /**
   * Merge on write (P10): an entry this client removed is removed, an entry it holds is written with its latest state, and an entry
   * another client added is kept. The read and the write are one `storage.update`, so two clients cannot overwrite each other.
   */
  async function save(): Promise<boolean> {
    const mine = new Map(state.entries.map((e) => [keyOf(e), e] as const));
    const removed = new Set([...known].filter((k) => !mine.has(k)));
    const r = await o.storage.update("reports", (cur) => {
      const out: Outbox[] = [];
      const seen = new Set<string>();
      for (const e of cur) {
        const k = keyOf(e);
        if (removed.has(k) || seen.has(k)) continue;
        seen.add(k);
        out.push(mine.get(k) ?? e);
      }
      for (const [k, e] of mine) if (!seen.has(k)) out.push(e);
      return out;
    });
    // `known` is what this client holds, not what the store holds: another client's entries are never "removed" by us.
    if (r.ok) known = new Set(mine.keys());
    return r.ok;
  }

  /** A send that never answers is cut off, so one hung request cannot block every later report (S-2). */
  function timedSend(report: ReportBody): Promise<{ status: number }> {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("send timed out")), o.timeoutMs ?? SEND_TIMEOUT_MS);
      o.send(report).then(
        (v) => { clearTimeout(t); resolve(v); },
        (e) => { clearTimeout(t); reject(e); },
      );
    });
  }

  /** Run one event, then every send effect it causes, feeding the answers back, until the machine is quiet. */
  async function drive(first: OutboxEvent, beforeSend?: () => Promise<void>): Promise<{ sentOne: boolean; lastKind: Kind | null; lastMessage: string }> {
    let step = outboxStep(state, first);
    state = step.state;
    // S-5: the entry is on the device before the first send starts, so a closed tab or a hung request loses nothing.
    if (beforeSend && step.effects[0]) await beforeSend();
    let lastKind: Kind | null = null;
    let lastMessage = "";
    let sentOne = false;
    for (let guard = 0; guard < 100; guard++) {
      const eff = step.effects[0];
      if (!eff) break;
      sentOne = true;
      let answer: "ok" | "tooMany" | "rejected" | "networkError";
      if (!o.online()) answer = "networkError";
      else {
        try {
          const k = classifyStatus((await timedSend(eff.report)).status);
          answer = k === "sent" ? "ok" : k === "queued" ? "networkError" : k;
        } catch {
          answer = "networkError";
        }
      }
      step = outboxStep(state, { type: answer, now: o.now() });
      state = step.state;
      lastKind = state.status === "idle" ? lastKind : (state.status as Kind);
      lastMessage = state.message;
    }
    return { sentOne, lastKind, lastMessage };
  }


  return {
    submit(input) {
      return serial(async () => {
        const v = validateReport(input);
        if (!v.ok) return { kind: "invalid", message: REPORT_MESSAGES.invalid, fields: v.fields };
        await load();
        // S-3: the same report already waiting (a second tap, or Send again after a 429) is not queued a second time.
        if (state.entries.some((e) => sameReport(e, v.body))) {
          if (o.now() < state.holdUntil) return { kind: "tooMany", message: REPORT_MESSAGES.tooMany };
          const again = await drive({ type: "online", now: o.now() });
          await save();
          const k = (again.lastKind ?? "queued") as Kind;
          return { kind: k, message: again.lastMessage || REPORT_MESSAGES[k] };
        }
        let wrote = true;
        const r = await drive({ type: "submit", now: o.now(), report: v.body }, async () => { wrote = await save(); });
        wrote = (await save()) && wrote;
        const kind = (r.lastKind ?? "queued") as Kind;
        // UI-13: a failed write is said out loud; a report that was sent or refused needs no copy on the device.
        if (kind === "queued" && !wrote) return { kind: "queued", message: NOT_SAVED_MESSAGE };
        return { kind, message: r.lastMessage || REPORT_MESSAGES[kind] };
      });
    },
    flush(reason = "online") {
      return serial(async () => {
        await load();
        if (state.entries.length === 0 || !o.online()) return null;
        // `online` retries at once; `tick` (the timer) waits for the entry's own nextAt.
        const r = await drive({ type: reason, now: o.now() });
        if (!r.sentOne) return null;
        await save();
        const kind = (r.lastKind ?? "queued") as Kind;
        return { kind, message: r.lastMessage || REPORT_MESSAGES[kind] };
      });
    },
  };
}

const statusOf = (e: unknown): number | undefined => {
  const x = e as { status?: unknown; statusCode?: unknown; response?: { status?: unknown } } | null;
  const s = x?.status ?? x?.statusCode ?? x?.response?.status;
  return typeof s === "number" ? s : undefined;
};

/**
 * Adapt a server-function call to a ReportSend. The function answers `{ ok: true }` or `{ error }`; TanStack Start throws on a
 * non-2xx status, so a thrown error is read for its status. Anything else, including a TypeError (no network), rejects and the
 * outbox keeps the report.
 */
export function sendViaServerFn(call: (body: ReportBody) => Promise<unknown>): ReportSend {
  return async (body) => {
    try {
      const r = (await call(body)) as { ok?: unknown; error?: unknown } | null;
      if (r && r.ok === true) return { status: 200 };
      if (r && r.error === "invalid") return { status: 400 };
      if (r && r.error === "rate_limited") return { status: 429 };
      return { status: 500 };
    } catch (e) {
      const s = statusOf(e);
      if (s !== undefined) return { status: s };
      throw e;
    }
  };
}
