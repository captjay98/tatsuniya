// IFACE 2.1, 2.2 (IFACE-R2, IFACE-P5, IFACE-P6). A tiny reader for the pseudo-typed blocks of docs/interfaces.md, so a pin
// test can turn a block into key paths and enum sets and compare them with the code or data. Not a general parser: it reads
// `Name { key: type, key?: type }`, `Name = "a" | "b"`, unions, `T[]`, `[T, T]`, `{ [k: string]: T }` and inline objects.
// `//` comments are removed first. The reader never throws on a block it cannot read: it returns what it read.

/** @typedef {{ k: "obj", fields: Map<string, { opt: boolean, type: any }> } | { k: "union", items: any[] } | { k: "lit", v: string } | { k: "ref", name: string } | { k: "array", of: any } | { k: "tuple", items: any[] } | { k: "index", of: any }} T */

function tokenize(src) {
  const toks = [];
  const re = /\s*(?:("(?:[^"\\]|\\.)*")|([{}[\],:?|=])|([^\s{}[\],:?|="]+))/gy;
  let m;
  while ((m = re.exec(src)) !== null) {
    if (m[1] !== undefined) toks.push({ s: m[1] });
    else if (m[2] !== undefined) toks.push({ p: m[2] });
    else if (m[3] !== undefined) toks.push({ w: m[3] });
  }
  return toks;
}

/** Strip `//` comments (the blocks hold no `//` inside a string) and blank lines. */
const strip = (text) => text.split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");

/**
 * @param {string} blockText
 * @returns {Map<string, any>} type name -> type
 */
export function parseTypes(blockText) {
  const toks = tokenize(strip(blockText));
  let i = 0;
  const isP = (p) => toks[i]?.p === p;
  const parseAtom = () => {
    const t = toks[i];
    if (!t) return { k: "lit", v: "" };
    if (t.s !== undefined) { i++; return { k: "lit", v: JSON.parse(t.s) }; }
    if (t.p === "{") {
      i++;
      if (isP("[")) { // { [k: string]: T }
        while (i < toks.length && !isP("]")) i++;
        i++; if (isP(":")) i++;
        const of = parseUnion();
        if (isP("}")) i++;
        return { k: "index", of };
      }
      return parseFields();
    }
    if (t.p === "[") {
      i++;
      const items = [];
      while (i < toks.length && !isP("]")) { items.push(parseUnion()); if (isP(",")) i++; }
      i++;
      return { k: "tuple", items };
    }
    if (t.w !== undefined) { i++; return /^\d+(?:\.\d+)?$/.test(t.w) ? { k: "lit", v: t.w } : { k: "ref", name: t.w }; }
    i++;
    return { k: "lit", v: "" };
  };
  const parsePostfix = () => {
    let a = parseAtom();
    while (isP("[") && toks[i + 1]?.p === "]") { i += 2; a = { k: "array", of: a }; }
    return a;
  };
  const parseUnion = () => {
    const items = [parsePostfix()];
    while (isP("|")) { i++; items.push(parsePostfix()); }
    return items.length === 1 ? items[0] : { k: "union", items };
  };
  // After the opening brace has been consumed.
  const parseFields = () => {
    const fields = new Map();
    while (i < toks.length && !isP("}")) {
      const t = toks[i];
      if (t?.p === ",") { i++; continue; }
      const key = t?.w ?? (t?.s !== undefined ? JSON.parse(t.s) : undefined);
      if (key === undefined) { i++; continue; }
      i++;
      let opt = false;
      if (isP("?")) { opt = true; i++; }
      if (!isP(":")) continue;
      i++;
      fields.set(key, { opt, type: parseUnion() });
    }
    i++;
    return { k: "obj", fields };
  };

  const types = new Map();
  while (i < toks.length) {
    const t = toks[i];
    const next = toks[i + 1];
    if (t?.w !== undefined && /^[A-Z][A-Za-z0-9]*$/.test(t.w) && next?.p === "{") {
      i += 2;
      types.set(t.w, parseFields());
    } else if (t?.w !== undefined && /^[A-Z][A-Za-z0-9]*$/.test(t.w) && next?.p === "=") {
      i += 2;
      types.set(t.w, parseUnion());
    } else i++;
  }
  return types;
}

const stripNull = (t) => (t.k === "union" ? { k: "union", items: t.items.filter((x) => !(x.k === "ref" && x.name === "null")) } : t);

/**
 * Flatten a named type into key paths and enum sets. Arrays add `[]`, record types add `*`.
 * @param {Map<string, any>} types
 * @param {string} rootName
 * @returns {{ required: Set<string>, optional: Set<string>, enums: Map<string, string[]> }}
 */
export function flatten(types, rootName) {
  const required = new Set();
  const optional = new Set();
  const enums = new Map();
  const seen = new Set();
  const visit = (t, p, depth) => {
    if (depth > 12) return;
    const u = stripNull(t);
    if (u.k === "lit") { enums.set(p, [u.v]); return; }
    if (u.k === "union") {
      const lits = u.items.filter((x) => x.k === "lit").map((x) => x.v);
      const others = u.items.filter((x) => x.k !== "lit");
      if (lits.length >= 1 && others.length === 0) { enums.set(p, [...lits].sort()); return; }
      for (const o of others) visit(o, p, depth + 1);
      return;
    }
    if (u.k === "ref") { const r = types.get(u.name); if (r && !seen.has(`${p}|${u.name}`)) { seen.add(`${p}|${u.name}`); visit(r, p, depth + 1); } return; }
    if (u.k === "array") return visit(u.of, `${p}[]`, depth + 1);
    if (u.k === "index") return visit(u.of, `${p}.*`, depth + 1);
    if (u.k === "obj") {
      for (const [k, f] of u.fields) {
        const fp = p ? `${p}.${k}` : k;
        (f.opt ? optional : required).add(fp);
        visit(f.type, fp, depth + 1);
      }
    }
  };
  const root = types.get(rootName);
  if (root) visit(root, "", 0);
  return { required, optional, enums };
}

/** Key paths of a JSON instance in the same notation (arrays `[]`, a record keyed by an unknown name `*` when told to). */
export function instancePaths(value, starPaths = new Set(), p = "", out = new Set()) {
  if (Array.isArray(value)) { for (const v of value) instancePaths(v, starPaths, `${p}[]`, out); return out; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (starPaths.has(p)) instancePaths(v, starPaths, `${p}.*`, out);
      else { const fp = p ? `${p}.${k}` : k; out.add(fp); instancePaths(v, starPaths, fp, out); }
    }
  }
  return out;
}
