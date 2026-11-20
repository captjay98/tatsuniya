/**
 * One place for where each content guard applies. The guard scripts and the gate's tree scan both read it,
 * so a file the gate scans is judged by exactly the rules the write hook applies. `null` = every path.
 */
export const TALE_JSON = /(?:^|\/)data\/tales\/(?!index\.json$)[^/]+\.json$/;
export const SOURCE_UI = /(?:^|\/)src\/.+\.(?:css|scss|html|js|mjs|ts|tsx|jsx|svelte|vue)$/;

export const SCOPES = {
  "fright-budget": TALE_JSON,
  "silence-check": TALE_JSON,
  "provenance-lock": TALE_JSON,
  "no-ai-plot-text": TALE_JSON,
  "audio-label": TALE_JSON,
  "reduced-motion-fallback": /(?:^|\/)(?:mocks\/theater|src)\/[^/]+(?:\/[^/]+)*\.(?:css|js|mjs|html)$/,
  // Runtime code and assets that ship to the reader: src/ and public/ (not docs, specs, scripts or mocks).
  "no-external-requests": /(?:^|\/)(?:src|public)\/.+\.(?:css|scss|html|js|mjs|ts|tsx|jsx|svelte|vue|webmanifest)$|(?:^|\/)(?:index\.html|manifest\.webmanifest)$/,
  "self-hosting": /(?:^|\/)(?:src|public)\/.+\.(?:css|scss|html|js|mjs|ts|tsx|jsx|svelte|vue|webmanifest)$|(?:^|\/)(?:package\.json|wrangler\.(?:toml|jsonc?)|_headers|index\.html)$|(?:^|\/)public\/_headers$/,
  "bundle-budget": /(?:^|\/)(?:src\/.+\.(?:js|mjs|ts|tsx|jsx)|package\.json)$/,
  "a11y-min-target": /(?:^|\/)src\/.+\.(?:css|scss|tsx|jsx|svelte|vue|html)$/,
  "guard-secrets": null,
};

/** The guards the gate's tree scan feeds every changed file to (all of the content guards). */
export const TREE_SCAN_GUARDS = Object.keys(SCOPES);
export const inScope = (hook, rel) => SCOPES[hook] === null || SCOPES[hook].test(rel);
