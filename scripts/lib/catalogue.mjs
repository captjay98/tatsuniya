// Launch catalogue (owner decision D22, 18 Nov 2026): seven launch tales in build order, three stretch tales.
// corpus/candidates.json `launch` is the data; this file is the expectation that the data is checked against.
import fs from "node:fs";
import path from "node:path";

export const LAUNCH_ORDER = ["auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town"];
export const STRETCH_ORDER = ["goat-hyena", "gizo-hyena-cubs", "gizo-lion"];
export const FREE_TIER = ["auta-dodo", "gizo-greedy-birds", "lion-leopard"];

export function readCatalogue(root) {
  const list = JSON.parse(fs.readFileSync(path.join(root, "corpus/candidates.json"), "utf8"));
  const locked = list.filter((c) => c.launch === "locked").map((c) => c.id);
  const stretch = list.filter((c) => c.launch === "stretch").map((c) => c.id);
  const same = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
  if (!same(locked, LAUNCH_ORDER) || !same(stretch, STRETCH_ORDER)) {
    throw new Error(`corpus/candidates.json launch values differ from D22: locked ${locked.join(",")}; stretch ${stretch.join(",")}`);
  }
  return { launch: [...LAUNCH_ORDER], stretch: [...STRETCH_ORDER] };
}

/** "locked" (launch tale), "stretch", or "none". Does not throw if the file is missing. */
export function launchStatus(root, id) {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(root, "corpus/candidates.json"), "utf8")).find((x) => x.id === id);
    return c?.launch === "locked" || c?.launch === "stretch" ? c.launch : "none";
  } catch { return "none"; }
}
