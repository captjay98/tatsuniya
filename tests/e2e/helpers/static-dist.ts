// Serves the built, prerendered output (dist/client) as plain files on a local port, the way Workers static assets would:
// a directory route answers with its index.html, an unknown path answers 404. Local only; nothing leaves the machine.
// MKT 7.5 and 7.8 use it so the numbers and the no-JavaScript reading come from the build, not from `vite dev`.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import type { AddressInfo } from "node:net";

// The snapshot taken by tests/e2e/global-setup.ts when Playwright runs; the live folder otherwise.
export const DIST_CLIENT = process.env.TATSU_DIST_SNAPSHOT ?? path.resolve("dist/client");

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2",
  ".opus": "audio/ogg", ".webm": "video/webm", ".txt": "text/plain", ".xml": "application/xml",
};

/** The file a URL path names inside dist/client, or null (also null for any path that climbs out of it). */
export function resolveDistFile(urlPath: string): string | null {
  let p: string;
  try { p = decodeURIComponent(urlPath.split("?")[0]!.split("#")[0]!); } catch { return null; }
  const abs = path.resolve(DIST_CLIENT, "." + p);
  if (abs !== DIST_CLIENT && !abs.startsWith(DIST_CLIENT + path.sep)) return null;
  for (const c of [abs, path.join(abs, "index.html")]) {
    try { if (fs.statSync(c).isFile()) return c; } catch { /* try the next candidate */ }
  }
  return null;
}

export async function serveDist(): Promise<{ url: string; close: () => Promise<void> }> {
  if (!fs.existsSync(path.join(DIST_CLIENT, "index.html"))) throw new Error("dist/client/index.html is missing: run `npm run build` first");
  const server = http.createServer((req, res) => {
    const file = resolveDistFile(req.url ?? "/");
    if (!file) {
      // As Workers static assets with not_found_handling "404-page": the prerendered 404.html, with status 404 (MKT 6.9).
      const page = path.join(DIST_CLIENT, "404.html");
      if (fs.existsSync(page)) { res.writeHead(404, { "content-type": TYPES[".html"]! }); fs.createReadStream(page).pipe(res); return; }
      res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); return;
    }
    const type = TYPES[path.extname(file)] ?? "application/octet-stream";
    // Cloudflare compresses text on the way out; so does this server, or the lab numbers would be worse than the host's.
    if (/(^text\/|json|xml|javascript|svg)/.test(type) && /\bgzip\b/.test(String(req.headers["accept-encoding"] ?? ""))) {
      res.writeHead(200, { "content-type": type, "content-encoding": "gzip", vary: "accept-encoding" });
      fs.createReadStream(file).pipe(zlib.createGzip()).pipe(res);
      return;
    }
    res.writeHead(200, { "content-type": type });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${port}`, close: () => new Promise<void>((r) => server.close(() => r())) };
}
