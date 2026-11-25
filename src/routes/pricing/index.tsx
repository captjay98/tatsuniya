import { createFileRoute } from "@tanstack/react-router";
import { seoHead, SEO_PAGES } from "../../lib/marketing/seo";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import { PricingPage } from "../../lib/pricing/PricingPage";
import { submitWaitlist } from "../../server/functions";
import type { WaitlistSend } from "../../lib/pricing/waitlist-form";

// Pricing and waitlist (docs/ui/screens.md S15, JUDGE 2.4). The one network write is the submitWaitlist server function.
// Its validator accepts any input and the handler runs the strict Zod schema, so the 400 body is ours (src/server/functions.ts).
const send: WaitlistSend = async (input) => (await submitWaitlist({ data: input })) as Awaited<ReturnType<WaitlistSend>>;

export const Route = createFileRoute("/pricing/")({
  component: () => <PricingPage send={send} />,
  head: () => seoHead(SEO_PAGES["/pricing"]!, undefined, "/pricing"),
});
