import {
  allow,
  block,
  blockOnNew,
  extractAddedContent,
  extractTargetPath,
  readPayload,
  resultingFile,
  stripTargetHeader,
} from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * guard-secrets (PreToolUse, every path). No key, token or private key is ever written into the repo, and a real
 * .env file is never written by an agent (only .env.example, with empty values). Secrets live in the environment
 * and are referenced as ${NAME} or process.env.NAME.
 *
 * Two kinds of check:
 *  - PATH rules (a real .env, a credential file): decided by the path alone, so ALWAYS enforced. They are not
 *    "violations an edit introduces": a file that already exists on disk (the owner's real .env) must not make an
 *    agent's overwrite of it look like an old, tolerated problem.
 *  - CONTENT rules (key-like strings): judged on the whole file as it would be after the call, and only a problem
 *    the call introduces blocks (so a write that removes a leaked key is allowed).
 */
const HOOK = "guard-secrets";
const PATTERNS = [
  ["private key block", /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  ["AWS access key id", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["secret-style API key (sk-...)", /\bsk-[A-Za-z0-9_-]{20,}\b/],
  ["Slack token", /\bxox[abpr]-[A-Za-z0-9-]{10,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Stripe/Paystack-style secret key", /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/],
  ["bearer token literal", /\bBearer\s+[A-Za-z0-9._-]{30,}\b/],
  ["credential assignment", /\b[A-Z][A-Z0-9_]*(?:API_KEY|SECRET|TOKEN|PASSWORD|PRIVATE_KEY)["']?\s*[:=]\s*["']?(?![\s"'$<{(])(?!(?:process|import|env|Deno|Bun)\b)[A-Za-z0-9_\-+/=]{20,}["']?/],
];

function pathViolations(target) {
  const out = [];
  if (/(?:^|\/)\.env(?:\.[\w.-]+)?$/.test(target) && !/(?:^|\/)\.env\.example$/.test(target)) {
    out.push("writes a real .env file: secrets are set by the owner in the environment, and only .env.example (empty values) is written by an agent");
  }
  if (/(?:^|\/)(?:\.dev\.vars|id_rsa|id_ed25519|credentials)$|\.pem$|\.p12$|\.pfx$/.test(target)) {
    out.push("writes a credential file");
  }
  return out;
}

const contentViolations = (text) =>
  PATTERNS.filter(([, re]) => re.test(text)).map(([label]) => ({ id: `secret:${label}`, msg: `contains a ${label} (the value is not repeated here)` }));

const payload = readPayload();
const targetPath = extractTargetPath(payload.tool_input);
if (SCOPES[HOOK] && !SCOPES[HOOK].test(targetPath)) allow();

// 1. Path rules: always enforced, whatever is on disk.
const byPath = pathViolations(targetPath);
if (byPath.length) block(HOOK, byPath.map((m) => `${targetPath} ${m}`).join("; "));

// 2. Content rules: only what this call introduces.
const judge = (text) => contentViolations(stripTargetHeader(text)).map((v) => ({ id: v.id, msg: `${targetPath} ${v.msg}` }));
const result = resultingFile(payload, targetPath);
if (result) {
  blockOnNew(HOOK, result.before === null ? [] : judge(result.before), judge(result.after));
  allow();
}
const found = judge(extractAddedContent(payload.tool_input));
if (found.length) block(HOOK, found.map((v) => v.msg).join("; "));
allow();
