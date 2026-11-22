// DEPLOY 1.1 / 1.5. Usage: node scripts/check-pins.mjs [--root <dir>] [--now YYYY-MM-DD]
// Exit: 0 pins exact and fresh, 1 a check failed, 2 usage or read error.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const EXACT = /^\d+\.\d+\.\d+(-[\w.]+)?$/;
const MAX_AGE_DAYS = 30;
const DAY = 86400000;
const SECTIONS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];

export function readPinRecord(md) {
  const d = /^Scaffold pin record:\s*(\d{4}-\d{2}-\d{2})\s*$/m.exec(md);
  if (!d) return null;
  const p = /^Cloudflare pair chosen:\s*(.+?)\s*$/m.exec(md);
  return { date: d[1], pair: p ? p[1] : null };
}

// The text of the "## Scaffold-day record" section, up to the next "## " heading; null when absent.
export function recordSection(md) {
  const m = /^## Scaffold-day record[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(md);
  return m ? m[1] : null;
}

const listed = (section, name) => {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[\\s/,(\`])${esc}(?=[\\s/,)\`]|$)`, "m").test(section);
};

export function checkPins({ pkg, hasLock, record, now, section }) {
  const out = [];
  for (const sec of SECTIONS) {
    for (const [name, ver] of Object.entries(pkg[sec] ?? {})) {
      if (typeof ver !== "string" || !EXACT.test(ver)) out.push(`${sec}: ${name} is "${ver}", not an exact version`);
    }
  }
  if (typeof section !== "string") out.push("no pin record section ('## Scaffold-day record') in docs/framework-pins.md");
  else {
    for (const sec of SECTIONS) {
      for (const name of Object.keys(pkg[sec] ?? {})) {
        if (!listed(section, name)) out.push(`${sec}: ${name} is not listed in the pin record section of docs/framework-pins.md`);
      }
    }
  }
  const start = pkg.dependencies?.["@tanstack/react-start"];
  if (start === undefined) out.push("@tanstack/react-start is missing from dependencies");
  else if (/-/.test(start)) out.push(`@tanstack/react-start ${start} is a pre-release; pin the stable line`);
  const node = pkg.engines?.node;
  if (typeof node !== "string" || !EXACT.test(node)) out.push(`engines.node is "${node}", not an exact version`);
  if (!hasLock) out.push("no lock file (package-lock.json)");
  if (!record) out.push("no pin record in docs/framework-pins.md (line 'Scaffold pin record: YYYY-MM-DD')");
  else {
    const age = (Date.parse(now) - Date.parse(record.date)) / DAY;
    if (Number.isNaN(age)) out.push(`pin record date "${record.date}" is not a date`);
    else if (age < 0) out.push(`pin record date ${record.date} is in the future`);
    else if (age > MAX_AGE_DAYS) out.push(`pin record ${record.date} is older than ${MAX_AGE_DAYS} days; re-run npm view and update docs/framework-pins.md`);
    if (!record.pair) out.push("no Cloudflare pair choice in docs/framework-pins.md (line 'Cloudflare pair chosen: ...')");
  }
  return out;
}

function main(argv) {
  let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let now = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root" && argv[i + 1]) root = path.resolve(argv[++i]);
    else if (argv[i] === "--now" && argv[i + 1]) now = argv[++i];
    else { console.error("usage: node scripts/check-pins.mjs [--root <dir>] [--now YYYY-MM-DD]"); return 2; }
  }
  let pkg;
  try { pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")); }
  catch (e) { console.error(`cannot read package.json: ${e.message}`); return 2; }
  let md = "";
  try { md = fs.readFileSync(path.join(root, "docs/framework-pins.md"), "utf8"); } catch { /* reported as a missing record */ }
  const problems = checkPins({ pkg, hasLock: fs.existsSync(path.join(root, "package-lock.json")), record: readPinRecord(md), now, section: recordSection(md) });
  if (problems.length) { for (const p of problems) console.log(`FAIL ${p}`); return 1; }
  console.log("check-pins: all pins exact, lock present, pin record fresh");
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
