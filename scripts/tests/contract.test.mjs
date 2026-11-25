// TATSU 1.6 (TATSU-R3.3; property TATSU-P5). The contract guard: every id of contract/stage-contract.json is in the reader DOM,
// every token is declared exactly once on :root, and a restored id that goes missing fails. Nothing in the real tree is written:
// every mutation is a string. Companion vitest file: tests/unit/StageContractTest.ts.
// Run: node --test scripts/tests/contract.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkContract, RESTORED_IDS, FORBIDDEN_IDS } from "../lib/contract-check.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const real = () => ({
  contract: JSON.parse(read("contract/stage-contract.json")),
  markup: read("src/stage/stage.html"),
  tokensCss: read("src/styles/tokens.css"),
  otherCss: allCss().filter((f) => f !== "src/styles/tokens.css").map(read),
});
function allCss(dir = "src") {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`;
    return e.isDirectory() ? allCss(p) : e.name.endsWith(".css") ? [p] : [];
  });
}

test("review S-7: the css the check reads includes src/stage/reader-phone.css and src/stage/reader.css", () => {
  const files = allCss();
  assert.ok(files.includes("src/stage/reader-phone.css"));
  assert.ok(files.includes("src/stage/reader.css"));
});

test("review S-7: a contract token declared again in reader-phone.css fails and names the token", () => {
  const r = real();
  const phone = read("src/stage/reader-phone.css");
  const out = checkContract({ ...r, otherCss: [...r.otherCss, `${phone}\n:root { --lamp: red; }`] });
  assert.ok(out.some((l) => l.includes("--lamp") && /outside tokens\.css/.test(l)), out.join("\n"));
});

test("the real tree passes: every id is in the DOM, every token is declared once on :root", () => {
  assert.deepEqual(checkContract(real()), []);
});

test("the restored ids are all in the contract and the forbidden Option B ids are in neither", () => {
  const { contract, markup } = real();
  for (const id of RESTORED_IDS) {
    assert.ok(contract.ids.includes(id), `${id} is in the contract`);
    assert.match(markup, new RegExp(`\\sid="${id}"`), `${id} is in the DOM`);
  }
  for (const id of FORBIDDEN_IDS) {
    assert.ok(!contract.ids.includes(id), `${id} is not in the contract`);
    assert.doesNotMatch(markup, new RegExp(`\\sid="${id}"`));
  }
});

test("mutation: a contract id removed from the markup fails and names the id", () => {
  const r = real();
  const out = checkContract({ ...r, markup: r.markup.replace('id="stage-cue"', 'id="renamed-cue"') });
  assert.ok(out.some((l) => l.includes("stage-cue") && /not in the DOM/.test(l)), out.join("\n"));
});

test("mutation: a restored id missing from the markup fails even if the contract lost it too", () => {
  const r = real();
  const contract = { ...r.contract, ids: r.contract.ids.filter((i) => i !== "sub-boko") };
  const out = checkContract({ ...r, contract, markup: r.markup.replace('id="sub-boko"', 'id="x-boko"') });
  assert.ok(out.some((l) => l.includes("sub-boko") && /restored/.test(l)), out.join("\n"));
});

test("mutation: a forbidden Option B id in the markup fails", () => {
  const r = real();
  const out = checkContract({ ...r, markup: r.markup.replace('id="stage-cue"', 'id="stage-cue"></div><div id="chk-ajami"') });
  assert.ok(out.some((l) => l.includes("chk-ajami")), out.join("\n"));
});

test("mutation: a token declared twice, or not on :root, fails and names the token", () => {
  const r = real();
  const twice = checkContract({ ...r, tokensCss: `${r.tokensCss}\n:root { --creep: 1; }\n` });
  assert.ok(twice.some((l) => l.includes("--creep") && /2 times|more than once/.test(l)), twice.join("\n"));
  const none = checkContract({ ...r, tokensCss: r.tokensCss.replace(/--dawn\s*:/g, "--dawn-x:") });
  assert.ok(none.some((l) => l.includes("--dawn") && /0 times|not declared/.test(l)), none.join("\n"));
  const off = checkContract({ ...r, tokensCss: r.tokensCss.replace(/:root\s*\{/, ".x {") });
  assert.ok(off.some((l) => /:root/.test(l)), off.join("\n"));
});

test("review S-6: a contract token declared again in another stylesheet (marketing.css) fails and names the token", () => {
  const r = real();
  const out = checkContract({ ...r, otherCss: [...r.otherCss, ":root { --lamp: red; }"] });
  assert.ok(out.some((l) => l.includes("--lamp") && /outside tokens\.css/.test(l)), out.join("\n"));
});

test("a token declared in a comment does not count as a declaration", () => {
  const r = real();
  const out = checkContract({ ...r, tokensCss: `/* --soot: red; */\n${r.tokensCss}` });
  assert.deepEqual(out, []);
});
