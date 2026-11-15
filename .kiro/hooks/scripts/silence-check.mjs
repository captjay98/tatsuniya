import {
  allow,
  block,
  extractAddedContent,
  extractTargetPath,
  readPayload,
  stripTargetHeader,
} from "./lib.mjs";

const HOOK = "silence-check";

const payload = readPayload();
const targetPath = extractTargetPath(payload.tool_input);

// Scope: any tale JSON under **/data/tales/<slug>.json (excluding index.json)
if (!/(?:^|\/)data\/tales\/(?!index\.json$)[^/]+\.json$/.test(targetPath)) {
  allow();
}

const rawContent = stripTargetHeader(extractAddedContent(payload.tool_input)).trim();

function checkSilenceRules(dread, silenceBefore, interactive, label) {
  if (!Array.isArray(dread) || !Array.isArray(silenceBefore)) {
    block(HOOK, `${label} must define fright.dread[] and fright.silenceBefore[] arrays`);
  }

  // Rule 1: Any consecutive run of dread > 0.7 longer than 4 beats must contain at least one beat in silenceBefore
  let runStart = -1;
  let runLen = 0;
  for (let i = 0; i <= dread.length; i++) {
    const val = i < dread.length ? dread[i] : 0;
    if (val > 0.7) {
      if (runStart === -1) runStart = i;
      runLen++;
    } else {
      if (runLen > 4) {
        const hasSilenceInRun = silenceBefore.some((b) => b >= runStart + 1 && b <= runStart + runLen);
        if (!hasSilenceInRun) {
          block(
            HOOK,
            `${label} has ${runLen} consecutive beats (beats ${runStart + 1}..${runStart + runLen}) with dread > 0.7 without a silenceBefore pause`
          );
        }
      }
      runStart = -1;
      runLen = 0;
    }
  }

  // Rule 2: Any tale with peak dread >= 0.75 or interactive === "seven-stones" must have at least one silenceBefore beat
  const maxDread = dread.reduce((m, v) => Math.max(m, typeof v === "number" ? v : 0), 0);
  if ((maxDread >= 0.75 || interactive === "seven-stones") && silenceBefore.length === 0) {
    block(
      HOOK,
      `${label} reaches peak dread ${maxDread} (or uses seven-stones) with an empty fright.silenceBefore[]`
    );
  }
}

// Partial edit snippet (e.g., str_replace or patch hunk)
if (!rawContent.startsWith("{")) {
  const dreadMatch = rawContent.match(/"dread"\s*:\s*\[([^\]]*)\]/s);
  const silenceMatch = rawContent.match(/"silenceBefore"\s*:\s*\[([^\]]*)\]/s);
  if (dreadMatch && silenceMatch) {
    const dread = dreadMatch[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);
    const silenceBefore = silenceMatch[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);
    checkSilenceRules(dread, silenceBefore, null, targetPath);
  }
  allow();
}

let tale;
try {
  tale = JSON.parse(rawContent);
} catch (err) {
  block(HOOK, `${targetPath} is not valid JSON: ${err.message}`);
}

if (!tale.fright || typeof tale.fright !== "object") {
  block(HOOK, `${targetPath} is missing required fright block`);
}

checkSilenceRules(
  tale.fright.dread,
  tale.fright.silenceBefore,
  tale.fright.interactive,
  targetPath
);

allow();
