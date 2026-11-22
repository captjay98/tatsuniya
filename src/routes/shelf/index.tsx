import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/shelf/")({
  component: Placeholder,
});

// Placeholder shell route (DEPLOY 2.1): the Edition Shelf arrives with the LIB spec.
function Placeholder() {
  return <main />;
}
