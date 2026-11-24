import { PublicShell } from "../public/PublicShell";
import { SHELF_ENTRIES, landingFor } from "../shelf-data";
import { WaitlistForm } from "./WaitlistForm";
import type { WaitlistSend } from "./waitlist-form";

/** Pricing and waitlist (docs/ui/screens.md S15). No price, no checkout: two forms that send an email (JUDGE-R3). */
export function PricingPage({ send }: { send: WaitlistSend }) {
  const free = SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.free);
  return (
    <PublicShell page="pricing" title="Pricing and waitlist" lede="Nothing is charged today. Tell us you are interested and we will write when there is something to buy.">
      <p className="pub-note" role="note"><strong>Nothing is charged.</strong> There is no checkout, no payment and no price on this page.</p>

      <section aria-labelledby="free">
        <h2 id="free">Free</h2>
        <p>These tales are free to read, with no account. A tale marked Coming is not ready to read yet.</p>
        <ul className="pub-cards" aria-label="Free tales">
          {free.map((e) => {
            const read = landingFor(e.slug)?.readHref ?? null;
            return (
              <li key={e.slug} className="pub-card" data-free-tale={e.slug}>
                <h3>{e.title.en}</h3>
                {read ? <a className="pub-button" href={read}>Read</a> : <p className="pub-muted">Coming</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="night">
        <h2 id="night">Night Edition</h2>
        <p>The seven-tale offline bundle. Seven tales, with more to come: tales shown as Coming on the shelf arrive as updates if they are built.</p>
        <WaitlistForm tier="night-edition" send={send} />
      </section>

      <section aria-labelledby="course">
        <h2 id="course">Course Licence</h2>
        <p>For a university or a department that wants to teach with the tales, the printed packet and the scans side by side. This is an inquiry, not an order.</p>
        <WaitlistForm tier="course-licence" send={send} />
      </section>

      <p className="pub-muted">We keep the email, the tier and, for a Course Licence, the institution you type. Nothing else. See <a href="/sources#privacy">Sources and privacy</a>.</p>
    </PublicShell>
  );
}
