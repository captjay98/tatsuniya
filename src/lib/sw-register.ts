// Registers public/sw.js (LIB 3.2, docs/interfaces.md 7.1). Production builds only: in `vite dev` a worker would cache
// stale modules. Never throws: a browser without service workers, or a blocked registration, just means no offline shell.
export interface SwHost { serviceWorker?: { register(url: string, opts?: { scope?: string }): Promise<unknown> } }

export async function registerServiceWorker(nav: SwHost | undefined, production: boolean): Promise<boolean> {
  if (!production || !nav?.serviceWorker) return false;
  try {
    await nav.serviceWorker.register("/sw.js", { scope: "/" });
    return true;
  } catch {
    return false;
  }
}
