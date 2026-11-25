import { createFileRoute } from "@tanstack/react-router";
import { seoHead } from "../../lib/marketing/seo";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import facts from "../../lib/judges/judge-facts.json";
import { JudgesPage } from "../../lib/judges/JudgesPage";

// The 90-second path (docs/ui/screens.md S13, JUDGE 2.1). Prerendered and unlinked. The facts are imported, so they are in the page
// HTML and in the shell cache: the summary works offline (review N-4). /judges is noindex (docs/interfaces.md 6.1).
export const Route = createFileRoute("/judges/")({
  component: () => <JudgesPage facts={facts} />,
  head: () => seoHead({ title: "Tatsuniya: the 90-second tour", description: "A 90-second tour of Tatsuniya for judges: the facts, each with its evidence.", noindex: true }, undefined, "/judges"),
});
