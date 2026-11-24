import zlib from "node:zlib";
import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * bundle-budget (PreToolUse, src/ and package.json). Reader JS is at most 200 KB gzipped (steering
 * tech-and-budgets). This hook cannot measure a built bundle; scripts/bundle-budget.mjs does that (stop-gate
 * runs it once dist/ exists). What it can stop at write time is what makes the budget impossible:
 *  - a heavy runtime dependency (3D engines, animation suites, date and utility libraries) in package.json;
 *  - an import of one in source;
 *  - a single hand-written module whose gzip alone is over the module limit (default 40 KB).
 */
const HOOK = "bundle-budget";
const HEAVY = ["three", "@react-three/fiber", "@react-three/drei", "pixi.js", "@pixi/[\\w-]+", "babylonjs", "@babylonjs/[\\w-]+", "gsap", "lottie-web", "@lottiefiles/[\\w-]+", "howler", "tone", "moment", "moment-timezone", "lodash", "rxjs", "matter-js", "p5", "d3", "chart\\.js", "framer-motion", "animejs", "@mui/[\\w-]+", "antd", "jquery", "core-js", "date-fns-tz", "pdfjs-dist", "jspdf", "html2canvas"];
const HEAVY_RE = HEAVY.join("|");
const limit = () => Number(process.env.TATSU_MODULE_GZIP_LIMIT) || 40 * 1024;

function violations(text, target) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  if (/(?:^|\/)package\.json$/.test(target)) {
    // Only runtime dependencies count against the reader bundle; devDependencies are build-time.
    for (const b of text.matchAll(/"dependencies"\s*:\s*\{([^}]*)\}/gs)) {
      for (const m of b[1].matchAll(new RegExp(`"(${HEAVY_RE})"\\s*:`, "g"))) v(`dep:${m[1]}`, `adds the heavy runtime dependency "${m[1]}": the reader JS budget is 200 KB gzipped`);
    }
    return out;
  }
  for (const m of text.matchAll(new RegExp(`(?:from\\s+|import\\s*\\(?\\s*|require\\s*\\(\\s*)["'](${HEAVY_RE})(?:/[^"']*)?["']`, "g"))) v(`import:${m[1]}`, `imports "${m[1]}": too heavy for the reader's 200 KB gzipped budget`);
  const gz = zlib.gzipSync(Buffer.from(text, "utf8")).length;
  if (gz > limit()) v("module.size", `is ${gz} bytes gzipped on its own, over the ${limit()}-byte module limit: split it or load it lazily (the reader budget is 200 KB for everything)`);
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
