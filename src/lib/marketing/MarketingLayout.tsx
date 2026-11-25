import type { ReactNode } from "react";
import type { WaitlistSend } from "../pricing/waitlist-messages";
import { WaitlistForm } from "../pricing/WaitlistForm";
import { ArewaSigil } from "./ArewaSigil";

// The form is in the first chunk; the schema library behind it loads on the first submit (review B-1).

export type NavKey = "tales" | "how" | "pricing" | "faq" | "sources" | "press";
export type ShellLink = { key: NavKey; label: string; href: string; built: boolean };

// `built` is true once the route file exists (docs/interfaces.md section 6, iface:marketing-routes). An unbuilt route is shown
// as text, never as a link: the prerender crawler fails the build on a dead link, and a visitor should not meet a 404.
// tests/unit/MarketingLayoutTest.ts checks each flag against the route file on disk.

/** The five header links (design.md, MarketingLayout). The library lives at /shelf (D18). Never /judges (MKT-R10.2). */
export const NAV_LINKS: readonly ShellLink[] = [
  { key: "tales", label: "Tales", href: "/shelf", built: true },
  { key: "how", label: "How it's made", href: "/how-its-made", built: true }, // marketing-site task 6.4
  { key: "pricing", label: "Pricing", href: "/pricing", built: true },
  { key: "faq", label: "FAQ", href: "/faq", built: true }, // marketing-site task 6.6
  { key: "sources", label: "Sources", href: "/sources", built: true },
];

/** The footer's page links. */
export const FOOTER_LINKS: readonly ShellLink[] = [
  { key: "sources", label: "Sources", href: "/sources", built: true },
  { key: "press", label: "Press", href: "/press", built: true }, // marketing-site task 6.7
];

function ShellItem({ link, current }: { link: ShellLink; current?: NavKey }) {
  if (!link.built) return <span className="mkt-link is-soon" data-soon={link.href}>{link.label} <span className="mkt-soon">(soon)</span></span>;
  return <a className="mkt-link" href={link.href} aria-current={current === link.key ? "page" : undefined}>{link.label}</a>;
}

/**
 * The shell of every marketing route, /sources and /judges included (MKT-R10.3): skip link, header, main, footer.
 * The footer carries the compact waitlist form when the page passes `send` (MKT-R7.2).
 */
export function MarketingLayout({ current, send, children }: { current?: NavKey; send?: WaitlistSend; children?: ReactNode }) {
  return (
    <div className="mkt" data-marketing>
      <a className="mkt-skip" href="#main">Skip to content</a>
      <header className="mkt-head">
        <div className="mkt-head-inner">
          <a className="mkt-brand" href="/"><ArewaSigil />Tatsuniya</a>
          <nav aria-label="Pages" className="mkt-nav">
            {NAV_LINKS.map((l) => <ShellItem key={l.key} link={l} current={current} />)}
          </nav>
          <a className="mkt-button" href="/shelf">Read free</a>
        </div>
      </header>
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
