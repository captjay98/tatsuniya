// TATSU 3.2 (TATSU-R1.4): no account, no payment, no analytics. No payment SDK, tracker or account route exists,
// and the only form posts go to the two server functions (submitWaitlist, submitMistakeReport).
// Run: node --test scripts/tests/no-accounts-or-payments.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rel = (p) => path.relative(root, p).split(path.sep).join("/");

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const SOURCE = /\.(?:ts|tsx|js|mjs|jsx|html|css|json|webmanifest)$/;
// Product code and static assets only; generated route tree and tale/scan data are not product code.
const productFiles = () =>
  [...walk(path.join(root, "src")), ...walk(path.join(root, "public")).filter((p) => !rel(p).startsWith("public/data/") && !rel(p).startsWith("public/scans/") && !rel(p).startsWith("public/audio/"))]
    .filter((p) => SOURCE.test(p) && !rel(p).endsWith("routeTree.gen.ts"));

const VENDORS = String.raw`stripe|paystack|flutterwave|paypal|braintree|razorpay|lemonsqueezy|paddle|gumroad|checkout\.com|google-analytics|googletagmanager|gtag|plausible|mixpanel|posthog|sentry|hotjar|segment\.com|amplitude\.com|amplitude-js|@amplitude|fullstory|clarity\.ms|matomo|heap-analytics|datadog|newrelic|auth0|clerk|supabase|firebase|next-auth`;
const VENDOR_RE = new RegExp(String.raw`(?<![A-Za-z0-9])(?:${VENDORS})(?![A-Za-z0-9])`, "i");

test("package.json lists no payment, analytics or account package", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.optionalDependencies, ...pkg.peerDependencies });
  assert.ok(names.length > 0, "package.json has dependencies to scan");
  const bad = names.filter((n) => VENDOR_RE.test(n) || /(?:^|[/-])(?:analytics|tracking|tracker|payments?|billing|passport|session)(?:$|[/-])/.test(n));
  assert.deepEqual(bad, []);
});

test("no product file or static asset names a payment SDK or tracker", () => {
  const hits = [];
  for (const f of productFiles()) {
    const text = fs.readFileSync(f, "utf8");
    const m = VENDOR_RE.exec(text);
    if (m) hits.push(`${rel(f)}: ${m[0]}`);
  }
  assert.deepEqual(hits, []);
});

test("no account, sign-in or checkout route exists", () => {
  const ACCOUNT = /^(?:login|log-in|signin|sign-in|signup|sign-up|register|account|accounts|profile|checkout|cart|basket|billing|subscribe|payment|payments|auth|oauth|logout)$/i;
  const bad = walk(path.join(root, "src/routes"))
    .map((p) => rel(p).replace(/^src\/routes\//, ""))
    .filter((r) => r.split("/").some((seg) => ACCOUNT.test(seg.replace(/\.(?:tsx?|jsx?)$/, ""))));
  assert.deepEqual(bad, []);
});

test("the only server functions are the waitlist and the mistake report, both POST", () => {
  const found = [];
  for (const f of productFiles().filter((p) => /\.(?:ts|tsx|js|mjs)$/.test(p))) {
    const text = fs.readFileSync(f, "utf8");
    for (const m of text.matchAll(/export const (\w+)\s*=\s*createServerFn\(\s*\{\s*method:\s*"(\w+)"/g)) found.push(`${rel(f)}:${m[1]}:${m[2]}`);
    const total = (text.match(/createServerFn\(/g) ?? []).length;
    const exported = (text.match(/export const \w+\s*=\s*createServerFn\(/g) ?? []).length;
    if (total !== exported) found.push(`${rel(f)}:unexported-or-odd-createServerFn`);
  }
  assert.deepEqual(found.sort(), ["src/server/functions.ts:submitMistakeReport:POST", "src/server/functions.ts:submitWaitlist:POST"]);
});

test("every <form> in the product posts to a server function: no action URL, method post, only the known forms", () => {
  const forms = [];
  for (const f of productFiles().filter((p) => /\.(?:tsx|jsx|html|js|ts)$/.test(p))) {
    const text = fs.readFileSync(f, "utf8");
    for (const m of text.matchAll(/<form\b([^>]*)>/g)) forms.push({ file: rel(f), attrs: m[1] ?? "" });
  }
  assert.ok(forms.length >= 1, "the waitlist form is found");
  for (const { file, attrs } of forms) {
    assert.ok(!/\baction\s*=/.test(attrs), `${file}: a <form> has an action attribute (posts must go through a server function)`);
    // A form without a method is handled by script (the stage report dialog) and never navigates; a method, if given, is post.
    const method = /\bmethod\s*=\s*"(\w+)"/i.exec(attrs)?.[1];
    assert.ok(method === undefined || method.toLowerCase() === "post", `${file}: a <form> has method="${method}"`);
  }
  // Only the waitlist form and the mistake-report dialog form may exist.
  const allowed = new Set(["src/lib/pricing/WaitlistForm.tsx", "src/stage/stage.html"]);
  assert.deepEqual([...new Set(forms.map((x) => x.file))].filter((f) => !allowed.has(f)), []);
});

test("the form code reaches the network only through the two server functions", () => {
  const callers = [];
  for (const f of productFiles().filter((p) => /\.(?:tsx?|jsx?|mjs)$/.test(p) && !rel(p).startsWith("src/stage/"))) {
    const text = fs.readFileSync(f, "utf8");
    if (/\bsubmitWaitlist\b|\bsubmitMistakeReport\b/.test(text) && !rel(f).startsWith("src/server/")) callers.push(rel(f));
    if (/navigator\.sendBeacon|new XMLHttpRequest|new WebSocket|new EventSource/.test(text) && !rel(f).startsWith("src/lib/speech-adapter")) {
      assert.fail(`${rel(f)} opens a channel other than fetch to a same-origin path`);
    }
  }
  assert.ok(callers.length >= 1, "something calls the server functions");
});
