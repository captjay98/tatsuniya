import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Blank,
});

// Blank root route: the scaffold has no content yet (DEPLOY 1.2).
function Blank() {
  return <main />;
}
