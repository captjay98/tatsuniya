import { allStrings, allow, block, readPayload } from "./lib.mjs";

/**
 * no-secret-read (PreToolUse, read tools and shell). Never read .env files, private keys or credential files:
 * they are the owner's, and anything read lands in the model context, logs and transcripts.
 * .env.example is fine. A shell command that only asks git whether a path is ignored is fine.
 *
 * Patch 9 (20 Nov 2026): prose is not a read. Two shapes that cannot read a file are no longer matched on their text:
 *   1. the quoted words of an `echo` or `printf` statement (a double-quoted string with `$` or a backtick is kept, because it can run a command);
 *   2. the body of a heredoc with a QUOTED delimiter written to a file by `cat >` or `tee` (no expansion happens inside it).
 * A heredoc body is still blocked when a line of it starts a reader command and names a secret path (`cat .env`, `source .env`,
 * `. ./.env` ...). Heredocs fed to an interpreter (python, node, sh ...) are never skipped.
 * HONEST LIMIT: this is a text check. A script written with `cat > run.sh <<'E'` and run later is not caught by its body
 * unless the body names a reader and a secret path on one line. The write guards and the manifest are the other layers.
 */
const HOOK = "no-secret-read";
const payload = readPayload();
const strings = allStrings(payload.tool_input);
const SECRET =
  /(?:^|[\/\s"'=:<>(])(?:\.env(?:\.(?!example(?![\w.-]))[\w.-]+)?|\.dev\.vars|id_rsa|id_ed25519|id_ecdsa|\.npmrc|\.netrc)(?=$|[\s"';|&)<>])|\.pem(?=$|[\s"';|&)])|\.p12(?=$|[\s"';|&)])|\.aws\/credentials|\.ssh\/(?!known_hosts|config)\S+/;
// A reader command at the start of a line or statement (after `;`, `&`, `|`, `(` or `$(`), optionally behind sudo. Words inside prose do not count.
const READER = /(?:^|[;&|(]|\$\()\s*(?:sudo\s+)?(?:cat|head|tail|less|more|bat|source|grep|rg|sed|awk|cp|scp|base64|xxd|open|strings|od|python3?|node|ruby|perl|php|eval)\b/;
const DOT_SOURCE = /(?:^|[\s;&|])\.\s+\S*\.(?:env|dev\.vars)\b/;

// A text reads a secret when one line starts a reader command and names a secret path, or dot-sources one.
const readsSecret = (text) => text.split("\n").some((l) => (READER.test(l) && SECRET.test(l)) || DOT_SOURCE.test(l));

// Drop the body of `cat >file <<'TAG'` and `tee file <<'TAG'` heredocs (quoted delimiter, not piped to an interpreter) unless the body reads a secret.
const dropDataHeredocs = (text) => {
  const lines = text.split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const hd = /<<-?\s*(['"])(\w+)\1/.exec(line);
    const writer = /\b(?:cat|tee)\b/.test(line) && (/>>?\s*[^\s<>]/.test(line) || /\btee\b/.test(line));
    const piped = /\|\s*(?:sh|bash|zsh|python3?|node|perl|ruby|php)\b/.test(line);
    if (hd && writer && !piped) {
      let j = i + 1;
      const body = [];
      while (j < lines.length && lines[j].trim() !== hd[2]) body.push(lines[j++]);
      if (!readsSecret(body.join("\n"))) {
        out.push(line);
        i = j + 1;
        continue;
      }
    }
    out.push(line);
    i++;
  }
  return out.join("\n");
};

// Split into statements at unquoted `;`, `&&`, `||`, `|` and newlines.
const statements = (text) => {
  const segs = [];
  let cur = "";
  let q = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      cur += c;
      if (c === q && text[i - 1] !== "\\") q = null;
      continue;
    }
    if (c === "'" || c === '"') {
      q = c;
      cur += c;
      continue;
    }
    if (c === ";" || c === "\n" || c === "|" || (c === "&" && text[i + 1] === "&")) {
      segs.push(cur);
      cur = "";
      if ((c === "&" || c === "|") && text[i + 1] === c) i++;
      continue;
    }
    cur += c;
  }
  segs.push(cur);
  return segs;
};

// In an echo or printf statement, quoted words that cannot run a command (single quotes, or double quotes without `$` or a backtick) are replaced by "".
const stripProse = (stmt) => {
  if (!/^\s*(?:echo|printf)\b/.test(stmt)) return stmt;
  return stmt.replace(/'[^']*'|"[^"$`]*"/g, (quoted) => (/\s/.test(quoted) ? '""' : quoted));
};

for (const s of strings) {
  if (/^\s*git\s+check-ignore\b/.test(s)) continue;
  for (const stmt of statements(dropDataHeredocs(s))) {
    if (/^\s*git\s+check-ignore\b/.test(stmt)) continue;
    if (SECRET.test(stripProse(stmt)) || DOT_SOURCE.test(stmt)) {
      block(HOOK, `${s.trim().slice(0, 80)} reads a secret file (.env, key or credential file). Secrets are the owner's: ask Jamal for a value, or use .env.example for the names.`);
    }
  }
}
allow();
