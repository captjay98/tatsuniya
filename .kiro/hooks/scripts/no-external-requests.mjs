import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * no-external-requests (PreToolUse, src/ and public/). The reader makes no request that leaves its own origin
 * and loads no third-party font, script, stylesheet or image at runtime (docs/product-and-architecture-plan.md,
 * steering tech-and-budgets). Outbound <a href> links are navigation, not requests, and stay allowed.
 * The server-side TTS adapter under src/server/ may name the configured provider host (generativelanguage.googleapis.com or api.spitch.app).
 */
import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";
import { findExternalRequests } from "../../../scripts/lib/external-requests.mjs";

const HOOK = "no-external-requests";

function violations(text, target) {
  return findExternalRequests(text, { target }).map((v) => ({ id: `${v.kind}:${v.url}`, msg: v.message }));
}

guardText(HOOK, SCOPES[HOOK], violations);
