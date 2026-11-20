// Pure helpers for scripts/fetch-scan.mjs. No network, no file access.
export const validArchiveId = (id) => typeof id === "string" && /^[A-Za-z0-9][A-Za-z0-9._]*$/.test(id);

export function scanUrl(id, leaf, width = 1400) {
  if (!validArchiveId(id)) throw new Error(`bad archive id: ${id}`);
  if (!Number.isInteger(leaf) || leaf < 0) throw new Error(`bad leaf: ${leaf}`);
  if (!Number.isInteger(width) || width < 400 || width > 3000) throw new Error(`bad width: ${width}`);
  return `https://archive.org/download/${id}/page/n${leaf}_w${width}.jpg`;
}

export function scanPath(id, leaf) {
  if (!validArchiveId(id)) throw new Error(`bad archive id: ${id}`);
  return `.cache/scans/${id}/leaf-${String(leaf).padStart(4, "0")}.jpg`;
}
