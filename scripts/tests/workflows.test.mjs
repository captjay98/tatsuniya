// Static checks on the eight .kiro/workflows/*.workflow.json files (D24). No network, no credits, no workflow is run.
// Shape checked against the five existing files: kiro-cli has no workflow validate command (see docs/AUTOPILOT.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { STAGE_WORKFLOWS } from "../ledger.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WF_DIR = join(ROOT, ".kiro/workflows");
const AGENT_DIR = join(ROOT, ".kiro/agents");
const OPUS = "claude-opus-5.5";
const REVIEWERS = ["tatsuniya-reviewer", "tale-auditor", "visual-reviewer"];
const SEVEN = [
  "compile-and-audit-a-tale", "deliver-spec-tasks", "demo-rehearsal", "deploy-and-verify", "narrate-a-tale",
  "render-plates", "submission-readiness", "visual-gate",
];

const files = readdirSync(WF_DIR).filter((f) => f.endsWith(".workflow.json")).sort();
const wfs = new Map(files.map((f) => [f.replace(/\.workflow\.json$/, ""), JSON.parse(readFileSync(join(WF_DIR, f), "utf8"))]));
const agents = new Map(readdirSync(AGENT_DIR).filter((f) => f.endsWith(".json")).map((f) => [f.replace(/\.json$/, ""), JSON.parse(readFileSync(join(AGENT_DIR, f), "utf8"))]));

const walk = (steps, fn, parent = null) => {
  for (const s of steps ?? []) {
    fn(s, parent);
    walk(s.steps, fn, s);
    walk(s.branches, fn, s);
  }
};
const all = (fn) => { for (const [n, w] of wfs) walk(w.steps, (s, p) => fn(n, s, p)); };

test("the eight workflows are exactly the files in .kiro/workflows", () => {
  assert.deepEqual([...wfs.keys()], SEVEN);
  assert.equal(files.length, 8);
  for (const [n, w] of wfs) assert.equal(w.name, n, `${n}: name matches file`);
});

test("every workflow is flat: no step refers to another workflow", () => {
  all((n, s) => {
    assert.ok(["step", "repeat", "parallel"].includes(s.type), `${n} ${s.id}: unknown type ${s.type}`);
    assert.ok(!("workflow" in s) && s.type !== "workflow", `${n} ${s.id}: nested workflows are not supported`);
  });
});

test("every agent named in every workflow exists in .kiro/agents", () => {
  let seen = 0;
  all((n, s) => {
    if (s.type !== "step") return;
    assert.ok(s.agent && (agents.has(s.agent) || s.agent.startsWith("wf-")), `${n} step ${s.id}: unknown agent ${s.agent}`);
    seen++;
  });
  assert.ok(seen >= 20, `found ${seen} agent steps`);
});

test("every reviewer-lane step uses claude-opus-5.5; every other step is auto (built-in wf-* agents are auto and cheap)", () => {
  all((n, s) => {
    if (s.type !== "step") return;
    if (s.agent.startsWith("wf-")) {
      assert.equal(s.modelId, "auto", `${n} step ${s.id} (${s.agent}) built-in agents run on auto`);
      return;
    }
    const want = REVIEWERS.includes(s.agent) ? OPUS : "auto";
    assert.equal(agents.get(s.agent).model, want, `${s.agent} agent model`);
    assert.equal(s.modelId, want, `${n} step ${s.id} (${s.agent}) modelId`);
  });
});

test("every loop has maxIterations (1 to 2, credit cap of 19 Nov), an onMaxIterations of pause or continue, and a stopWhen", () => {
  let loops = 0;
  all((n, s) => {
    if (s.type !== "repeat") return;
    loops++;
    assert.ok(Number.isInteger(s.maxIterations) && s.maxIterations >= 1 && s.maxIterations <= 2, `${n} ${s.id}: maxIterations`);
    assert.ok(["pause", "continue"].includes(s.onMaxIterations), `${n} ${s.id}: onMaxIterations`);
    assert.ok(typeof s.stopWhen === "string" && s.stopWhen.includes("{{"), `${n} ${s.id}: stopWhen`);
  });
  assert.ok(loops >= 4, "render-plates and visual-gate add loops");
});

