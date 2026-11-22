// DeployTarget: docs/interfaces.md section 13. The only seam between the app and a host.
export type Table = "waitlist" | "mistake_reports";

export class StoreError extends Error {
  constructor(message = "store insert failed") {
    super(message);
    this.name = "StoreError";
  }
}

export interface DeployTarget {
  store: { insert(table: Table, row: Record<string, unknown>): Promise<void> };
  limiter: { check(key: string): Promise<{ allowed: boolean; retryAfterSec: number }> };
  env: { read(name: string): string | undefined };
}
