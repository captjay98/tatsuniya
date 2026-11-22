import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sources/")({
  component: Placeholder,
});

// Placeholder shell route (DEPLOY 2.1): About and sources arrive with the JUDGE spec.
function Placeholder() {
  return <main />;
}