test("no step prompt tells an agent to commit except the engineer; every prompt states the branch rule or never-commit", () => {
  all((n, s) => {
    if (s.type !== "step") return;
    const p = s.prompt;
    assert.doesNotMatch(p, /\b(git commit|commit (the|your|all) |make a commit|then commit)\b/i, `${n} ${s.id}: tells an agent to commit`);
    assert.match(p, /Never (commit or )?push/i, `${n} ${s.id}: lacks the never-push rule`);
    if (s.agent === "tatsuniya-engineer") {
      assert.match(p, /autopilot\/run-1/, `${n} ${s.id}: engineer prompt must carry the branch rule`);
      assert.doesNotMatch(p, /Never commit or push/, `${n} ${s.id}: contradicts the branch rule`);
    } else {
      assert.match(p, /Never commit/i, `${n} ${s.id}: only the engineer may commit`);
    }
    assert.match(p, /\.kiro\/hooks/, `${n} ${s.id}: owner-only rule`);
  });
});

test("render-plates and visual-gate: inputs are exactly the documented ones, each documented in docs/AUTOPILOT.md", () => {
  assert.deepEqual(Object.keys(wfs.get("render-plates").inputs), ["tale"]);
  assert.deepEqual(Object.keys(wfs.get("visual-gate").inputs), ["screens", "label"]);
  assert.ok(Object.keys(wfs.get("narrate-a-tale").inputs).includes("maxUsd"), "narrate-a-tale takes the cost cap");
  const doc = readFileSync(join(ROOT, "docs/AUTOPILOT.md"), "utf8");
  for (const wf of ["render-plates", "visual-gate", "narrate-a-tale"]) {
    const row = doc.split("\n").find((l) => l.startsWith("|") && l.includes(`\`${wf}\``) && l.includes("input"));
    const rowOrLine = row ?? doc.split("\n").find((l) => l.includes(`\`${wf}\``) && /inputs?:/i.test(l));
    assert.ok(rowOrLine, `AUTOPILOT.md lacks an inputs line for ${wf}`);
    for (const i of Object.keys(wfs.get(wf).inputs)) assert.ok(rowOrLine.includes(`\`${i}\``), `${wf} input ${i} is not documented`);
  }
});

test("every placeholder {{x.output}} and {{input}} in a prompt names a real input or an earlier step id", () => {
  for (const [n, w] of wfs) {
    const ids = new Set(Object.keys(w.inputs ?? {}));
    walk(w.steps, (s) => {
      // document order: a prompt may name only inputs and steps that came before it (stopWhen is not a prompt and may name loop steps)
      for (const m of String(s.prompt ?? "").matchAll(/\{\{\s*([A-Za-z0-9_-]+)(?:\.output)?\s*\}\}/g)) assert.ok(ids.has(m[1]), `${n} ${s.id}: placeholder ${m[1]} is not an input or an earlier step`);
      ids.add(s.id);
    });
  }
});

test("demo-rehearsal: inputs url and script, read-only lanes, opus aggregator that fixes nothing, docs/demo-script.md exists", () => {
  const w = wfs.get("demo-rehearsal");
  assert.deepEqual(Object.keys(w.inputs), ["url", "script"]);
  const ag = []; walk(w.steps, (s) => s.agent && ag.push(s.agent));
  assert.ok(ag.includes("visual-reviewer") && ag.includes("tatsuniya-qa") && ag.at(-1) === "tatsuniya-reviewer");
  assert.ok(!ag.includes("tatsuniya-engineer"), "rehearsal never fixes");
  const text = JSON.stringify(w);
  for (const s of ["360x800", "first 20 seconds", "lamp", "Listen", "Source", "PASS", "FAIL", "time slot", "VERDICT:", "docs/evidence/qa/demo", "never fix"]) assert.ok(text.includes(s), `demo-rehearsal lacks ${s}`);
  const doc = readFileSync(join(ROOT, "docs/demo-script.md"), "utf8");
  for (const s of ["0:00", "Nightmare", "1913", "Full Dark", ".kiro", "no copyrighted music"]) assert.ok(doc.includes(s), `demo-script lacks ${s}`);
  const a = readFileSync(join(ROOT, "docs/AUTOPILOT.md"), "utf8");
  assert.match(a, /Dead-Air/); assert.match(a, /cowboys-vs-wizards/); assert.match(a, /1 percent/); assert.match(a, /not run/);
});

test("compile-and-audit-a-tale enriches with the sound-designer in parallel with fright and briefs", () => {
  const enrich = wfs.get("compile-and-audit-a-tale").steps.find((s) => s.id === "enrich");
  assert.equal(enrich.type, "parallel");
  assert.deepEqual(enrich.branches.map((b) => b.agent).sort(), ["fright-director", "plate-brief-writer", "sound-designer"]);
});

