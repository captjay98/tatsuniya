#!/usr/bin/env node
// scripts/review-board.mjs: builds the owner's end-of-run review site under review/ (git-ignored).
//
//   node scripts/review-board.mjs [--root <dir>] [--tales-dir public/data/tales]
//   cd review && python3 -m http.server 8000      (then open http://localhost:8000)
//
// Static files only: index.html, data.json, record.mjs, assets/. No server beyond `python3 -m http.server`.
// The owner records confirm/reject with `node review/record.mjs ...` (or the Export button in the page),
// which writes review/decisions.json. Nothing here signs a review: `node scripts/apply-review.mjs`
// does that, and only when the owner sets REVIEW_AS_OWNER=1 in his own shell.
//
// Honesty: every tale reads "Modern Boko draft" / "agent-checked"; fake narration is labelled fake;
// a section with nothing to show says why. No external request is made by the page.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, copyFileSync, statSync } from "node:fs";
import { dirname, join, resolve, basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(HERE, "..");
export const DEFAULT_TALES_DIR = "public/data/tales";

export const OWNER_DECISIONS = [
  { id: "nightmare-tsoro", title: "Nightmare (tsoro)", text: "Confirm the top fright level is shown as \"Nightmare (tsoro)\" and that the Hausa word \"tsoro\" is right." },
  { id: "ga-ta-nan", title: "'Ga ta nan'", text: "Confirm the opening ritual gate call 'Ga ta nan, ga ta nan ku' (src/stage/gate.js), the Hausa call the reader shows before a tale opens; it is a Tatsuniya feature, not part of the 1913-1914 text." },
  { id: "spitch-topup", title: "Spitch top-up", text: "Top up the Spitch balance so narration can run with the real provider. Until then audio is fake and marked BLOCKED." },
  { id: "deploy-login", title: "Deploy login", text: "Run `wrangler login` so D1 and the deploy can run. The run only leaves a deploy-ready state." },
];

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const haSha = (beats) => createHash("sha256").update(beats.map((b) => String(b.ha ?? "").trim()).join("\n")).digest("hex");

const readJson = (p, fallback = null) => {
  try { return JSON.parse(readFileSync(p, "utf8")); } catch { return fallback; }
};
const safeSlug = (s) => /^[a-z0-9-]+$/.test(s);

const copyAsset = (root, outDir, srcRel, destRel) => {
  const src = join(root, srcRel);
  if (!srcRel || !src.startsWith(root) || !existsSync(src) || !statSync(src).isFile()) return null;
  const dest = join(outDir, "assets", destRel);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  return "assets/" + destRel;
};

const frightTable = (f) => {
  const events = f?.events ?? [];
  const b = f?.budget ?? {};
  const peaks = events.filter((e) => e.score >= (b.peakThreshold ?? 4)).length;
  return {
    peakThreshold: b.peakThreshold ?? null,
    maxPeaks: b.maxPeaks ?? null,
    peaks,
    maxTotalScore: b.maxTotalScore ?? null,
    totalScore: events.reduce((a, e) => a + (e.score || 0), 0),
    minRecoverySeconds: b.minRecoverySeconds ?? null,
    maxVibrationPulses: b.maxVibrationPulses ?? null,
    vibrationPulses: events.filter((e) => e.kind === "haptic").length,
    withinBudget: events.length === 0 || (peaks <= (b.maxPeaks ?? Infinity) && events.reduce((a, e) => a + (e.score || 0), 0) <= (b.maxTotalScore ?? Infinity)),
  };
};

const narrationStatus = (root, slug) => {
  const real = readJson(join(root, "public/audio", slug, "manifest.json"));
  if (real && real.provider && real.provider !== "fake") return { status: "real", provider: real.provider, note: "Synthetic voice (Spitch). Not human narration.", entries: (real.entries || []).length };
  const fake = readJson(join(root, "build/narration-fake", slug, "manifest.json"));
  if (fake) return { status: "fake", provider: "fake", note: fake.warning || "fake provider: files are placeholder bytes, not audio", entries: (fake.entries || []).length };
  return { status: "none", provider: null, note: "No narration manifest yet. Real audio is BLOCKED until the Spitch top-up.", entries: 0 };
};

const collectQa = (root, outDir) => {
  const dir = join(root, "docs/evidence/qa");
  const viewports = { "360x800": [], "390x844": [], "1440x900": [] };
  if (existsSync(dir)) {
    for (const f of readdirSync(dir).sort()) {
      if (![".jpg", ".jpeg", ".png", ".webp"].includes(extname(f).toLowerCase())) continue;
      const m = f.match(/(\d{3,4}x\d{3,4})/);
      if (!m || !viewports[m[1]]) continue;
      const rel = copyAsset(root, outDir, `docs/evidence/qa/${f}`, `qa/${f}`);
      if (rel) viewports[m[1]].push({ file: f, path: rel });
    }
  }
  return viewports;
};

const collectDefects = (root) => {
  const p = join(root, "docs/evidence/qa/defects.md");
  if (!existsSync(p)) return [];
  return readFileSync(p, "utf8").split("\n").filter((l) => /^\s*[-*] /.test(l)).map((l) => l.replace(/^\s*[-*] /, "").trim());
};

const collectVoices = (root, outDir) => {
  const dir = join(root, "docs/narration/voice-samples");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.(opus|ogg|mp3|wav)$/i.test(f)).sort().map((f) => ({ voice: basename(f, extname(f)), path: copyAsset(root, outDir, `docs/narration/voice-samples/${f}`, `voices/${f}`) })).filter((v) => v.path);
};

