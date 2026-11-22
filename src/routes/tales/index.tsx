import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tales/")({
  component: Placeholder,
});

// Placeholder shell route (DEPLOY 2.1): the redirect to /shelf and the no-JS list arrive with the LIB spec.
function Placeholder() {
  return <main />;
}