test("render-plates: brief, render, reviewer loop of at most 2 retries, owner decision for what stays rejected", () => {
  const w = wfs.get("render-plates");
  const agentsInOrder = [];
  walk(w.steps, (s) => s.agent && agentsInOrder.push(s.agent));
  assert.equal(agentsInOrder[0], "plate-brief-writer");
  assert.ok(agentsInOrder.includes("plate-renderer") && agentsInOrder.includes("visual-reviewer"));
  const loop = w.steps.find((s) => s.type === "repeat");
  assert.ok(loop && loop.maxIterations <= 1, "retry loop: first review plus at most 1 retry");
  const text = JSON.stringify(w);
  for (const s of ["owner decision", "build/art-scratch", "config/pack.json", "gemini-nano-banana-2.1", "render-plate.mjs", "gemini-4-hydrogen-high", "--print-timeout 300s", "accept-edits",
    "EMPTY", "transparent", "orca status", "baby-witch-town", "review/plates", "manifest"]) assert.ok(text.includes(s), `render-plates lacks ${s}`);
});

test("visual-gate: matrix, review against the mock and the rules, engineer fixes, at most 2 rounds then pause", () => {
  const w = wfs.get("visual-gate");
  const loop = w.steps.find((s) => s.type === "repeat");
  assert.equal(loop.maxIterations, 2);
  assert.equal(loop.onMaxIterations, "pause");
  const text = JSON.stringify(w);
  for (const s of ["scripts/qa-matrix.mjs", "360x800", "390x844", "1440x900", "READ-R19", "art-direction", "design-quality", "marketing-design-taste",
    "docs/evidence/visual/ui-", "VERDICT:"]) assert.ok(text.includes(s), `visual-gate lacks ${s}`);
  const ag = []; walk(w.steps, (s) => s.agent && ag.push(s.agent));
  for (const a of ["tatsuniya-qa", "visual-reviewer", "tatsuniya-engineer"]) assert.ok(ag.includes(a), `visual-gate lacks ${a}`);
});

