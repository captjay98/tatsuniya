// The marketing nav, in its own module so the shelf can use the night head without the waitlist form (shelf script budget).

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
