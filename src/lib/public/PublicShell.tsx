import type { ReactNode } from "react";

/** Header and main landmark shared by /judges, /sources and /pricing. Same soot and lamp language as the shelf. */
export function PublicShell({ page, title, lede, children }: { page: "judges" | "sources" | "pricing"; title: string; lede: string; children: ReactNode }) {
  return (
    <div className="pub" data-page={page}>
      <header className="pub-head">
        <a className="pub-brand" href="/shelf">Tatsuniya</a>
        <nav aria-label="Pages" className="pub-nav">
          <a className="pub-pill" href="/shelf">Shelf</a>
          <a className="pub-pill" href="/sources" aria-current={page === "sources" ? "page" : undefined}>Sources</a>
          <a className="pub-pill" href="/pricing" aria-current={page === "pricing" ? "page" : undefined}>Pricing</a>
        </nav>
      </header>
      <main className="pub-main">
        <h1>{title}</h1>
        <p className="pub-lede">{lede}</p>
        {children}
      </main>
    </div>
  );
}
