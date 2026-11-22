import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/judges/")({
  component: Placeholder,
});

// Placeholder shell route (DEPLOY 2.1): the 90-second path arrives with the JUDGE spec.
function Placeholder() {
  return <main />;
}
