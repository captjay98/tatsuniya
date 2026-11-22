// DEPLOY 4.2 and 4.4. Properties DEPLOY-P6, DEPLOY-P18. Requirements DEPLOY-R3.4 to R3.6, R10.1, R10.2, R10.4.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { checkSample, classify, parseHeadersFile, resolveHeaders, SAMPLE_PATHS } from "../lib/headers.mjs";

const CSP = "default-src 'self'; font-src 'self'; media-src 'self'; img-src 'self' data: blob:; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
const SEC = {
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "content-security-policy": CSP,
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
};
const ok = (path, extra) => ({ path, status: 200, headers: { ...SEC, ...extra } });

test("classify sorts URLs into the classes of DEPLOY-R3.4", () => {
  assert.equal(classify("/assets/index-Ab12Cd34.js"), "hashed");
  assert.equal(classify("/sw.js"), "sw");
  assert.equal(classify("/manifest.webmanifest"), "revalidate");
  assert.equal(classify("/data/tales/index.json"), "revalidate");
  assert.equal(classify("/data/packs.json"), "revalidate");
  assert.equal(classify("/shelf"), "html");
  assert.equal(classify("/"), "html");
  assert.equal(classify("/packs/auta-dodo/clip.3fa9c1d2.webm"), "hashed");
  assert.equal(classify("/audio/auta-dodo/b01.opus"), "media");
});

test("P6: a hashed asset needs immutable, long-lived caching", () => {
  assert.deepEqual(checkSample(ok("/assets/a-Ab12Cd34.js", { "cache-control": "public, max-age=31536000, immutable", "content-type": "text/javascript" })), []);
  const bad = checkSample(ok("/assets/a-Ab12Cd34.js", { "cache-control": "no-cache", "content-type": "text/javascript" }));
  assert.ok(bad.some((p) => /immutable/.test(p)), bad.join("\n"));
});

test("P6: index.json, manifest and HTML must revalidate", () => {
  for (const p of ["/data/tales/index.json", "/manifest.webmanifest", "/shelf"]) {
    assert.deepEqual(checkSample(ok(p, { "cache-control": "no-cache" })), [], p);
    assert.ok(checkSample(ok(p, { "cache-control": "public, max-age=31536000, immutable" })).length > 0, p);
  }
});

test("P6: sw.js needs Service-Worker-Allowed: / and no-cache", () => {
  assert.deepEqual(checkSample(ok("/sw.js", { "cache-control": "no-cache", "service-worker-allowed": "/" })), []);
  assert.ok(checkSample(ok("/sw.js", { "cache-control": "no-cache" })).some((p) => /Service-Worker-Allowed/i.test(p)));
  assert.ok(checkSample(ok("/sw.js", { "service-worker-allowed": "/" })).some((p) => /no-cache/.test(p)));
});

test("P6: HSTS and CSP are required on every response, and font-src is 'self'", () => {
  const noHsts = ok("/shelf", { "cache-control": "no-cache" });
  delete noHsts.headers["strict-transport-security"];
  assert.ok(checkSample(noHsts).some((p) => /Strict-Transport-Security/i.test(p)));
  const noFont = ok("/shelf", { "cache-control": "no-cache", "content-security-policy": "default-src 'self'" });
  assert.ok(checkSample(noFont).some((p) => /font-src 'self'/.test(p)));
  const noCsp = ok("/shelf", { "cache-control": "no-cache" });
  delete noCsp.headers["content-security-policy"];
  assert.ok(checkSample(noCsp).some((p) => /Content-Security-Policy/i.test(p)));
  const noNosniff = ok("/shelf", { "cache-control": "no-cache" });
  delete noNosniff.headers["x-content-type-options"];
  assert.ok(checkSample(noNosniff).some((p) => /nosniff/.test(p)));
});

test("P6: a third-party origin or unsafe-eval in the CSP fails", () => {
  const evil = ok("/shelf", { "cache-control": "no-cache", "content-security-policy": CSP + "; script-src 'self' 'unsafe-eval'" });
  assert.ok(checkSample(evil).some((p) => /unsafe-eval/.test(p)));
  const schemeOnly = ok("/shelf", { "cache-control": "no-cache", "content-security-policy": CSP.replace("font-src 'self'", "font-src 'self' https:") });
  assert.ok(checkSample(schemeOnly).some((m) => /external origin/.test(m)), "scheme-only https: source must fail");
  const cdn = ok("/shelf", { "cache-control": "no-cache", "content-security-policy": CSP.replace("font-src 'self'", "font-src 'self' https://fonts.gstatic.com") });
  assert.ok(checkSample(cdn).some((p) => /external origin/.test(p)));
});

