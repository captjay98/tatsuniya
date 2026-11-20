import { allStrings, allow, block, readPayload } from "./lib.mjs";

/**
 * no-secret-read (PreToolUse, read tools and shell). Never read .env files, private keys or credential files:
 * they are the owner's, and anything read lands in the model context, logs and transcripts.
 * .env.example is fine. A shell command that only asks git whether a path is ignored is fine.
 */
const HOOK = "no-secret-read";
const payload = readPayload();
const strings = allStrings(payload.tool_input);
const SECRET =
  /(?:^|[\/\s"'=:<>(])(?:\.env(?:\.(?!example(?![\w.-]))[\w.-]+)?|\.dev\.vars|id_rsa|id_ed25519|id_ecdsa|\.npmrc|\.netrc)(?=$|[\s"';|&)<>])|\.pem(?=$|[\s"';|&)])|\.p12(?=$|[\s"';|&)])|\.aws\/credentials|\.ssh\/(?!known_hosts|config)\S+/;
for (const s of strings) {
  if (/^\s*git\s+check-ignore\b/.test(s)) continue;
  if (SECRET.test(s)) block(HOOK, `${s.trim().slice(0, 80)} reads a secret file (.env, key or credential file). Secrets are the owner's: ask Jamal for a value, or use .env.example for the names.`);
}
allow();
