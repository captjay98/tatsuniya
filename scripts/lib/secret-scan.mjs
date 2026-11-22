// DEPLOY 1.2 (DEPLOY-P4). Secret-pattern scan. Findings carry the file, line and pattern name, never the value.
import fs from "node:fs";
import path from "node:path";

export const PATTERNS = [
  { name: "google-api-key", re: /AIza[0-9A-Za-z_-]{35}/ },
  { name: "github-token", re: /gh[pousr]_[A-Za-z0-9]{36,}/ },
  { name: "aws-access-key", re: /AKIA[0-9A-Z]{16}/ },
  { name: "private-key-block", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "credential-assignment", re: /[A-Z0-9_]*(?:API_KEY|TOKEN|SECRET|PASSWORD)\s*[=:]\s*["']?(?!\$\{)[A-Za-z0-9_\-/+]{16,}/ },
];

// Skipped: dependencies, VCS data, caches, generated mock output (`build`) and `dist`, the lock file, the real
// env file (exact name only; the example file IS scanned) and the owner-only hook fixtures (fake secrets on purpose).
// Everything else is scanned: docs/evidence, .kiro/settings, hook logs, any *.log build log.
const SKIP_DIRS = new Set(["node_modules", ".git", ".cache", "build", "dist"]);
const SKIP_REL = new Set([".kiro/hooks/fixtures"]);
const SKIP_FILE = (name) => name === ".env" || name === "package-lock.json";
const TEXT_EXT = /\.(mjs|js|ts|tsx|json|jsonc|jsonl|md|css|html|yml|yaml|sh|txt|log|sql|toml|map)$|^\.env\.example$/;

export function scanText(text) {
  const out = [];
  text.split("\n").forEach((line, i) => {
    for (const p of PATTERNS) if (p.re.test(line)) out.push({ line: i + 1, pattern: p.name });
  });
  return out;
}

// A child directory named in SKIP_DIRS is skipped; the root passed in is always scanned (so `dist` itself can be).
export function scanTree(dir) {
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name) || SKIP_REL.has(path.relative(dir, full).split(path.sep).join("/"))) continue;
        walk(full);
      } else if (!SKIP_FILE(e.name) && TEXT_EXT.test(e.name)) {
        for (const h of scanText(fs.readFileSync(full, "utf8"))) hits.push({ file: path.relative(dir, full), ...h });
      }
    }
  };
  walk(dir);
  return hits;
}
