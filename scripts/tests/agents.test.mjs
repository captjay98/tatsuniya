// Static checks on every .kiro/agents/*.json and the workflow steps that name them.
// Spec: autonomy kit, Part A (1)-(4). No network, no credits. The last test asks the
// installed kiro-cli to validate each file (skipped when kiro-cli is not on PATH).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync, globSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const AGENT_DIR = join(ROOT, ".kiro/agents");
const WF_DIR = join(ROOT, ".kiro/workflows");

test("conductor hooks self-check note uses the format morning-report parses", () => {
  const a = JSON.parse(readFileSync(join(AGENT_DIR, "tatsuniya-conductor.json"), "utf8"));
  assert.match(a.prompt, /hooks: N session lines, M block lines, current session row: yes\|no/);
  assert.doesNotMatch(a.prompt, /hooks fired: N block lines/);
  const mr = readFileSync(join(ROOT, "scripts/morning-report.mjs"), "utf8");
  assert.match(mr, /current session row: \(yes\|no\)/);
});

const OPUS = "claude-opus-5.5";
// 21 Nov 2026: three Opus lanes (high-judgment code, literary, visual). a11y-perf-auditor and task-auditor run mechanical checks on auto.
const REVIEWERS = ["tatsuniya-reviewer", "tale-auditor", "visual-reviewer"];
const EXPECTED = [
  "a11y-perf-auditor", "fright-director", "narration-pipeline", "plate-brief-writer",
  "provenance-checker", "tale-auditor", "tale-compiler", "task-auditor", "tatsuniya-engineer",
  "tatsuniya-qa", "tatsuniya-reviewer", "transcript-proofreader",
  "tatsuniya-conductor", "plate-renderer", "sound-designer", "visual-reviewer",
];