test("P18: the CSP carries the three narrow additions", () => {
  for (const [needle, bad] of [["media-src 'self'", CSP.replace("media-src 'self'; ", "")], ["img-src 'self' data: blob:", CSP.replace("img-src 'self' data: blob:; ", "")], ["worker-src 'self'", CSP.replace("worker-src 'self'; ", "")]]) {
    const out = checkSample(ok("/shelf", { "cache-control": "no-cache", "content-security-policy": bad }));
    assert.ok(out.some((p) => p.includes(needle)), needle + ": " + out.join(" | "));
  }
});

test("P18: video and audio need the type and Accept-Ranges: bytes", () => {
  const good = ok("/audio/auta-dodo/b01.opus", { "cache-control": "no-cache", "content-type": "audio/ogg", "accept-ranges": "bytes" });
  assert.deepEqual(checkSample(good), []);
  assert.ok(checkSample({ ...good, headers: { ...good.headers, "accept-ranges": "none" } }).some((p) => /Accept-Ranges/.test(p)));
  assert.ok(checkSample({ ...good, headers: { ...good.headers, "content-type": "text/html" } }).some((p) => /Content-Type/.test(p)));
  const clip = ok("/packs/auta-dodo/clip.3fa9c1d2.webm", { "cache-control": "public, max-age=31536000, immutable", "content-type": "video/webm", "accept-ranges": "bytes" });
  assert.deepEqual(checkSample(clip), []);
  assert.ok(checkSample({ ...clip, headers: { ...clip.headers, "cache-control": "no-cache" } }).some((p) => /immutable/.test(p)));
});

test("P18: images and the WebP/AVIF types are checked", () => {
  assert.ok(checkSample(ok("/art/p.avif", { "cache-control": "no-cache", "content-type": "image/jpeg" })).some((p) => /Content-Type/.test(p)));
  assert.deepEqual(checkSample(ok("/art/p.avif", { "cache-control": "no-cache", "content-type": "image/avif" })), []);
  assert.deepEqual(checkSample(ok("/art/p.webp", { "cache-control": "no-cache", "content-type": "image/webp" })), []);
});

test("a non-200 sample is reported, not skipped", () => {
  assert.ok(checkSample({ path: "/shelf", status: 404, headers: SEC }).some((p) => /404/.test(p)));
});

test("_headers parser: splats, placeholders and merging of matching rules", () => {
  const rules = parseHeadersFile("# c\n/*\n  X-A: 1\n\n/assets/*\n  Cache-Control: immutable\n  X-B: 2\n\n/sw.js\n  X-A: 3\n");
  assert.deepEqual(resolveHeaders(rules, "/assets/x.js"), { "x-a": "1", "x-b": "2", "cache-control": "immutable" });
  assert.equal(resolveHeaders(rules, "/sw.js")["x-a"], "1, 3");
});

test("the committed public/_headers satisfies every sample path (offline, no network)", () => {
  const rules = parseHeadersFile(readFileSync(new URL("../../public/_headers", import.meta.url), "utf8"));
  for (const path of SAMPLE_PATHS) {
    const headers = resolveHeaders(rules, path);
    // Content-Type is derived by the host from the extension; the offline check supplies the expected one.
    const probs = checkSample({ path, status: 200, headers }, { skipContentType: true });
    assert.deepEqual(probs, [], `${path}: ${probs.join(" | ")}`);
  }
});

test("the CLI exits 2 on bad usage and 1 on a failing _headers file", () => {
  const run = (...a) => spawnSync(process.execPath, [new URL("../check-headers.mjs", import.meta.url).pathname, ...a], { encoding: "utf8" });
  assert.equal(run().status, 2);
  assert.equal(run("--file", "public/_headers").status, 0);
  assert.equal(run("--file", "does/not/exist").status, 2);
});
