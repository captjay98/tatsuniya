import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/pricing/")({
  component: Placeholder,
});

// Placeholder shell route (DEPLOY 2.1): the pricing page and waitlist arrive with the JUDGE spec.
function Placeholder() {
  return <main />;
}