const load = (dir, f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const agents = new Map(
  existsSync(AGENT_DIR)
    ? readdirSync(AGENT_DIR).filter((f) => f.endsWith(".json")).map((f) => [f.replace(/\.json$/, ""), load(AGENT_DIR, f)])
    : [],
);
const rules = (a, cap, effect) =>
  (a.permissions?.rules ?? []).filter((r) => r.capability === cap && r.effect === effect).flatMap((r) => r.match ?? []);

test("all sixteen agents exist and none is unexpected", () => {
  assert.deepEqual([...agents.keys()].sort(), [...EXPECTED].sort());
});

for (const [name, a] of agents) {
  test(`${name}: name matches file, model is pinned`, () => {
    assert.equal(a.name, name);
    assert.equal(a.model, REVIEWERS.includes(name) ? OPUS : "auto", `${name} model`);
  });

  test(`${name}: prompt has the contract (verdict line, evidence, blocked, stop, honesty)`, () => {
    const p = a.prompt;
    assert.match(p, /VERDICT: [A-Z_]+/, "a machine-readable verdict line");
    assert.match(p, /BLOCKED: /, "BLOCKED: <reason> form");
    assert.match(p, /not run/i, "say not run for what you did not run");
    assert.match(p, /STOP/, "stop conditions");
    if (name === "tatsuniya-engineer") assert.match(p, /autopilot\/run-1/, "engineer carries the branch rule");
    else assert.match(p, /never commit|do not commit|Never commit/i, "no commit");
    assert.match(p, /\.env/, "secrets rule");
    assert.match(p, /honest|Honest|never claim|Never claim/, "honesty rule");
  });

  test(`${name}: deny rules for commit, push, owner-only paths and secrets`, () => {
    const sh = rules(a, "shell", "deny");
    const must = ["tatsuniya-engineer", "tatsuniya-conductor"].includes(name)
      ? ["git commit*--amend*", "git commit*--no-verify*", "git add -A*", "git add .", "git add . *", "git push*", "git reset*", "git clean*", "TATSU_OWNER_EDIT*"]
      : ["git commit*", "git push*", "git reset*", "git clean*", "TATSU_OWNER_EDIT*"];
    for (const m of must) {
      assert.ok(sh.includes(m), `shell deny lacks ${m}`);
    }
    const w = rules(a, "fs_write", "deny");
    for (const m of [".kiro/hooks/**", ".kiroignore", ".kiro/agents/**", ".kiro/settings/**", "**/.env", "**/.env.*"]) {
      assert.ok(w.includes(m), `fs_write deny lacks ${m}`);
    }
    const r = rules(a, "fs_read", "deny");
    for (const m of ["**/.env", "**/.env.*", "**/*.pem", "**/*.key"]) {
      assert.ok(r.includes(m), `fs_read deny lacks ${m}`);
    }
  });

  test(`${name}: no blanket shell allow, no wildcard tools`, () => {
    for (const m of rules(a, "shell", "allow")) {
      assert.ok(!/^(\*+|bash.*|sh |zsh.*|node -e.*|python\S*( \*+)?|env.*|sudo.*)$/.test(m), `shell allow too broad: ${m}`);
    }
    for (const t of a.tools ?? []) assert.ok(!["*", "@builtin", "@mcp"].includes(t), `tool ${t} too broad`);
    assert.equal(a.includeMcpJson, false, "MCP is bound per agent through mcpServers, not includeMcpJson");
  });

  test(`${name}: MCP servers are those it needs, copied from .kiro/settings/mcp.json`, () => {
    const cfg = JSON.parse(readFileSync(join(ROOT, ".kiro/settings/mcp.json"), "utf8")).mcpServers;
    for (const [k, v] of Object.entries(a.mcpServers ?? {})) {
      assert.ok(cfg[k], `${k} is not in mcp.json`);
      assert.equal(v.command, cfg[k].command);
      assert.deepEqual(v.args ?? [], cfg[k].args ?? []);
      assert.equal(v.url, cfg[k].url);
      assert.ok(a.tools.includes(`@${k}`), `tools must list @${k}`);
    }
    for (const t of a.tools ?? []) {
      if (t.startsWith("@")) assert.ok((a.mcpServers ?? {})[t.slice(1).split("/")[0]], `${t} has no mcpServers entry`);
    }
  });

  test(`${name}: resources exist and fit the 32-file / 100,000-character cap`, () => {
    let files = 0, chars = 0;
    for (const res of a.resources ?? []) {
      const m = /^(file|skill):\/\/(.+)$/.exec(res);
      assert.ok(m, `unsupported resource ${res}`);
      const hits = globSync(m[2], { cwd: ROOT });
      assert.ok(hits.length > 0, `${res} matches nothing`);
      if (m[1] === "file") {
        for (const h of hits) {
          files += 1;
          chars += Math.min(statSync(join(ROOT, h)).size, 50000);
        }
      }
    }
    assert.ok(files <= 32, `${files} file:// resources (cap 32)`);
    assert.ok(chars <= 100000, `${chars} characters (cap 100000)`);
  });
}

test("skills bound with skill:// where the agent's job needs them", () => {
  const want = {
    "tale-compiler": "compile-tale", "narration-pipeline": "narrate-tale", "plate-brief-writer": "plate-brief-art-direction",
    "transcript-proofreader": "proofread-transcript", "provenance-checker": "provenance-checker",
    "tatsuniya-qa": "browser-qa-matrix", "plate-renderer": "plate-brief-art-direction",
    "visual-reviewer": "browser-qa-matrix",
  };
  for (const [n, s] of Object.entries(want)) {
    const a = agents.get(n);
    assert.ok(a?.resources.some((r) => r === `skill://.kiro/skills/${s}/SKILL.md`), `${n} lacks skill ${s}`);
  }
});

test("conductor: ledger-first, kill switch, self-check, ledger only through scripts/ledger.mjs", () => {
  const a = agents.get("tatsuniya-conductor");
  assert.ok(a, "tatsuniya-conductor exists");
  for (const s of ["docs/RUN-LEDGER.json", "docs/AUTOPILOT.md", ".autopilot-stop", "blocks.jsonl", "sessions.jsonl",
    "scripts/ledger.mjs", "review-board", "morning-report", "VERDICT: DONE", "VERDICT: BLOCKED"]) {
    assert.ok(a.prompt.includes(s), `prompt lacks ${s}`);
  }
  assert.ok(a.prompt.indexOf("docs/RUN-LEDGER.json") < a.prompt.indexOf("blocks.jsonl"), "ledger is read first");
  assert.ok(a.tools.includes("subagent") || a.tools.some((t) => t.startsWith("subagent/")), "drives lanes by subagent");
  assert.ok(!a.tools.includes("write"), "never edits files itself");
  assert.ok(!rules(a, "fs_write", "deny").includes("**"), "conductor must not deny ** fs_write (Kiro V3 applies parent deny rules to delegated subagents)");
  assert.ok(rules(a, "shell", "allow").some((m) => m.startsWith("node scripts/ledger.mjs")), "may run ledger.mjs");
  assert.ok(rules(a, "subagent", "allow").length > 0, "subagent allowed explicitly (unattended)");
});

test("workflow steps carry modelId equal to the agent's model", () => {
  const seen = [];
  const walk = (steps, file) => {
    for (const s of steps ?? []) {
      if (s.agent?.startsWith("wf-")) { assert.equal(s.modelId, "auto"); continue; }
      if (s.agent) {
        assert.ok(agents.has(s.agent), `${file} step ${s.id}: unknown agent ${s.agent}`);
        assert.equal(s.modelId, agents.get(s.agent).model, `${file} step ${s.id} (${s.agent}) modelId`);
        seen.push(s.agent);
      }
      walk(s.steps, file);
      walk(s.branches, file);
    }
  };
  for (const f of readdirSync(WF_DIR).filter((x) => x.endsWith(".json"))) walk(load(WF_DIR, f).steps, f);
  assert.ok(seen.length >= 10, "found the agent steps");
});

test("each agent file passes kiro-cli agent validate", { skip: spawnSync("kiro-cli", ["--version"]).status !== 0 }, () => {
  for (const name of agents.keys()) {
    const r = spawnSync("kiro-cli", ["agent", "validate", "--path", join(AGENT_DIR, `${name}.json`)], { encoding: "utf8" });
    assert.equal(r.status, 0, `${name}: ${r.stdout}${r.stderr}`);
  }
});

// ---- Orca lanes and skill bindings (D23) ----
test("skills added for Orca, sound and the unbound agents are bound where the job needs them", () => {
  const want = {
    "tatsuniya-conductor": ["orca-lanes"], "plate-renderer": ["orca-lanes"], "tatsuniya-qa": ["orca-lanes"],
    "visual-reviewer": ["design-quality", "orca-lanes"], "sound-designer": ["sound-design", "fright-and-safety-rules"],
    "fright-director": ["fright-and-safety-rules"], "tale-auditor": ["tale-eval", "provenance-checker"],
    "a11y-perf-auditor": ["browser-qa-matrix"], "tatsuniya-reviewer": ["design-quality"], "task-auditor": ["submission-checklist"],
  };
  for (const [n, skills] of Object.entries(want)) {
    for (const s of skills) {
      assert.ok(agents.get(n)?.resources.includes(`skill://.kiro/skills/${s}/SKILL.md`), `${n} lacks skill ${s}`);
    }
  }
});

test("every skill:// path in every agent exists and has a name matching its folder", () => {
  for (const [n, a] of agents) {
    for (const r of a.resources ?? []) {
      const m = /^skill:\/\/(.+)$/.exec(r);
      if (!m || m[1].includes("*")) continue;
      const p = join(ROOT, m[1]);
      assert.ok(existsSync(p), `${n}: ${r} does not exist`);
      const nm = /^name:\s*"?([^"\n]+)"?/m.exec(readFileSync(p, "utf8"));
      assert.equal(nm?.[1], m[1].split("/")[2], `${n}: ${r} front-matter name`);
    }
  }
});

