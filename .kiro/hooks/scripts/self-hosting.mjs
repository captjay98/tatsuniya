import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * self-hosting (PreToolUse, src/, public/, package.json, headers). Everything the reader needs ships from the
 * same origin: no analytics or tracker SDK, no beacon script, and a Content-Security-Policy that never names a
 * third-party origin for fonts, scripts, styles, images or connections.
 */
const HOOK = "self-hosting";
const TRACKER_DEPS = /["'](?:@vercel\/analytics|@vercel\/speed-insights|@sentry\/[\w-]+|posthog-js|mixpanel-browser|@amplitude\/[\w-]+|amplitude-js|react-ga4?|universal-analytics|@segment\/[\w-]+|analytics-node|hotjar|@hotjar\/[\w-]+|logrocket|@fullstory\/[\w-]+|@datadog\/browser-[\w-]+|plausible-tracker|fathom-client|@microsoft\/clarity|@intercom\/[\w-]+|web-vitals-reporter)["']\s*:/;
const TRACKER_CODE = /static\.cloudflareinsights\.com|google-analytics\.com|googletagmanager\.com|\bgtag\s*\(|\bdataLayer\b|plausible\.io|cdn\.segment\.com|connect\.facebook\.net|hotjar\.com|clarity\.ms|fullstory\.com|mixpanel\.com|posthog\.com/i;

function violations(text, target) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  if (/(?:^|\/)package\.json$/.test(target)) {
    const m = text.match(TRACKER_DEPS);
    if (m) v(`dep:${m[0]}`, `adds the tracker/analytics dependency ${m[0].replace(/\s*:$/, "")}: the reader sends nothing to third parties`);
  } else {
    const m = text.match(TRACKER_CODE);
    if (m) v(`tracker:${m[0].toLowerCase()}`, `references a tracker or analytics endpoint (${m[0]}): the reader is self-hosted and sends nothing to third parties`);
  }
  for (const line of text.split(/\r?\n/)) {
    if (!/Content-Security-Policy/i.test(line)) continue;
    for (const d of line.matchAll(/\b(default|font|script|style|img|connect|media|frame|worker|manifest)-src\b([^;]*)/gi)) {
      const sources = d[2].trim().split(/\s+/).filter(Boolean);
      const bad = sources.filter((s) => /^(?:https?:|wss?:|\*|\/\/)/i.test(s) || /\.[a-z]{2,}(?::\d+)?$/i.test(s));
      if (bad.length) v(`csp:${d[1].toLowerCase()}:${bad.join(",")}`, `Content-Security-Policy ${d[1]}-src names ${bad.join(" ")}: only 'self' (and data:/blob: where needed) is allowed`);
    }
  }
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
