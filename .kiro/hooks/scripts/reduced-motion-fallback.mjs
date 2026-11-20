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

const HOOK = "reduced-motion-fallback";

const payload = readPayload();
const targetPath = extractTargetPath(payload.tool_input);

// Scope: theater or app CSS/JS/HTML files under mocks/theater/ or src/
if (!SCOPES["reduced-motion-fallback"].test(targetPath)) {
  allow();
}

const isCss = /\.css$/.test(targetPath);
const isJs = /\.(?:js|mjs)$/.test(targetPath);

/**
 * Walk a stylesheet and return each declaration with the chain of block headers it sits in
 * (e.g. ["@media (prefers-reduced-motion: no-preference)", ".dodo-eye"]). Comments are dropped.
 * A naive scanner, but enough for hand-written CSS with nested @media / @starting-style.
 */
function cssDeclarations(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, " ");
  const stack = [];
  const decls = [];
  let buf = "";
  for (const ch of text) {
    if (ch === "{") {
      stack.push(buf.trim());
      buf = "";
    } else if (ch === "}") {
      if (buf.trim()) decls.push({ decl: buf.trim(), chain: [...stack] });
      stack.pop();
      buf = "";
    } else if (ch === ";") {
      if (buf.trim()) decls.push({ decl: buf.trim(), chain: [...stack] });
      buf = "";
    } else {
      buf += ch;
    }
  }
  return decls;
}

function cssViolations(css) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg: `${targetPath} ${msg}` });
  const decls = cssDeclarations(css);
  const inReduce = (d) => d.chain.some((h) => /prefers-reduced-motion\s*:\s*reduce/.test(h));
  const guarded = (d) =>
    d.chain.some(
      (h) => /prefers-reduced-motion\s*:\s*no-preference/.test(h) || /\[data-reduced-motion\s*=\s*["']?false/.test(h)
    );

  // Inside a reduce block, nothing may keep motion going.
  for (const d of decls.filter(inReduce)) {
    const creep = d.decl.match(/^--creep\s*:\s*(.*)$/s);
    if (creep && !/^0(?:\.0+)?(?:\s*!important)?$/.test(creep[1].trim())) {
      v(`rm.creep`, "sets non-zero --creep inside @media (prefers-reduced-motion: reduce)");
    }
    if (/^animation-duration\s*:\s*(?:[1-9]\d*(?:\.\d+)?)(?:ms|s)/i.test(d.decl)) {
      v(`rm.duration`, "sets non-zero animation-duration inside @media (prefers-reduced-motion: reduce)");
    }
  }

  // A stylesheet that defines the theater tokens must carry a reduce fallback.
  const definesTokens = decls.some((d) => /^--soot\s*:/.test(d.decl) && d.chain.at(-1) === ":root");
  const hasReduce = /prefers-reduced-motion\s*:\s*reduce/.test(css) || /\[data-reduced-motion\s*=\s*["']?true/.test(css);
  if (definesTokens && !hasReduce) {
    v("tokens.no-rm", "defines theater tokens (--soot) without a @media (prefers-reduced-motion: reduce) fallback");
  }

  // Every animation must be switched off for reduced motion: either it lives inside a
  // no-preference block, or a reduce block / [data-reduced-motion="true"] rule kills all animation.
  const globalKill = decls.some(
    (d) =>
      (inReduce(d) || d.chain.some((h) => /\[data-reduced-motion\s*=\s*["']?true/.test(h))) &&
      (/^animation(?:-name)?\s*:\s*none\b/i.test(d.decl) || /^animation-duration\s*:\s*0(?:\.0*1)?m?s\b/i.test(d.decl)) &&
      d.chain.some((h) => /(^|[\s,])\*/.test(h))
  );
  if (!globalKill) {
    for (const d of decls) {
      if (!/^animation(?:-name)?\s*:/i.test(d.decl) || /:\s*none\b/i.test(d.decl)) continue;
      if (inReduce(d) || guarded(d)) continue;
      const where = d.chain.filter((h) => !h.startsWith("@")).at(-1) || "(top level)";
      v(`anim:${where}:${d.decl}`, `runs "${d.decl}" on ${where} with no reduced-motion guard (wrap it in @media (prefers-reduced-motion: no-preference) or turn it off under reduce)`);
    }
  }
  return out;
}

function jsViolations(js) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg: `${targetPath} ${msg}` });
  if (/reducedMotion\s*&&\s*(?:shock|vibrate|triggerShock)/i.test(js)) {
    v("rm.enables-shock", "triggers shock or vibration when reducedMotion is active");
  }
  const mentionsRm = /reducedMotion|prefers-reduced-motion/.test(js);
  if (/navigator\.vibrate\s*\(/.test(js) && !mentionsRm) {
    v("vibrate", "calls navigator.vibrate() without checking reducedMotion");
  }
  if ((/requestAnimationFrame\s*\(/.test(js) || /setProperty\(\s*["']--creep["']/.test(js)) && !mentionsRm) {
    v("raf", "drives --creep or requestAnimationFrame without checking reducedMotion");
  }
  return out;
}

const check = (text) => (isCss ? cssViolations(text) : isJs ? jsViolations(text) : []);

// JS rules look for a reducedMotion guard near the new code, so they judge the added text only;
// judging the whole file would let any file that mentions reducedMotion once pass everything.
const added = stripTargetHeader(extractAddedContent(payload.tool_input));
if (!isCss) {
  const found = check(added);
  if (found.length) block(HOOK, found.map((x) => x.msg).join("; "));
  allow();
}

// CSS: judge the stylesheet as it would be after this call, blocking only problems it introduces.
const result = resultingFile(payload, targetPath);
if (result) {
  const strip = (t) => (t === null ? null : stripTargetHeader(t));
  blockOnNew(HOOK, result.before === null ? [] : check(strip(result.before)), check(strip(result.after)));
  allow();
}

// Fallback (patches, or an edit to a file not on disk): judge the added text on its own.
const found = check(added);
if (found.length) block(HOOK, found.map((x) => x.msg).join("; "));
allow();
