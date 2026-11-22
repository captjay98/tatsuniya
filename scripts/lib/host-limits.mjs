// Cloudflare Workers static assets, Workers Free. Source and date: docs/hosting-options.md (checked 2026-11-22).
// DEPLOY-R10.3 fails the build over either figure. Keep in step with the doc (hosting-facts.test.mjs checks).
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export const HOST_LIMITS = Object.freeze({
  perFileBytes: 25 * 1024 * 1024,
  maxFiles: 20000,
});

/** Pure check over a list of { path, bytes }. Returns problems naming the file and the limit. */
export function checkHostLimits(files, limits = HOST_LIMITS) {
  const problems = [];
  for (const f of files) {
    if (f.bytes > limits.perFileBytes) {
      problems.push(`${f.path}: ${f.bytes} bytes is over the per-file limit of ${limits.perFileBytes} bytes (25 MiB)`);
    }
  }
  if (files.length > limits.maxFiles) {
    problems.push(`file count ${files.length} is over the limit of ${limits.maxFiles} files per Worker version`);
  }
  return problems;
}

export function listFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else out.push({ path: relative(root, p), bytes: st.size });
    }
  };
  walk(root);
  return out;
}