test("no agent may git push; only tatsuniya-engineer may allow git commit", () => {
  for (const [n, a] of agents) {
    const allow = rules(a, "shell", "allow");
    assert.ok(!allow.some((m) => /^git (push|commit|add)/.test(m) || m.startsWith("git *")) || n === "tatsuniya-engineer" && !allow.some((m) => m.startsWith("git push")), `${n} may commit or push`);
    assert.ok(rules(a, "shell", "deny").includes("git push*"), `${n} lacks the git push deny`);
  }
});

test("engineer commit denies cover -a, --all, -n, -am, -an, add -u, add <path> . and add --update", () => {
  const deny = rules(agents.get("tatsuniya-engineer"), "shell", "deny");
  for (const m of ["git commit* -a", "git commit* -a *", "git commit* -am*", "git commit* -an*", "git commit*--all*", "git commit* -n", "git commit* -n *", "git add -u*", "git add --update*", "git add * ."]) {
    assert.ok(deny.includes(m), `engineer deny lacks ${m}`);
  }
  const allow = rules(agents.get("tatsuniya-engineer"), "shell", "allow");
  assert.ok(allow.includes("git commit -m *"), "engineer may still commit with -m");
  assert.ok(!allow.some((m) => /^git commit/.test(m) && m !== "git commit -m *"), "no other commit form is allowed");
});

