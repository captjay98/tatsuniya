import { useEffect, useRef, useState, type FormEvent } from "react";
import { FORM_MESSAGES, buildWaitlistInput, type FormState, type Tier, type WaitlistSend } from "./waitlist-messages";
// The schema library (zod) loads on the first submit, not with the page (review B-1 of marketing-site 6.x).
const loadSubmit = () => import("./waitlist-form").then((m) => m.submitWaitlistForm);

export interface WaitlistFormProps {
  tier: Tier;
  send: WaitlistSend;
  /** For tests and for server rendering of a known state. */
  initial?: { values: { email: string; institution: string }; state: FormState };
  /** MKT 3.2: email only, for the home page and footers. Night Edition only; same schema, same send function. */
  compact?: boolean;
}

const COPY: Record<Tier, { title: string; button: string; lead: string }> = {
  "night-edition": { title: "Join the Night Edition waitlist", button: "Join the waitlist", lead: "An email is all we ask for." },
  "course-licence": { title: "Ask about a Course Licence", button: "Send the inquiry", lead: "For a university or a department. Tell us the institution." },
};

/** One form of /pricing (docs/ui/screens.md S15). Typed values are state of this component and are never cleared on a failure. */
export function WaitlistForm({ tier: tierProp, send, initial, compact = false }: WaitlistFormProps) {
  const tier: Tier = compact ? "night-edition" : tierProp;
  const [values, setValues] = useState(initial?.values ?? { email: "", institution: "" });
  const [state, setState] = useState<FormState>(initial?.state ?? { kind: "idle" });
  const id = compact ? "waitlist-compact" : `waitlist-${tier}`;
  const fields = state.kind === "invalid" ? state.fields : {};
  const busy = state.kind === "sending";
  // SF-1: until the script attaches, the submit is disabled, so a visitor cannot send the form natively. The form is POST
  // in any case, so even a native submit would carry the email in the body, never in the URL.
  const [hydrated, setHydrated] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const institutionRef = useRef<HTMLInputElement>(null);
  // SF-6: text typed before the script attached lives only in the DOM; copy it into state so React does not wipe it.
  useEffect(() => {
    const email = emailRef.current?.value ?? "", institution = institutionRef.current?.value ?? "";
    if (email || institution) setValues((v) => ({ email: email || v.email, institution: institution || v.institution }));
    setHydrated(true);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setState({ kind: "sending" });
    const online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
    let next: FormState;
    try {
      const submitWaitlistForm = await loadSubmit();
      next = await submitWaitlistForm(send, buildWaitlistInput(tier, values), online);
    } catch {
      next = { kind: "offline" }; // the validation chunk could not load: the visitor is offline or the network failed
    }
    setState(next);
    if (next.kind === "success") setValues({ email: "", institution: "" });
  }

  const message = state.kind === "invalid" && fields.form ? fields.form : FORM_MESSAGES[state.kind];

  return (
    <form id={id} className="pub-form" method="post" noValidate onSubmit={(e) => void onSubmit(e)} data-state={state.kind}>
      {compact ? <h2 className="pub-form-title">{COPY[tier].title}</h2> : <h3>{COPY[tier].title}</h3>}
      <p className="pub-muted">{COPY[tier].lead}</p>
      {compact && <p className="pub-muted">We keep your email, the edition you asked about and the date you sent it, and nothing else. Nothing is charged. No price is set yet.</p>}
      <div className="pub-field">
        <label htmlFor={`${id}-email`}>Email</label>
        <input
          id={`${id}-email`} ref={emailRef} name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} required
          value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })}
          aria-invalid={fields.email ? "true" : undefined} aria-describedby={fields.email ? `${id}-email-err` : undefined}
        />
        {fields.email && <p id={`${id}-email-err`} className="pub-err">Error: {fields.email}</p>}
      </div>
      {tier === "course-licence" && (
        <div className="pub-field">
          <label htmlFor={`${id}-institution`}>Institution</label>
          <input
            id={`${id}-institution`} ref={institutionRef} name="institution" type="text" autoComplete="organization" maxLength={200} required
            value={values.institution} onChange={(e) => setValues({ ...values, institution: e.target.value })}
            aria-invalid={fields.institution ? "true" : undefined} aria-describedby={fields.institution ? `${id}-institution-err` : undefined}
          />
          {fields.institution && <p id={`${id}-institution-err`} className="pub-err">Error: {fields.institution}</p>}
        </div>
      )}
      <button type="submit" className="pub-button" disabled={busy || !hydrated}>{busy ? "Sending…" : COPY[tier].button}</button>
      {!hydrated && <p className="pub-muted" data-nojs-note>The forms need JavaScript. Nothing is sent without it.</p>}
      <p className="pub-status" role="status" aria-live="polite">{message}</p>
    </form>
  );
}
