import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tales/$slug/")({
  component: Placeholder,
});

// Placeholder tale landing page (DEPLOY 2.1): prerendered per slug; title, source and content notes arrive with the LIB spec.
function Placeholder() {
  return <main />;
}
