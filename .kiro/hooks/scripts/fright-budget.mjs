import crypto from "node:crypto";
import {
  allow,
  block,
  extractAddedContent,
  extractTargetPath,
  readPayload,
  stripTargetHeader,
} from "./lib.mjs";

const HOOK = "fright-budget";

const payload = readPayload();
const targetPath = extractTargetPath(payload.tool_input);

// Scope: any tale JSON under **/data/tales/<slug>.json (excluding index.json)
if (!/(?:^|\/)data\/tales\/(?!index\.json$)[^/]+\.json$/.test(targetPath)) {
  allow();
}

const rawContent = stripTargetHeader(extractAddedContent(payload.tool_input)).trim();

// Partial edit snippet (e.g., str_replace or single-hunk patch) rather than a full JSON document:
// check the incoming replacement snippet for fright-budget violations so fixing a broken file is never blocked.
if (!rawContent.startsWith("{")) {
  if (/"level"\s*:\s*"(?!(?:gentle|night|full-dark)")[^"]*"/.test(rawContent)) {
    block(HOOK, `${targetPath} sets an invalid fright.level (must be gentle, night, or full-dark)`);
  }
  if (/"shock"\s*:\s*\{[^}]*"count"\s*:\s*(?:[2-9]|\d{2,}|-\d+)/s.test(rawContent) || /"count"\s*:\s*(?:[2-9]|\d{2,})/.test(rawContent)) {
    block(HOOK, `${targetPath} exceeds the maximum fright.shock.count budget of 1`);
  }
  const dreadMatch = rawContent.match(/"dread"\s*:\s*\[([^\]]*)\]/s);
  if (dreadMatch) {
    const nums = dreadMatch[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);
    if (nums.some((n) => !Number.isFinite(n) || n < 0 || n > 1)) {
      block(HOOK, `${targetPath} has fright.dread value outside [0, 1]`);
    }
  }
  allow();
}

let tale;
try {
  tale = JSON.parse(rawContent);
} catch (err) {
  block(HOOK, `${targetPath} is not valid JSON: ${err.message}`);
}

if (tale.schemaVersion !== 2) {
  block(HOOK, `${targetPath} must declare schemaVersion: 2`);
}

if (!Array.isArray(tale.beats) || tale.beats.length === 0) {
  block(HOOK, `${targetPath} must contain a non-empty beats[] array`);
}

const fright = tale.fright;
if (!fright || typeof fright !== "object") {
  block(HOOK, `${targetPath} is missing required fright block`);
}

if (!["gentle", "night", "full-dark"].includes(fright.level)) {
  block(HOOK, `${targetPath} has invalid fright.level "${fright.level}" (expected gentle, night, or full-dark)`);
}

if (!Array.isArray(fright.dread) || fright.dread.length !== tale.beats.length) {
  block(
    HOOK,
    `${targetPath} fright.dread length (${fright.dread?.length}) must equal beats.length (${tale.beats.length})`
  );
}

for (let i = 0; i < fright.dread.length; i++) {
  const d = fright.dread[i];
  if (typeof d !== "number" || !Number.isFinite(d) || d < 0 || d > 1) {
    block(HOOK, `${targetPath} fright.dread[${i}] = ${d} is outside [0, 1]`);
  }
}

if (!Array.isArray(fright.silenceBefore)) {
  block(HOOK, `${targetPath} fright.silenceBefore must be an array of beat numbers`);
}

for (const beatNum of fright.silenceBefore) {
  if (!Number.isInteger(beatNum) || beatNum < 1 || beatNum > tale.beats.length) {
    block(HOOK, `${targetPath} fright.silenceBefore beat ${beatNum} is out of range 1..${tale.beats.length}`);
  }
}

if (fright.shock !== null && fright.shock !== undefined) {
  if (typeof fright.shock !== "object" || Array.isArray(fright.shock)) {
    block(HOOK, `${targetPath} fright.shock must be a single object or null`);
  }
  if (fright.shock.once === false) {
    block(HOOK, `${targetPath} fright.shock.once must be true (at most one shock per tale)`);
  }
  if (
    fright.shock.count !== undefined &&
    (typeof fright.shock.count !== "number" || fright.shock.count < 0 || fright.shock.count > 1)
  ) {
    block(HOOK, `${targetPath} fright.shock.count (${fright.shock.count}) exceeds max budget of 1`);
  }
  if (fright.shock.once !== true && fright.shock.count !== 1) {
    block(HOOK, `${targetPath} fright.shock must declare once: true or count: 1`);
  }
  if (!Number.isInteger(fright.shock.beat) || fright.shock.beat < 1 || fright.shock.beat > tale.beats.length) {
    block(HOOK, `${targetPath} fright.shock.beat (${fright.shock.beat}) is out of range 1..${tale.beats.length}`);
  }
}

const haJoined = tale.beats.map((b) => String(b.ha || "").trim()).join("\n");
const expectedSha = crypto.createHash("sha256").update(haJoined, "utf8").digest("hex");
if (!tale.review || typeof tale.review.haSha256 !== "string" || !/^[a-f0-9]{64}$/.test(tale.review.haSha256)) {
  block(HOOK, `${targetPath} review.haSha256 must be a 64-character hex SHA-256 digest`);
}
if (tale.review.haSha256 !== expectedSha) {
  block(
    HOOK,
    `${targetPath} review.haSha256 (${tale.review.haSha256}) does not match beats[].ha SHA-256 (${expectedSha})`
  );
}

allow();
