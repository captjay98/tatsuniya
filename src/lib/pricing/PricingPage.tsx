import { PublicShell } from "../public/PublicShell";
import { SHELF_ENTRIES, landingFor } from "../shelf-data";
import { NOTHING_CHARGED, TIERS } from "../../content/marketing/tiers";
import { WaitlistForm } from "./WaitlistForm";
import type { WaitlistSend } from "./waitlist-form";

const tier = (id: string) => TIERS.find((t) => t.id === id)!;

/** Pricing and waitlist (docs/ui/screens.md S15). No price, no checkout: two forms that send an email (JUDGE-R3).
 *  The tier sentences come from src/content/marketing/tiers.ts, the module the home page reads too (MKT 6.1, 6.5). */
export function PricingPage({ send }: { send: WaitlistSend }) {
  const free = SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.free);
  return (
    <PublicShell page="pricing" title="Pricing and waitlist" lede="Nothing is charged today. Tell us you are interested and we will write when there is something to buy.">
      <p className="pub-note" role="note"><strong>{NOTHING_CHARGED}</strong> There is no checkout, no payment and no price on this page. No price is set yet.</p>
      <p className="pub-muted" data-no-js-note>You can read this page without JavaScript. Sending a form needs JavaScript and a connection.</p>

      <section aria-labelledby="free">
        <h2 id="free">{tier("free").name}</h2>
        <p>{tier("free").includes}</p>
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
        <h2 id="night">{tier("night-edition").name}</h2>
        <p>{tier("night-edition").includes}</p>
        <WaitlistForm tier="night-edition" send={send} />
      </section>

      <section aria-labelledby="course">
        <h2 id="course">{tier("course-licence").name}</h2>
        <p>{tier("course-licence").includes}</p>
        <WaitlistForm tier="course-licence" send={send} />
      </section>

      <p className="pub-muted">We keep the email, the tier and, for a Course Licence, the institution you type. Nothing else. See <a href="/sources#privacy">Sources and privacy</a>.</p>
    </PublicShell>
  );
}