export const collect = ({ root, talesDir = DEFAULT_TALES_DIR, outDir, now }) => {
  const dir = join(root, talesDir);
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
  const tales = [];
  for (const f of files) {
    const t = readJson(join(dir, f));
    if (!t || !t.slug || !safeSlug(t.slug) || !Array.isArray(t.beats)) continue;
    const pr = readJson(join(root, "corpus/proofread", `${t.slug}.proposals.json`), []);
    const props = new Map((Array.isArray(pr) ? pr : pr?.paragraphs ?? []).map((p) => [p.para, p]));
    const queue = t.beats.map((b) => {
      const p = props.get(b.n) ?? null;
      let scanCrop = p?.scan || b.scanCrop || null;
      let scanAsset = null;
      if (scanCrop) scanAsset = copyAsset(root, outDir, scanCrop, `scans/${t.slug}/${basename(scanCrop)}`);
      if (!scanAsset && scanCrop && p?.scan) scanCrop = `not fetched: ${p.scan} (run node scripts/fetch-scan.mjs)`;
      if (!scanCrop) scanCrop = `not fetched: scan page ${b.page ?? "?"} (run node scripts/fetch-scan.mjs)`;
      return {
        paragraph: b.n, page: p?.printedPage ?? b.page ?? null, lines: p?.lines ?? null, ocr: b.colonial1913 ?? "", proposed: b.ha ?? "",
        printProposed: p ? p.proposed ?? null : null, confidence: p?.confidence ?? "no proposal", scanCrop, scanAsset,
      };
    });
    const plates = Object.values(t.scenes || {}).map((s) => ({ id: s.id, label: s.label, src: s.src, brief: s.brief ?? null, aiAssisted: !!s.aiAssisted, asset: copyAsset(root, outDir, join("public", s.src || ""), `plates/${t.slug}/${basename(s.src || "")}`) }));
    tales.push({
      slug: t.slug,
      title: t.title?.en ?? t.slug,
      titleHa: t.title?.ha ?? "",
      label: "Modern Boko draft",
      checkedBy: "agent-checked",
      reviewStatus: t.review?.status ?? "retelling-draft",
      needsNativeReview: t.review?.needsNativeReview !== false,
      haSha256: haSha(t.beats),
      queue,
      plates,
      narration: narrationStatus(root, t.slug),
      fright: { level: t.fright?.level ?? null, dread: t.fright?.dread ?? [], silenceBefore: t.fright?.silenceBefore ?? [], events: t.fright?.events ?? [], table: frightTable(t.fright) },
    });
  }
  const ledger = readJson(join(root, "docs/RUN-LEDGER.json"));
  const blocked = (ledger?.blockers ?? []).filter((b) => b.open).map((b) => ({ id: b.id, stage: b.stage, reason: b.reason, ownerCommand: b.ownerCommand }));
  return {
    version: 1,
    builtAt: now,
    talesDir,
    tales,
    qa: { viewports: collectQa(root, outDir) },
    voices: collectVoices(root, outDir),
    defects: collectDefects(root),
    decisions: OWNER_DECISIONS,
    blocked,
    ledgerFound: !!ledger,
  };
};

