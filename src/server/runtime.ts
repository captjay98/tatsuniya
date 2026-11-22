// The host registers its target and its limiter-key rule once (src/server/target/<name>.ts, DEPLOY 4.3).
// Nothing is registered by default: the server functions then answer 500 { error: "server" }.
import type { DeployTarget } from "./target/types";

export interface Runtime {
  target: DeployTarget;
  /** Limiter key from the request headers. Never stored or logged. */
  clientKey(headers: Headers): string | undefined;
}

let current: Runtime | null = null;

export function registerRuntime(r: Runtime | null): void {
  current = r;
}

export function getRuntime(): Runtime | null {
  return current;
}
