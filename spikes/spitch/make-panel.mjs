#!/usr/bin/env node
// Builds panel.html: a blind rating sheet for the native-speaker panel (plan section 9).
// Clips are shown under codes in a random order per rater; voice and spelling stay hidden.
// Ratings are saved by the rater as a JSON file (no server, works from file://).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const { clips, results } = JSON.parse(fs.readFileSync(path.join(here, "results.json"), "utf8"));
const items = results
  .filter((r) => !r.error)
  .map((r) => ({
    code: crypto.createHash("sha256").update(r.name).digest("hex").slice(0, 4).toUpperCase(),
    clip: r.clip,
    name: r.name,
  }));
// Copy each clip under its code so file names do not reveal the voice or spelling.
const blind = path.join(here, "blind");
fs.mkdirSync(blind, { recursive: true });
for (const it of items) fs.copyFileSync(path.join(here, "out", `${it.name}.mp3`), path.join(blind, `${it.code}.mp3`));
const shown = items.map(({ code, clip }) => ({ code, clip, file: `blind/${code}.mp3` }));
const text = Object.fromEntries(clips.map((c) => [c.id, c.modern]));

const html = `<!doctype html>
<html lang="ha">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tatsuniya · Gwajin sauraro / Listening test</title>
<style>
  :root{--bg:#f6f4ef;--card:#fff;--ink:#1d1b18;--muted:#5b574f;--line:#ddd7cc;--accent:#7a4a12;--on-accent:#fff}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}
  main{max-width:720px;margin:0 auto;padding:24px 16px 80px}
  h1{font-size:24px;margin:0 0 4px}
  p.sub{color:var(--muted);margin:0 0 20px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin-bottom:16px}
  .code{font-family:ui-monospace,monospace;font-weight:700;font-size:14px;color:var(--accent)}
  .text{font-size:18px;margin:8px 0 12px}
  audio{width:100%}
  fieldset{border:0;padding:0;margin:12px 0 0}
  legend{font-weight:600;font-size:14px;margin-bottom:4px}
  .scale{display:flex;gap:8px;flex-wrap:wrap}
  .scale label{display:flex;align-items:center;justify-content:center;min-width:48px;min-height:48px;border:1px solid var(--line);border-radius:8px;cursor:pointer;font-weight:600}
  .scale input{position:absolute;opacity:0;width:1px;height:1px}
  .scale input:checked+span{color:var(--on-accent)}
  .scale label:has(input:checked){background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
  .scale label:has(input:focus-visible){outline:3px solid var(--accent);outline-offset:2px}
  textarea,input[type=text]{width:100%;min-height:48px;border:1px solid var(--line);border-radius:8px;padding:10px;font:inherit}
  button{min-height:48px;padding:0 20px;border:0;border-radius:8px;background:var(--accent);color:var(--on-accent);font:inherit;font-weight:700;cursor:pointer}
  button:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
  .hint{font-size:14px;color:var(--muted)}
</style>
</head>
<body>
<main>
  <h1>Gwajin sauraro · Listening test</h1>
  <p class="sub">Tatsuniya, Story 86 (Auta da Dodo). ${items.length} short clips, about 20 minutes. Listen to each clip, then rate it from 1 (bad) to 5 (very good). Use headphones or a phone speaker, as you normally would. Clips are in a different order for each person.</p>
  <div class="card">
    <label for="rater"><b>Your name or initials</b></label>
    <input type="text" id="rater" autocomplete="off">
    <p class="hint">Device you are listening on (laptop, phone speaker, earbuds):</p>
    <input type="text" id="device" aria-label="Listening device" autocomplete="off">
  </div>
  <div id="list"></div>
  <button type="button" id="save">Save my ratings</button>
  <p class="hint" id="status" role="status"></p>
</main>
<script>
const ITEMS = ${JSON.stringify(shown)};
const TEXT = ${JSON.stringify(text)};
const QUESTIONS = [
  ["natural", "Naturalness · Yana kama da mutum?"],
  ["pronunciation", "Pronunciation · Furucin kalmomi"],
  ["rhythm", "Rhythm and tone of a storyteller · Salon tatsuniya"],
  ["listen10", "Would you listen to 10 minutes of this? · Za ka saurari minti goma?"],
];
const order = ITEMS.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const list = document.getElementById("list");
order.forEach((it, i) => {
  const c = document.createElement("section");
  c.className = "card";
  c.innerHTML = '<div class="code">Clip ' + (i + 1) + ' · ' + it.code + '</div>' +
    '<p class="text" lang="ha"></p><audio controls preload="none"></audio>' +
    QUESTIONS.map(([k, q]) => '<fieldset><legend>' + q + '</legend><div class="scale">' +
      [1, 2, 3, 4, 5].map((n) => '<label><input type="radio" name="' + it.code + '-' + k + '" value="' + n + '"><span>' + n + '</span></label>').join("") +
      '</div></fieldset>').join("") +
    '<fieldset><legend>Words that sound wrong · Kalmomin da ba daidai ba</legend><textarea name="' + it.code + '-words"></textarea></fieldset>';
  c.querySelector(".text").textContent = TEXT[it.clip];
  c.querySelector("audio").src = it.file;
  list.appendChild(c);
});
document.getElementById("save").addEventListener("click", () => {
  const rater = document.getElementById("rater").value.trim();
  if (!rater) { document.getElementById("status").textContent = "Please enter your name or initials first."; return; }
  const out = { rater, device: document.getElementById("device").value.trim(), date: new Date().toISOString(), ratings: [] };
  order.forEach((it, i) => {
    const r = { code: it.code, position: i + 1 };
    QUESTIONS.forEach(([k]) => { const v = document.querySelector('input[name="' + it.code + '-' + k + '"]:checked'); r[k] = v ? Number(v.value) : null; });
    r.words = document.querySelector('textarea[name="' + it.code + '-words"]').value.trim();
    out.ratings.push(r);
  });
  const missing = out.ratings.filter((r) => QUESTIONS.some(([k]) => r[k] === null)).length;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
  a.download = "ratings-" + rater.replace(/[^a-z0-9]+/gi, "-") + ".json";
  a.click();
  document.getElementById("status").textContent = "Saved. " + (missing ? missing + " clip(s) not fully rated." : "All clips rated.") + " Send the downloaded file back.";
});
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(here, "panel.html"), html);
// The key that maps codes back to voices stays out of panel.html.
fs.writeFileSync(path.join(here, "panel-key.json"), JSON.stringify(Object.fromEntries(items.map((i) => [i.code, i.name])), null, 2));
console.log(`panel.html written with ${items.length} clips; codes unique: ${new Set(items.map((i) => i.code)).size === items.length}`);
