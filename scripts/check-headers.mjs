// DEPLOY 4.2, 4.4. node scripts/check-headers.mjs <url>             fetch sample paths from a deployed URL (GET only)
//                    node scripts/check-headers.mjs --file <_headers>  check a _headers file offline
//                    node scripts/check-headers.mjs --limits <dir>     per-file and file-count host limits (DEPLOY-R10.3)
// Exit 0 pass, 1 a check failed, 2 usage or read error.
import { readFileSync } from "node:fs";
import { SAMPLE_PATHS, checkSample, parseHeadersFile, resolveHeaders } from "./lib/headers.mjs";
import { HOST_LIMITS, checkHostLimits, listFiles } from "./lib/host-limits.mjs";

const args = process.argv.slice(2);
const usage = () => {
  console.error("usage: check-headers.mjs <url> | --file <_headers> | --limits <dir> [--per-file-bytes <n>]");
  process.exit(2);
};
const report = (problems, label) => {
  if (problems.length) {
    for (const p of problems) console.error(`FAIL ${p}`);
    process.exit(1);
  }
  console.log(`PASS ${label}`);
};

if (args.length === 0) usage();

if (args[0] === "--file") {
  if (!args[1]) usage();
  let text;
  try { text = readFileSync(args[1], "utf8"); } catch (e) { console.error(`cannot read ${args[1]}: ${e.code ?? e.message}`); process.exit(2); }
  const rules = parseHeadersFile(text);
  const problems = SAMPLE_PATHS.flatMap((path) => checkSample({ path, status: 200, headers: resolveHeaders(rules, path) }, { skipContentType: true }));
  report(problems, `${args[1]}: ${SAMPLE_PATHS.length} sample paths`);
} else if (args[0] === "--limits") {
  if (!args[1]) usage();
  const i = args.indexOf("--per-file-bytes");
  const limits = { ...HOST_LIMITS };
  if (i > 0) {
    const n = Number(args[i + 1]);
    if (!Number.isInteger(n) || n < 0) usage();
    limits.perFileBytes = n;
  }
  let files;
  try { files = listFiles(args[1]); } catch (e) { console.error(`cannot read ${args[1]}: ${e.code ?? e.message}`); process.exit(2); }
  report(checkHostLimits(files, limits), `${args[1]}: ${files.length} files within host limits`);
} else {
  let base;
  try { base = new URL(args[0]); } catch { usage(); }
  if (base.protocol !== "https:" && base.hostname !== "127.0.0.1" && base.hostname !== "localhost") usage();
  const problems = [];
  for (const path of SAMPLE_PATHS) {
    try {
      const res = await fetch(new URL(path, base), { redirect: "manual" });
      problems.push(...checkSample({ path, status: res.status, headers: Object.fromEntries(res.headers) }));
    } catch (e) {
      problems.push(`${path}: request failed (${e.message})`);
    }
  }
  report(problems, `${base.origin}: ${SAMPLE_PATHS.length} sample paths`);
}