// ---- record.mjs: the tiny local script that writes review/decisions.json ------------------------
export const RECORD_SCRIPT = `#!/usr/bin/env node
// Records the owner's decisions to decisions.json next to this file. No server needed.
//   node review/record.mjs <tale> <paragraph> confirm|reject [note...]
//   node review/record.mjs plate <tale> <sceneId> keep|reject
//   node review/record.mjs decision <id> confirm|reject [note...]
//   node review/record.mjs complete <tale>       (explicit: only after every paragraph is confirmed)
// It records a choice. It signs nothing: node scripts/apply-review.mjs does that, with REVIEW_AS_OWNER=1.
import { readFileSync, writeFileSync, existsSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const DIR = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(DIR, "data.json"), "utf8"));
const FILE = join(DIR, "decisions.json");
const die = (m) => { console.error("record: " + m); process.exit(2); };
const a = process.argv.slice(2);
const findTale = (s) => { if (!/^[a-z0-9-]+$/.test(s || "")) die("bad tale slug"); const t = data.tales.find((x) => x.slug === s); if (!t) die("unknown tale " + s); return t; };
const load = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { version: 1, tales: {}, global: {} });
const taleRec = (d, t) => (d.tales[t.slug] ||= { haSha256: t.haSha256, beats: {}, plates: {} });
const at = new Date().toISOString();
const d = load();
if (a[0] === "plate") {
  const t = findTale(a[1]);
  if (!t.plates.some((p) => p.id === a[2])) die("unknown plate " + a[2]);
  if (!["keep", "reject"].includes(a[3])) die("plate choice is keep or reject");
  taleRec(d, t).plates[a[2]] = a[3];
} else if (a[0] === "decision") {
  if (!data.decisions.some((x) => x.id === a[1])) die("unknown decision " + a[1]);
  if (!["confirm", "reject"].includes(a[2])) die("decision is confirm or reject");
  d.global[a[1]] = { decision: a[2], note: a.slice(3).join(" "), at };
} else if (a[0] === "complete") {
  taleRec(d, findTale(a[1])).complete = true;
} else {
  const t = findTale(a[0]);
  if (!t.queue.some((q) => String(q.paragraph) === a[1])) die("unknown paragraph " + a[1]);
  if (!["confirm", "reject"].includes(a[2])) die("choice is confirm or reject");
  const rec = { decision: a[2], at };
  if (a.length > 3) rec.note = a.slice(3).join(" ");
  taleRec(d, t).beats[a[1]] = rec;
}
writeFileSync(FILE + ".tmp", JSON.stringify(d, null, 2) + "\\n");
renameSync(FILE + ".tmp", FILE);
console.log("recorded: " + a.join(" "));
`;

// ---- html ----------------------------------------------------------------------------------------
const section = (id, title, body) => `<section id="${id}"><h2>${esc(title)}</h2>${body}</section>`;

