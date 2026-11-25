// Catalogue builder (CORP 3.3): corpus/candidates.json + corpus/launch.json + compiled tales -> index.json.
// Requirements CORP-R1.1 to CORP-R1.7. Properties CORP-P1, CORP-P2. Shape: docs/interfaces.md 1.2 (iface:tale-index).
// Pure and deterministic: no clock, no file access, keys in the order of the interface. Node only (imports compile-tale).
// The D22 names are checked by scripts/lib/catalogue.mjs (readCatalogue); this module checks the counts and that
// launch.json agrees with candidates.json, so it holds for any seven-and-three set.
import { roman } from "./compile-tale.js";
import { levelReplacesAge } from "./cleanup.js";
import { audioBadge, provenanceLabel, BADGE_PREVIEW } from "./tale-status.js";

export const LOCKED_COUNT = 7;
export const STRETCH_COUNT = 3;

const sameSet = (a, b) => a.length === b.length && new Set(a).size === a.length && b.every((x) => a.includes(x));

function sourceOfCandidate(c) {
  const s = String(c.source ?? "");
  if (/^Tremearne/.test(s)) return { collection: "tremearne-1913-1914", story: Number(/story (\d+)/.exec(s)?.[1]) };
  if (/^Rattray/.test(s)) return { collection: "rattray-1913", story: Number(/no\. (\d+)/.exec(s)?.[1]) };
  throw new Error(`${c.id}: cannot place source ${JSON.stringify(s)} in a collection (expected Tremearne or Rattray)`);
}

/**
 * @param {{
 *   candidates: any[],
 *   launch: { reviewOrder: string[], stretchOrder: string[], free: string[], tales: Record<string, { frightLevel?: string, title?: { ha?: string } }> },
 *   tales: Record<string, any>,
 *   packBytes?: Record<string, number>,
 *   release?: boolean,
 *   done?: string[],
 * }} input
 * `tales` holds the compiled tales by slug (a slug with no compiled file is absent); `packBytes` is the pack size of
 * each built tale (interfaces 7.2); `release: true` makes a locked tale with no compiled file an error (CORP-R1.7).
 * @returns {{ index: { schemaVersion: 2, tales: any[] }, missing: string[] }} `missing` lists locked slugs left out of a working build
 */
export function buildIndex({ candidates, launch, tales, packBytes = {}, release = false, done = [] }) {
  const doneSet = new Set(done);
  const locked = candidates.filter((c) => c.launch === "locked").map((c) => c.id);
  const stretch = candidates.filter((c) => c.launch === "stretch").map((c) => c.id);
  if (locked.length !== LOCKED_COUNT) throw new Error(`the locked set has ${locked.length} tale(s) (${locked.join(", ")}); it must be exactly ${LOCKED_COUNT}`);
  if (stretch.length !== STRETCH_COUNT) throw new Error(`the stretch set has ${stretch.length} tale(s) (${stretch.join(", ")}); it must be exactly ${STRETCH_COUNT}`);
  if (!sameSet(launch.reviewOrder ?? [], locked)) throw new Error(`launch.json reviewOrder (${(launch.reviewOrder ?? []).join(", ")}) is not the locked set of candidates.json (${locked.join(", ")})`);
  if (!sameSet(launch.stretchOrder ?? [], stretch)) throw new Error(`launch.json stretchOrder (${(launch.stretchOrder ?? []).join(", ")}) is not the stretch set of candidates.json (${stretch.join(", ")})`);
  for (const f of launch.free ?? []) if (!locked.includes(f)) throw new Error(`launch.json free names ${f}, which is not a locked tale`);
  for (const k of Object.keys(launch.tales ?? {})) if (!locked.includes(k) && !stretch.includes(k)) throw new Error(`launch.json tales names ${k}, which is neither locked nor stretch`);

  const byId = new Map(candidates.map((c) => [c.id, c]));
  const missing = [];
  const entries = [];
  const plan = [...launch.reviewOrder.map((id) => ["locked", id]), ...launch.stretchOrder.map((id) => ["stretch", id])];
  plan.forEach(([kind, id], i) => {
    const c = byId.get(id);
    const tale = tales[id];
    const lt = launch.tales[id];
    const { level, contentNotes } = levelReplacesAge(c, lt);
    const order = i + 1;
    // CORP 9.11: a stretch tale is a "Coming" entry with no Read pack until its checklist is done (`done` lists those slugs),
    // even when a compiled file already exists. It is never counted in the launch set.
    const comingStretch = kind === "stretch" && !doneSet.has(id);
    if (!tale || comingStretch) {
      if (kind === "locked") {
        if (release) throw new Error(`${id}: locked tale has no compiled file public/data/tales/${id}.json (CORP-R1.7); a launch tale is never replaced by a stub`);
        missing.push(id);
        return;
      }
      const src = sourceOfCandidate(c);
      if (!lt?.title?.ha) throw new Error(`${id}: launch.json tales.${id}.title.ha is missing`);
      entries.push({
        id, slug: id, number: src.story, roman: roman(src.story), night: c.night,
        title: { ha: lt.title.ha, en: c.title },
        source: { collection: src.collection, story: src.story },
        frightLevel: level, status: "retelling-draft", audioBadge: BADGE_PREVIEW, provenanceLabel: "Coming",
        launch: kind, order, free: false, minutes: c.minutes, contentNotes, packBytes: 0,
      });
      return;
    }
    if (tale.title?.en !== c.title) throw new Error(`${id}: title ${JSON.stringify(tale.title?.en)} differs from candidates.json ${JSON.stringify(c.title)}; the catalogue accepts no override`);
    if (tale.night !== c.night) throw new Error(`${id}: night ${tale.night} differs from candidates.json ${c.night}; the catalogue accepts no override`);
    if (tale.source?.story !== sourceOfCandidate(c).story) throw new Error(`${id}: source story ${tale.source?.story} differs from candidates.json (${sourceOfCandidate(c).story})`);
    if (tale.fright?.level !== level) throw new Error(`${id}: fright.level ${JSON.stringify(tale.fright?.level)} differs from launch.json ${JSON.stringify(level)}`);
    entries.push({
      id, slug: tale.slug ?? id, number: tale.number, roman: tale.roman, night: c.night,
      title: { ha: tale.title.ha, en: c.title },
      source: { collection: tale.source.collection, story: tale.source.story },
      frightLevel: level, status: tale.review?.status ?? tale.status,
      audioBadge: audioBadge(tale), provenanceLabel: provenanceLabel(tale),
      launch: kind, order, free: kind === "locked" && (launch.free ?? []).includes(id), minutes: c.minutes,
      contentNotes: [...(tale.contentNotes ?? [])], packBytes: packBytes[id] ?? 0,
    });
  });
  return { index: { schemaVersion: 2, tales: entries }, missing };
}
