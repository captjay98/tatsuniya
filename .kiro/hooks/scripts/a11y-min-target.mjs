import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * a11y-min-target (PreToolUse, src/ styles and components). Text is at least 12 px; every control is at
 * least 44x44 px (steering tech-and-budgets). Judged on CSS declarations and on inline JSX fontSize, with
 * the old problems of an edited file left alone (only new ones block). The mock under mocks/theater has
 * known text under 12 px; that is a defect to fix when the surface is rebuilt, and is out of this hook's scope.
 * A rule inside @media (pointer: fine) is exempt from the target-size check (mouse targets).
 */
const HOOK = "a11y-min-target";
const CONTROL = /(?:^|[\s>+~,])(?:button|a|input|select|textarea|summary|label)(?![\w-])|\[role=["']?(?:button|tab|switch|checkbox|radio|slider|menuitem)["']?\]|(?:\.|#)[\w-]*(?:btn|button|toggle|switch|control|chip|tab|skip|hit|hotspot|target|close|play|slider)(?![\w])/i;
const SIZE_PROPS = /^(?:width|height|min-width|min-height|inline-size|block-size|min-inline-size|min-block-size)$/;

function declarations(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, " ");
  const stack = [];
  const out = [];
  let buf = "";
  for (const ch of text) {
    if (ch === "{") {
      stack.push(buf.trim());
      buf = "";
    } else if (ch === "}") {
      if (buf.trim()) out.push({ decl: buf.trim(), chain: [...stack] });
      stack.pop();
      buf = "";
    } else if (ch === ";") {
      if (buf.trim()) out.push({ decl: buf.trim(), chain: [...stack] });
      buf = "";
    } else buf += ch;
  }
  return out;
}

function px(value) {
  const m = value.trim().match(/^(-?\d*\.?\d+)(px|rem|em)$/);
  if (!m) return null;
  return m[2] === "px" ? Number(m[1]) : Number(m[1]) * 16;
}

function violations(text, target) {
  const out = [];
  const v = (id, msg) => out.push({ id, msg });
  if (/\.(?:tsx|jsx|svelte|vue|html)$/.test(target)) {
    for (const m of text.matchAll(/fontSize\s*:\s*(\d+(?:\.\d+)?)(?!\s*["']?\s*(?:rem|em|%))/g)) {
      if (Number(m[1]) < 12) v(`jsx-font:${m[1]}`, `sets fontSize ${m[1]} (px): text is at least 12 px`);
    }
    for (const m of text.matchAll(/font-size\s*:\s*([\d.]+(?:px|rem|em))/g)) {
      const p = px(m[1]);
      if (p !== null && p < 12) v(`inline-font:${m[1]}`, `sets font-size ${m[1]}: text is at least 12 px`);
    }
    if (!/\.(?:svelte|vue|html)$/.test(target)) return out;
  }
  for (const { decl, chain } of declarations(text)) {
    const idx = decl.indexOf(":");
    if (idx < 0) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const value = decl.slice(idx + 1).trim().replace(/\s*!important$/i, "");
    const selector = chain.filter((c) => !c.startsWith("@")).join(" ");
    if (prop === "font-size") {
      const p = px(value);
      if (p !== null && p < 12) v(`font:${selector}:${value}`, `${selector || "(root)"} sets font-size ${value}: text is at least 12 px`);
    } else if (SIZE_PROPS.test(prop) && CONTROL.test(selector) && !chain.some((c) => /pointer\s*:\s*fine/.test(c))) {
      const p = px(value);
      if (p !== null && p > 0 && p < 44) v(`target:${selector}:${prop}:${value}`, `${selector} sets ${prop} ${value}: a control is at least 44x44 px`);
    }
  }
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