export const renderHtml = (d) => {
  const nav = ["proofreading", "plates", "voices", "qa", "fright", "defects", "decisions", "blocked"].map((s) => `<a href="#${s}">${s}</a>`).join(" ");
  const talesOrEmpty = (fn, what) => (d.tales.length ? d.tales.map(fn).join("") : `<p class="empty">No compiled tales found in ${esc(d.talesDir)}. ${esc(what)} appears once a tale is compiled.</p>`);

  const proof = talesOrEmpty((t) => `<details open><summary>${esc(t.title)} <code>${esc(t.slug)}</code> <span class="tag">${esc(t.label)}</span> <span class="tag">${esc(t.checkedBy)}</span></summary>
<p class="small">Status: ${esc(t.reviewStatus)}; needs native review: ${t.needsNativeReview ? "yes" : "no"}; text hash <code>${esc(t.haSha256.slice(0, 12))}</code></p>
<table><thead><tr><th>¶</th><th>OCR text (1913 print)</th><th>Scan page, agent's print check</th><th>Proposed modern Boko</th><th>Your decision</th></tr></thead><tbody>
${t.queue.map((q) => `<tr data-tale="${esc(t.slug)}" data-n="${esc(q.paragraph)}"><td>${esc(q.paragraph)}<br><span class="small">p.${esc(q.page ?? "?")}</span></td><td lang="ha">${esc(q.ocr)}</td><td>${q.scanAsset ? `<img loading="lazy" src="${esc(q.scanAsset)}" alt="scan crop, paragraph ${esc(q.paragraph)}">` : ""}<code>${esc(q.scanCrop)}</code>${q.lines ? `<br><span class="small">lines ${esc(q.lines)}</span>` : ""}<br><span class="small">agent-checked, ${esc(q.confidence)}${q.confidence === "likely" || q.confidence === "unreadable" ? " (you must check)" : ""}</span>${q.printProposed != null ? `<br><span lang="ha">${esc(q.printProposed)}</span>` : ""}</td><td lang="ha">${esc(q.proposed)}</td><td><button data-decision="confirm">confirm</button> <button data-decision="reject">reject</button><br><code class="cmd">node review/record.mjs ${esc(t.slug)} ${esc(q.paragraph)} confirm</code></td></tr>`).join("\n")}
</tbody></table></details>`, "The Hausa proofreading queue");

  const plates = talesOrEmpty((t) => `<h3>${esc(t.title)}</h3><div class="grid">${t.plates.length ? t.plates.map((p) => `<figure data-tale="${esc(t.slug)}" data-plate="${esc(p.id)}">${p.asset ? `<img loading="lazy" src="${esc(p.asset)}" alt="plate ${esc(p.label)}">` : `<div class="ph">not rendered yet</div>`}<figcaption>${esc(p.label)} <code>${esc(p.src)}</code>${p.aiAssisted ? " · AI-assisted art" : ""}<br><button data-plate-decision="keep">keep</button> <button data-plate-decision="reject">reject</button></figcaption></figure>`).join("") : `<p class="empty">No scenes in this tale yet.</p>`}</div>`, "The plate gallery");

  const voices = `<p>Fake narration files are placeholder bytes, not audio. Real audio needs the Spitch top-up.</p>
${d.voices.length ? `<ul>${d.voices.map((v) => `<li>${esc(v.voice)} <audio controls preload="none" src="${esc(v.path)}"></audio></li>`).join("")}</ul>` : `<p class="empty">No voice samples found in docs/narration/voice-samples.</p>`}
${d.tales.length ? `<table><thead><tr><th>Tale</th><th>Narration</th><th>Provider</th><th>Note</th></tr></thead><tbody>${d.tales.map((t) => `<tr><td>${esc(t.slug)}</td><td><strong>${esc(t.narration.status)}</strong></td><td>${esc(t.narration.provider ?? "none")}</td><td>${esc(t.narration.note)}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">No tales, so no narration status.</p>`}`;

  const vps = Object.entries(d.qa.viewports);
  const qa = vps.some(([, a]) => a.length)
    ? vps.map(([vp, a]) => `<h3>${esc(vp)}</h3><div class="grid">${a.length ? a.map((s) => `<figure><img loading="lazy" src="${esc(s.path)}" alt="${esc(s.file)}"><figcaption>${esc(s.file)}</figcaption></figure>`).join("") : `<p class="empty">No screenshots at ${esc(vp)}.</p>`}</div>`).join("")
    : `<p class="empty">No QA screenshots found in docs/evidence/qa. Run node scripts/qa-matrix.mjs.</p>`;

  const fright = talesOrEmpty((t) => {
    const tb = t.fright.table;
    const bars = t.fright.dread.map((v, i) => `<span class="bar" title="beat ${i + 1}: ${esc(v)}" style="height:${Math.round(Math.max(0, Math.min(1, v)) * 60) + 2}px"></span>`).join("");
    return `<h3>${esc(t.title)} <span class="tag">${esc(t.fright.level ?? "no level")}</span></h3><div class="curve">${bars || '<span class="empty">no dread curve</span>'}</div>
<table><thead><tr><th>Budget</th><th>Limit</th><th>This tale</th></tr></thead><tbody>
<tr><td>Peaks (score ≥ ${esc(tb.peakThreshold)})</td><td>${esc(tb.maxPeaks)}</td><td>${esc(tb.peaks)}</td></tr>
<tr><td>Total score</td><td>${esc(tb.maxTotalScore)}</td><td>${esc(tb.totalScore)}</td></tr>
<tr><td>Vibration pulses</td><td>${esc(tb.maxVibrationPulses)}</td><td>${esc(tb.vibrationPulses)}</td></tr>
<tr><td>Min recovery (s)</td><td>${esc(tb.minRecoverySeconds)}</td><td>n/a</td></tr></tbody></table>
<p class="small">Silence before beats: ${esc(t.fright.silenceBefore.join(", ") || "none")}. Within budget: ${tb.withinBudget ? "yes" : "NO"}.</p>`;
  }, "The fright curve");

  const defects = d.defects.length ? `<ul>${d.defects.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="empty">No defects list found at docs/evidence/qa/defects.md.</p>`;
  const decisions = `<ul>${d.decisions.map((x) => `<li data-decision-id="${esc(x.id)}"><strong>${esc(x.title)}</strong>: ${esc(x.text)}<br><button data-global="confirm">confirm</button> <button data-global="reject">reject</button> <code class="cmd">node review/record.mjs decision ${esc(x.id)} confirm</code></li>`).join("")}</ul>`;
  const blocked = d.blocked.length
    ? `<table><thead><tr><th>Item</th><th>Why</th><th>Owner command or decision</th></tr></thead><tbody>${d.blocked.map((b) => `<tr><td>${esc(b.id)}${b.stage ? ` [${esc(b.stage)}]` : ""}</td><td>${esc(b.reason)}</td><td><code>${esc(b.ownerCommand)}</code></td></tr>`).join("")}</tbody></table>`
    : `<p class="empty">${d.ledgerFound ? "No BLOCKED items are open in docs/RUN-LEDGER.json." : "No BLOCKED list: docs/RUN-LEDGER.json was not found, so nothing is claimed either way."}</p>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tatsuniya review board</title>
<style>
body{font:15px/1.5 system-ui,sans-serif;margin:0 auto;max-width:1200px;padding:16px;background:#141210;color:#eee}
a{color:#e8b86a} nav{position:sticky;top:0;background:#141210;padding:8px 0;border-bottom:1px solid #444}
table{border-collapse:collapse;width:100%} td,th{border:1px solid #444;padding:6px;vertical-align:top;text-align:left}
code{font-size:12px;color:#bbb} .tag{background:#3a3226;border-radius:4px;padding:1px 6px;font-size:12px}
.small{font-size:12px;color:#aaa} .empty{color:#e8b86a} .grid{display:flex;flex-wrap:wrap;gap:12px} figure{margin:0;max-width:260px}
img{max-width:100%;height:auto} .ph{background:#2a2622;padding:40px 8px;text-align:center}
.curve{display:flex;align-items:flex-end;gap:3px;height:64px} .bar{width:10px;background:#c0563b;display:inline-block}
button{min-height:44px;min-width:44px;padding:4px 10px} button.on{background:#e8b86a;color:#000}
</style></head><body>
<h1>Tatsuniya review board</h1>
<p>Built ${esc(d.builtAt)}. Every tale here is a <strong>Modern Boko draft</strong>, <strong>agent-checked</strong>, not reviewed. Only you can sign, by running <code>REVIEW_AS_OWNER=1 node scripts/apply-review.mjs</code> in your own shell.</p>
<p class="small">Serve it: <code>cd review &amp;&amp; python3 -m http.server 8000</code>. Record a choice: click a button (then Export: the browser saves decisions.json to your Downloads folder, move it to <code>review/</code>, or pass <code>--decisions &lt;path&gt;</code> to apply-review) or run <code>node review/record.mjs &lt;tale&gt; &lt;paragraph&gt; confirm|reject</code>, which writes <code>review/decisions.json</code>.</p>
<nav>${nav} <button id="export">Export decisions.json</button></nav>
${section("proofreading", "Hausa proofreading queue", proof)}
${section("plates", "Plate gallery", plates)}
${section("voices", "Voice samples and narration status (fake vs real)", voices)}
${section("qa", "QA screenshot sets (360x800, 390x844, 1440x900)", qa)}
${section("fright", "Fright curve and dread budget", fright)}
${section("defects", "Defects", defects)}
${section("decisions", "Decisions that need your confirmation", decisions)}
${section("blocked", "BLOCKED (with the exact command)", blocked)}
<script>
(function(){
var d={version:1,tales:{},global:{}};
var data=null;
function rec(t){return d.tales[t]=d.tales[t]||{beats:{},plates:{}};}
document.addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var tr=b.closest("tr[data-tale]"),fg=b.closest("figure[data-plate]"),li=b.closest("li[data-decision-id]");
 var at=new Date().toISOString();
 if(b.dataset.decision&&tr){rec(tr.dataset.tale).beats[tr.dataset.n]={decision:b.dataset.decision,at:at};mark(b);}
 else if(b.dataset.plateDecision&&fg){rec(fg.dataset.tale).plates[fg.dataset.plate]=b.dataset.plateDecision;mark(b);}
 else if(b.dataset.global&&li){d.global[li.dataset.decisionId]={decision:b.dataset.global,at:at};mark(b);}
 else if(b.id==="export"){fetch("data.json").then(function(r){return r.json();}).then(function(j){
   j.tales.forEach(function(t){if(d.tales[t.slug])d.tales[t.slug].haSha256=t.haSha256;});
   var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"}));a.download="decisions.json";a.click();});}
});
function mark(b){Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"),function(x){x.classList.remove("on");});b.classList.add("on");}
})();
</script>
</body></html>
`;
};

export const buildBoard = ({ root = DEFAULT_ROOT, talesDir = DEFAULT_TALES_DIR, now = new Date().toISOString() } = {}) => {
  const outDir = join(root, "review");
  mkdirSync(outDir, { recursive: true });
  const data = collect({ root, talesDir, outDir, now });
  writeFileSync(join(outDir, "data.json"), JSON.stringify(data, null, 2) + "\n");
  writeFileSync(join(outDir, "index.html"), renderHtml(data));
  writeFileSync(join(outDir, "record.mjs"), RECORD_SCRIPT);
  return { outDir, data };
};

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const val = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const root = val("--root") ? resolve(val("--root")) : DEFAULT_ROOT;
  const r = buildBoard({ root, talesDir: val("--tales-dir") || DEFAULT_TALES_DIR });
  console.log(`review board: ${r.data.tales.length} tales, ${r.data.blocked.length} blocked, ${r.data.defects.length} defects -> ${r.outDir}/index.html`);
  console.log("serve it: cd review && python3 -m http.server 8000");
}
