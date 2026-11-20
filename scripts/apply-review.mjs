#!/usr/bin/env node
// scripts/apply-review.mjs: writes the owner's recorded review decisions into the tale JSON `review` blocks.
//
//   REVIEW_AS_OWNER=1 node scripts/apply-review.mjs [--root <dir>] [--decisions review/decisions.json]
//                                                  [--tales-dir public/data/tales] [--date YYYY-MM-DD] [--dry-run]
//
// Only the owner can sign, so this REFUSES to run unless REVIEW_AS_OWNER=1 is set in the environment of
// his own shell. Honesty rules it enforces:
//   - reviewer is always "Jamal Ibrahim Umar"; the date is today's date unless --date is given;
//   - a tale becomes "reviewed" only when EVERY paragraph has a confirm and none is rejected;
//   - a tale becomes "complete" only when that holds AND the owner recorded an explicit `complete` decision;
//   - otherwise status stays as it was, needsNativeReview stays true, by/date stay null, and the counts
//     are written to review.partial (a record of progress, not a signature);
//   - a tale whose text changed since the board was built (hash mismatch) is skipped;
//   - the `ha` text is never changed here: a rejected paragraph is a content decision for the owner.
import { readFileSync, writeFileSync, existsSync, readdirSync, renameSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const REVIEWER = "Jamal Ibrahim Umar";

export const haSha = (beats) => createHash("sha256").update(beats.map((b) => String(b.ha ?? "").trim()).join("\n")).digest("hex");

export const assertOwner = (env = process.env) => {
  if (env.REVIEW_AS_OWNER !== "1") {
    throw new Error("apply-review refuses to run: only the owner can sign. Set REVIEW_AS_OWNER=1 in your own shell, e.g. `REVIEW_AS_OWNER=1 node scripts/apply-review.mjs`.");
  }
};

// Pure: returns { tale, outcome, message } for one tale and its decision record.
export const applyToTale = (tale, rec, { date }) => {
  const n = tale.beats.length;
  if (rec.haSha256 && rec.haSha256 !== haSha(tale.beats)) {
    return { tale, outcome: "stale", message: `${tale.slug}: text changed since the board was built (hash mismatch); skipped, rebuild the board and decide again` };
  }
  const beats = rec.beats || {};
  let confirmed = 0, rejected = 0;
  for (const b of tale.beats) {
    const d = beats[String(b.n)]?.decision;
    if (d === "confirm") confirmed++;
    else if (d === "reject") rejected++;
  }
  const pending = n - confirmed - rejected;
  const t = JSON.parse(JSON.stringify(tale));
  t.review = t.review || {};
  const all = n > 0 && confirmed === n;
  if (!all) {
    t.review.partial = { by: REVIEWER, date, confirmed, rejected, pending };
    return { tale: t, outcome: "draft", message: `${tale.slug}: not signed, still a Modern Boko draft (${confirmed} confirmed, ${rejected} rejected, ${pending} pending)` };
  }
  const status = rec.complete === true ? "complete" : "reviewed";
  t.review.status = status;
  t.status = status;
  t.review.by = REVIEWER;
  t.review.date = date;
  t.review.needsNativeReview = false;
  delete t.review.partial;
  return { tale: t, outcome: status, message: `${tale.slug}: ${status} by ${REVIEWER} on ${date}` };
};

export const applyReview = ({ root = DEFAULT_ROOT, decisionsPath, talesDir = "public/data/tales", date, dryRun = false } = {}) => {
  const dp = decisionsPath ? resolve(root, decisionsPath) : join(root, "review/decisions.json");
  if (!existsSync(dp)) throw new Error(`no decisions file at ${dp}: record your decisions first (node review/record.mjs ... or Export in the board)`);
  const dec = JSON.parse(readFileSync(dp, "utf8"));
  const dir = join(root, talesDir);
  const results = [];
  for (const [slug, rec] of Object.entries(dec.tales || {})) {
    if (!/^[a-z0-9-]+$/.test(slug)) { results.push({ slug, outcome: "skipped", message: `${slug}: bad slug` }); continue; }
    const file = join(dir, `${slug}.json`);
    if (!existsSync(file)) { results.push({ slug, outcome: "skipped", message: `${slug}: no tale file at ${file}` }); continue; }
    const r = applyToTale(JSON.parse(readFileSync(file, "utf8")), rec, { date });
    if (!dryRun && r.outcome !== "stale") {
      writeFileSync(file + ".tmp", JSON.stringify(r.tale, null, 2) + "\n");
      renameSync(file + ".tmp", file);
    }
    results.push({ slug, outcome: r.outcome, message: r.message });
  }
  return results;
};

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const val = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  try {
    assertOwner();
    const root = val("--root") ? resolve(val("--root")) : DEFAULT_ROOT;
    const date = val("--date") || new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("--date must be YYYY-MM-DD");
    const dryRun = args.includes("--dry-run");
    const res = applyReview({ root, decisionsPath: val("--decisions"), talesDir: val("--tales-dir") || "public/data/tales", date, dryRun });
    console.log(dryRun ? "DRY RUN (nothing written)" : "applied");
    for (const r of res) console.log(r.message);
    if (!res.length) console.log("no tale decisions found");
    console.log("next: node scripts/verify-tales.mjs <slug> and the tale-auditor; then you commit.");
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
