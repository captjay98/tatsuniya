import type { ReactNode } from "react";
import { FOOTER_LINKS, type NavKey, type ShellLink } from "./nav";
import { PageHead } from "./PageHead";
import type { WaitlistSend } from "../pricing/waitlist-messages";
import { WaitlistForm } from "../pricing/WaitlistForm";

// The form is in the first chunk; the schema library behind it loads on the first submit (review B-1).

export { NAV_LINKS, FOOTER_LINKS } from "./nav";
export type { NavKey, ShellLink } from "./nav";
export { PageHead } from "./PageHead";

function ShellItem({ link, current }: { link: ShellLink; current?: NavKey }) {
  if (!link.built) return <span className="mkt-link is-soon" data-soon={link.href}>{link.label} <span className="mkt-soon">(soon)</span></span>;
  return <a className="mkt-link" href={link.href} aria-current={current === link.key ? "page" : undefined}>{link.label}</a>;
}

/**
 * The shell of every marketing route, /sources and /judges included (MKT-R10.3): skip link, header, main, footer.
 * The footer carries the compact waitlist form when the page passes `send` (MKT-R7.2).
 * `head` replaces the shared head; only the home page passes one (owner ruling 27 Nov 2026, docs/spec-issues.md).
 */
export function MarketingLayout({ current, send, head, children }: { current?: NavKey; send?: WaitlistSend; head?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mkt" data-marketing data-head="own" data-page={head ? undefined : "inner"}>
      <a className="mkt-skip" href="#main">Skip to content</a>
      {head ?? <PageHead current={current} />}
      <main id="main" className="mkt-main">{children}</main>
      <MarketingFooter send={send} />
    </div>
  );
}

/** The marketing footer, also mounted on the tale pages until task 6.3 moves them into the layout (MKT-R7.2). */
export function MarketingFooter({ send }: { send?: WaitlistSend }) {
  return (
    <footer className="mkt-foot">
      {send && <WaitlistForm tier="night-edition" send={send} compact />}
      <p className="mkt-foot-links">{FOOTER_LINKS.map((l) => <ShellItem key={l.key} link={l} />)}</p>
      <p className="mkt-muted">The code is under the MIT licence. The 1913 and 1914 texts and scans are in the public domain.</p>
      <p className="mkt-muted">Plates are AI-assisted art. Hausa shown as Modern Boko draft until a named Hausa reader signs it.</p>
    </footer>
  );
}
