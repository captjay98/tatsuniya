// The built marketing routes, read from the route pin in docs/interfaces.md section 6 (iface:marketing-routes).
// Routes still waiting on a task are returned in `pending`, so a spec can say which it did not visit (TE-5).
import fs from "node:fs";
import path from "node:path";

export interface RouteRow { url: string; status: string }

export function marketingRoutes(): { built: string[]; pending: RouteRow[] } {
  const iface = fs.readFileSync(path.resolve("docs/interfaces.md"), "utf8");
  const block = iface.split("<!-- iface:marketing-routes -->")[1]?.split("```")[1] ?? "";
  const rows = block
    .split("\n")
    .map((l) => l.match(/^(\S.*?)\s{2,}((?:src|public)\/\S+)\s+\S+\s+(?:shell cache|pack cache)\s+(built|task \d+\.\d+)/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => ({ url: m[1]!.trim(), status: m[3]! }));
  // A routed page with a param is visited at every slug in the compiled index (PR-9); the 404 route has no path of its own.
  const slugs = (JSON.parse(fs.readFileSync(path.resolve("public/data/tales/index.json"), "utf8")) as { tales: { id: string }[] }).tales.map((t) => t.id);
  const visit = (u: string) => (u === "/tales/:slug" ? slugs.map((s) => `/tales/${s}`) : [u]);
  return {
    built: rows.filter((r) => r.status === "built" && r.url !== "404").flatMap((r) => visit(r.url)),
    pending: rows.filter((r) => r.status !== "built"),
  };
}