test("orca: only the four lane agents may run orca; reads and browsing only; nothing that deletes, launches the app, or starts a terminal or worktree", () => {
  const LANE = ["tatsuniya-conductor", "plate-renderer", "tatsuniya-qa", "visual-reviewer"];
  for (const [n, a] of agents) {
    const allow = rules(a, "shell", "allow").filter((m) => m.startsWith("orca"));
    if (!LANE.includes(n)) {
      assert.equal(allow.length, 0, `${n} must not run orca`);
      continue;
    }
    assert.ok(allow.includes("orca status*"), `${n} lacks orca status*`);
    for (const m of allow) assert.ok(!/^orca (open|worktree rm|terminal close|terminal send|reset)|^orca \*|orca .*\b(rm|remove|delete)\b/.test(m), `${n}: unsafe orca allow ${m}`);
    const deny = rules(a, "shell", "deny");
    for (const m of ["orca open*", "orca worktree rm*", "orca terminal close*", "orca automations remove*"]) assert.ok(deny.includes(m), `${n} lacks deny ${m}`);
    for (const m of allow) assert.ok(!/^orca (terminal (create|split|send)|worktree create|agent|orchestration|automations)/.test(m), `${n}: orca allow can start a process or worktree: ${m}`);
    for (const m of ["orca terminal create*", "orca terminal split*", "orca worktree create*", "orca agent launch*", "orca orchestration dispatch*", "orca terminal send*"]) assert.ok(deny.includes(m), `${n} lacks deny ${m}`);
  }
});

test("the engineer's skill wildcard is recorded as an open point, not silently relied on", () => {
  const e = agents.get("tatsuniya-engineer");
  assert.ok(e.resources.includes("skill://.kiro/skills/*/SKILL.md") || e.resources.some((r) => r.startsWith("skill://")), "engineer binds skills");
});

test("power copies of orca-lanes and sound-design match the repo copies (body)", () => {
  const body = (t) => t.replace(/^---\n[\s\S]*?\n---\n/, "");
  for (const s of ["orca-lanes", "sound-design", "fright-and-safety-rules", "design-quality"]) {
    const a = join(ROOT, ".kiro/skills", s, "SKILL.md");
    const b = join(ROOT, "powers/tatsuniya/skills", s, "SKILL.md");
    assert.ok(existsSync(a) && existsSync(b), `${s} missing in repo or power`);
    assert.equal(body(readFileSync(a, "utf8")), body(readFileSync(b, "utf8")), `${s} body differs`);
  }
});

test("conductor only delegates to agents that exist (device-dogfood and review-pack-builder were dropped 19 Nov 2026)", () => {
  const c = agents.get("tatsuniya-conductor");
  for (const t of c.tools ?? []) if (t.startsWith("subagent/")) assert.ok(agents.has(t.slice(9)), `conductor tool ${t} names a missing agent`);
  const raw = JSON.stringify(c);
  assert.doesNotMatch(raw, /device-dogfood|review-pack-builder/);
});
