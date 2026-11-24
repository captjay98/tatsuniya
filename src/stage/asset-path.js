// Tale asset paths, served from the origin root. The mock's data uses "./art/..."; the compiled tales use "art/...".
// The reader lives at /tales/<slug>/read, so either form must become "/art/..." or the plate 404s.
// A root path, a blob: or data: URL, or any other scheme is left alone.
/** @param {string} p @returns {string} */
export function asset(p) {
  if (typeof p !== "string" || p === "") return p;
  if (p.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(p)) return p;
  return "/" + p.replace(/^\.\//, "");
}
