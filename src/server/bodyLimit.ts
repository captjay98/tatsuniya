// DEPLOY 4.3, carried SF-C. A server-function POST over the cap is answered 413 before the body is read.
// Missing Content-Length (chunked) is refused with 411, so the cap cannot be skipped.
export const MAX_BODY_BYTES = 8192;

const json = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export function oversizeResponse(request: Request): Response | null {
  if (request.method !== "POST") return null;
  if (!new URL(request.url).pathname.startsWith("/_serverFn")) return null;
  const raw = request.headers.get("content-length");
  if (raw === null) return json(411, "length_required");
  const n = /^\d{1,15}$/.test(raw) ? Number(raw) : Number.NaN;
  if (Number.isFinite(n) && n <= MAX_BODY_BYTES) return null;
  return json(413, "too_large");
}
