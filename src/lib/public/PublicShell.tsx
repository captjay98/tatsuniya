import type { ReactNode } from "react";
import { MarketingLayout, type NavKey } from "../marketing/MarketingLayout";
import type { WaitlistSend } from "../pricing/waitlist-form";

const CURRENT: Record<"judges" | "sources" | "pricing", NavKey | undefined> = { judges: undefined, sources: "sources", pricing: "pricing" };

/** /judges, /sources and /pricing in the marketing shell (MKT-R10.3): same header, skip link, footer and tokens. */
export function PublicShell({ page, title, lede, children, send }: { page: "judges" | "sources" | "pricing"; title: string; lede: string; children: ReactNode; send?: WaitlistSend }) {
  return (
    <div className="pub" data-page={page}>
      <MarketingLayout current={CURRENT[page]} send={send}>
        <div className="pub-main">
          <h1>{title}</h1>
          <p className="pub-lede">{lede}</p>
          {children}
        </div>
      </MarketingLayout>
    </div>
  );
}
