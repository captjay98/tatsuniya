import { createFileRoute } from "@tanstack/react-router";

// Client-only: the server never renders the stage (READ-R1.5). The reader island arrives with the READ spec.
export const Route = createFileRoute("/tales/$slug/read/")({
  ssr: false,
  component: Placeholder,
});

function Placeholder() {
  return <main />;
}