test("narrate-a-tale: dry-run estimate, then a live run only with key and cap, key probe, 402 falls back to fake, key never printed", () => {
  const text = JSON.stringify(wfs.get("narrate-a-tale"));
  for (const s of ["--dry-run", "--max-usd", "SPITCH_API_KEY", "--probe", "402", "BLOCKED", "--provider fake", "2.50"]) assert.ok(text.includes(s), `narrate-a-tale lacks ${s}`);
  assert.doesNotMatch(text, /never makes a live Spitch call|LIVE RUN: BLOCKED \(owner input/i);
  assert.match(text, /never print|never echo/i);
});

test("the ledger names which workflow runs each stage, and every name is a real workflow file", () => {
  assert.deepEqual(Object.keys(STAGE_WORKFLOWS), ["S0", "S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"]);
  for (const [st, list] of Object.entries(STAGE_WORKFLOWS)) for (const w of list) assert.ok(wfs.has(w), `${st}: ${w} is not a workflow file`);
  assert.deepEqual(STAGE_WORKFLOWS.S4, ["compile-and-audit-a-tale", "render-plates", "narrate-a-tale", "visual-gate"]);
  assert.deepEqual(STAGE_WORKFLOWS.S5, STAGE_WORKFLOWS.S4);
  assert.deepEqual(STAGE_WORKFLOWS.S7, ["deliver-spec-tasks", "visual-gate"]);
  assert.deepEqual(STAGE_WORKFLOWS.S8, ["deploy-and-verify"]);
  assert.deepEqual(STAGE_WORKFLOWS.S9, ["visual-gate", "demo-rehearsal", "submission-readiness"]);
  assert.deepEqual(STAGE_WORKFLOWS.S10, [], "S10 is scripts, not a workflow");
  for (const s of ["S1", "S2", "S3", "S6"]) assert.deepEqual(STAGE_WORKFLOWS[s], ["deliver-spec-tasks"]);
});

test("docs/AUTOPILOT.md and the autopilot-run skill agree with the ledger map and explain why three things are not workflows", () => {
  const doc = readFileSync(join(ROOT, "docs/AUTOPILOT.md"), "utf8");
  const skill = readFileSync(join(ROOT, ".kiro/skills/autopilot-run/SKILL.md"), "utf8");
  for (const [st, list] of Object.entries(STAGE_WORKFLOWS)) {
    if (!list.length) continue;
    const row = doc.split("\n").find((l) => l.startsWith(`| ${st} `) || l.startsWith(`| ${st}`));
    assert.ok(row, `AUTOPILOT.md lacks a ${st} row`);
    for (const w of list) assert.ok(row.includes(`\`${w}\``), `AUTOPILOT.md ${st} row lacks ${w}`);
  }
  assert.match(doc, /Why the review pack, the morning report and run-the-whole-stage are not workflows/i);
  assert.match(doc, /nested workflows/i);
  for (const w of SEVEN) assert.ok(skill.includes(w), `skill lacks ${w}`);
  assert.ok(existsSync(join(WF_DIR, "render-plates.workflow.json")));
});

// ---- pass 2: write paths, loop order, terms caveat, commit permissions ----
const globRe = (g) => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
const canWrite = (agent, path) => {
  for (const r of agent.permissions.rules) {
    if (r.capability !== "fs_write" || r.effect !== "deny") continue;
    if (r.match.some((g) => globRe(g).test(path)) && !(r.exclude ?? []).some((g) => globRe(g).test(path))) return false;
  }
  return true;
};
const sample = (p) => p.replace(/\{\{[a-z]+\}\}/g, "x").replace(/<[a-z-]+>/g, "y");

test("every path a step prompt tells its agent to write is allowed by that agent's fs_write rules", () => {
  let checked = 0;
  all((n, s) => {
    if (s.type !== "step" || s.agent.startsWith("wf-")) return;
    const re = /\b(?:Write|write|Append[^.]{0,60}? to|Write the [a-z ]+ to|Write the single verdict line into|copy into|copied into|into) `?((?:docs|review|public|art|build|\.kiro\/workflow-output)\/[A-Za-z0-9_./{}<>-]+)/g;
    for (const m of s.prompt.matchAll(re)) {
      const path = sample(m[1].replace(/[.,]+$/, ""));
      checked++;
      assert.ok(canWrite(agents.get(s.agent), path), `${n} ${s.id}: ${s.agent} may not write ${m[1]}`);
    }
  });
  assert.ok(checked >= 8, `only ${checked} write paths found`);
});

test("render-plates: first review before the loop, loop is retry then review, at most 1 round, terms caveat kept, per-scene scratch", () => {
  const w = wfs.get("render-plates");
  const ids = w.steps.map((s) => s.id);
  assert.deepEqual(ids, ["briefs", "render", "review-first", "plate-review-loop", "gallery"]);
  const loop = w.steps[3];
  assert.equal(loop.maxIterations, 1);
  assert.deepEqual(loop.steps.map((s) => s.id), ["retry", "review"]);
  const text = JSON.stringify(w);
  assert.match(text, /commercial-use terms NOT confirmed by the owner/);
  assert.match(text, /build\/art-scratch\/\{\{tale\}\}\/<scene>\//);
  assert.ok(w.steps[4].prompt.includes("NOT confirmed"), "gallery states the terms caveat");
});

test("engineer may commit only through add-by-name and commit -m; amend, no-verify, add -A, push, reset stay denied; nobody else may commit", () => {
  for (const [n, a] of agents) {
    const allow = a.permissions.rules.filter((r) => r.capability === "shell" && r.effect === "allow").flatMap((r) => r.match);
    const deny = a.permissions.rules.filter((r) => r.capability === "shell" && r.effect === "deny").flatMap((r) => r.match);
    if (n === "tatsuniya-engineer") {
      assert.ok(allow.includes("git add *") && allow.includes("git commit -m *"));
      for (const m of ["git commit*--amend*", "git commit*--no-verify*", "git add -A*", "git add .", "git add . *", "git push*", "git reset*"]) assert.ok(deny.includes(m), `engineer deny lacks ${m}`);
      assert.ok(!deny.includes("git add .*"), "git add .* would block dotfile paths such as .kiro/...");
    } else {
      assert.ok(!allow.some((m) => /^git (add|commit)/.test(m)), `${n} may stage or commit`);
    }
  }
});

test("the conductor prompt has an explicit commit step that delegates to the engineer on autopilot/run-1 and never commits itself", () => {
  const p = agents.get("tatsuniya-conductor").prompt;
  assert.match(p, /Commit policy:[^\n]*delegate once to tatsuniya-engineer[^\n]*commit the files of <batch id> locally/);
  assert.match(p, /autopilot\/run-1/);
  assert.match(p, /never git add -A or git add \./);
  assert.match(p, /You never commit yourself/);
});

test("render-plates retry reads the latest verdict from the evidence file, not from a step that has not run yet", () => {
  const w = wfs.get("render-plates");
  const loop = w.steps.find((s) => s.type === "repeat");
  const retry = loop.steps.find((s) => s.id === "retry");
  assert.doesNotMatch(retry.prompt, /\{\{review\.output\}\}/);
  assert.match(retry.prompt, /docs\/evidence\/visual\/plates-\{\{tale\}\}\.md/);
});

// Review follow-ups of 18 Nov 2026 (D24): the plates verdict must reach the file the retry step reads.
test("render-plates: both review steps append the exact VERDICT line to the plates file the retry reads", () => {
  let reviews = 0;
  walk(wfs.get("render-plates").steps, (s) => {
    if (s.id === "review-first" || s.id === "review") {
      reviews += 1;
      assert.match(s.prompt, /append the exact VERDICT line as the LAST line of docs\/evidence\/visual\/plates-\{\{tale\}\}\.md/, `${s.id} must write the verdict to the file`);
    }
  });
  assert.equal(reviews, 2, "render-plates has a first review and a loop review");
});

test("deliver-spec-tasks runs one tatsuniya-reviewer lane plus the task audit per round (credit cap, 19 Nov 2026)", () => {
  const steps = [];
  walk(wfs.get("deliver-spec-tasks").steps, (s) => { if (s.type === "step") steps.push(s); });
  assert.equal(steps.filter((s) => s.agent === "tatsuniya-reviewer").length, 1);
  assert.equal(steps.filter((s) => s.agent === "task-auditor" && s.id === "task-audit").length, 1);
  const rev = steps.find((s) => s.agent === "tatsuniya-reviewer");
  assert.match(rev.prompt, /off-by-one|edge cases/i, "the single reviewer keeps the behaviour checks");
  assert.match(rev.prompt, /stage contract/i, "and the rules checks");
  const agg = steps.find((s) => s.id === "aggregate");
  assert.doesNotMatch(agg.prompt, /behaviour-review/);
});

test("render-plates gallery is built by the engineer, not a dropped agent", () => {
  const g = [];
  walk(wfs.get("render-plates").steps, (s) => { if (s.id === "gallery") g.push(s); });
  assert.equal(g[0].agent, "tatsuniya-engineer");
});

test("visual-gate: the only Opus step is the in-loop review; the verdict line is recorded by the engineer on auto (19 Nov 2026 trim)", () => {
  const w = wfs.get("visual-gate");
  const steps = [];
  walk(w.steps, (s) => { if (s.type === "step") steps.push(s); });
  assert.deepEqual(steps.filter((s) => s.modelId === OPUS).map((s) => s.id), ["review"]);
  const v = steps.find((s) => s.id === "verdict");
  assert.equal(v.agent, "tatsuniya-engineer");
  assert.match(v.prompt, /autopilot\/run-1/);
  assert.match(v.prompt, /GATE \{\{label\}\}: APPROVED/);
});

test("docs/AUTOPILOT.md runs submission-readiness after S5 and at S9 only, and visual-gate per tale on that tale's reader screen", () => {
  const doc = readFileSync(join(ROOT, "docs/AUTOPILOT.md"), "utf8");
  const row = doc.split("\n").find((l) => l.startsWith("| `submission-readiness`"));
  assert.match(row, /S9 \(and after S5\)/);
  assert.doesNotMatch(row, /after S3/);
  const vg = doc.split("\n").find((l) => l.startsWith("| `visual-gate`"));
  assert.match(vg, /per tale.*reader screen|that tale's reader screen/i);
});

test("plate rendering uses gemini-nano-banana-2.1 primary (D29) and keeps gemini-4-hydrogen-high fallback everywhere it is configured (D28)", () => {
  const files = [".kiro/agents/plate-renderer.json", ".kiro/workflows/render-plates.workflow.json", ".kiro/steering/art-direction.md", ".kiro/skills/orca-lanes/SKILL.md", "powers/tatsuniya/skills/orca-lanes/SKILL.md"];
  for (const f of files) {
    const t = readFileSync(join(ROOT, f), "utf8");
    assert.match(t, /gemini-nano-banana-2\.1/, `${f} lacks D29 primary model`);
    assert.match(t, /render-plate\.mjs/, `${f} lacks render-plate.mjs`);
    assert.match(t, /gemini-4-hydrogen-high/, `${f} lacks D28 fallback model`);
    assert.doesNotMatch(t, /gemini-4-hydrogen-medium/, `${f} still names the old model`);
    assert.doesNotMatch(t, /--effort medium/, `${f} still names the old effort`);
  }
  const agent = JSON.parse(readFileSync(join(ROOT, ".kiro/agents/plate-renderer.json"), "utf8"));
  assert.ok(JSON.stringify(agent).includes("node scripts/render-plate.mjs*"), "the shell allow pattern must allow render-plate.mjs");
  assert.ok(JSON.stringify(agent).includes("agy --model gemini-4-hydrogen-high --effort high --print-timeout 300s --mode accept-edits -p *"), "the fallback shell allow pattern must stay configured");
});
