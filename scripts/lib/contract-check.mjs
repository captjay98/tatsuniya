// TATSU 1.6 (TATSU-R3.3, TATSU-P5). Pure check of the stage contract against the reader markup and the token CSS.
// Returns a list of problems; an empty list means the contract holds. Reads nothing and writes nothing.
export const RESTORED_IDS = ["sub-boko", "sub-boko-wrap", "src-colonial-line", "src-modern-line", "src-corpus-note", "note-pop-diff", "src-ajami-box", "src-ajami-img"];
export const FORBIDDEN_IDS = ["chk-ajami", "sub-ajami-wrap"];

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** The text of every top-level `:root { ... }` rule (no nesting is used in tokens.css). */
function rootBlocks(css) {
  const out = [];
  const re = /(^|[}\s;])((?:html)?:root)\s*\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css))) out.push(m[3]);
  return out;
}

export function checkContract({ contract, markup, tokensCss, otherCss = [] }) {
  const out = [];
  const domIds = new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const id of contract.ids) if (!domIds.has(id)) out.push(`contract id "${id}" is not in the DOM (src/stage/stage.html)`);
  for (const id of RESTORED_IDS) {
    if (!contract.ids.includes(id)) out.push(`restored id "${id}" is missing from the contract`);
    if (!domIds.has(id)) out.push(`restored id "${id}" is missing from the DOM`);
  }
  for (const id of FORBIDDEN_IDS) {
    if (contract.ids.includes(id)) out.push(`forbidden id "${id}" is in the contract`);
    if (domIds.has(id)) out.push(`forbidden id "${id}" is in the DOM`);
  }
  const css = stripComments(tokensCss);
  const roots = rootBlocks(css).join("\n");
  for (const t of contract.tokens) {
    const re = new RegExp(`(^|[;{\\s])${t.replace(/-/g, "\\-")}\\s*:`, "g");
    const all = (css.match(re) ?? []).length;
    const onRoot = (roots.match(re) ?? []).length;
    if (all === 0) out.push(`token ${t} is declared 0 times (not declared)`);
    else if (all > 1) out.push(`token ${t} is declared ${all} times, expected once (more than once)`);
    else if (onRoot !== 1) out.push(`token ${t} is not declared on :root`);
    const elsewhere = otherCss.reduce((n, c) => n + (stripComments(c).match(re) ?? []).length, 0);
    if (elsewhere > 0) out.push(`token ${t} is also declared outside tokens.css (${elsewhere} times), expected once (more than once)`);
  }
  return out;
}
