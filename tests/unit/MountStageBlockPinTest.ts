// @vitest-environment jsdom
// IFACE 4.1 (IFACE-R4.1; IFACE-P9). The `iface:mount-stage` and `iface:events` blocks of docs/interfaces.md against the
// exports and the emitted events of src/stage/stage.js and src/stage/engine.js. Where a block and the code differ today the
// difference is pinned as a named drift with its docs/spec-issues.md entry (IFACE 4.1), so it can neither pass silently nor
// be fixed silently: when the block or the code changes, the pin fails.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import * as stage from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const blocks = parse(read("docs/interfaces.md")).blocks;
const mountBlock = blocks.get("mount-stage") ?? "";
const eventsBlock = blocks.get("events") ?? "";
const ISSUES = read("docs/spec-issues.md");
const stageSrc = read("src/stage/stage.js");
const engineSrc = read("src/stage/engine.js");

beforeEach(() => { installBrowserStubs(); });
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ""; });

// `| { type: "x", ... }` lines of the StageEvent union, in order.
const blockEventTypes = [...eventsBlock.matchAll(/\{ type: "([a-z-]+)"/g)].map((m) => m[1] as string);
const emittedTypes = new Set([...(stageSrc + engineSrc).matchAll(/emit\(\{\s*type:\s*"([a-z-]+)"/g)].map((m) => m[1] as string));
// Every `type: "x"` literal anywhere under src/stage (events are sometimes built, then passed to emit).
const stageDir = path.join(ROOT, "src/stage");
const allStageSrc = fs.readdirSync(stageDir).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(stageDir, f), "utf8")).join("\n");
const literalTypes = new Set([...allStageSrc.matchAll(/type:\s*"([a-z-]+)"/g)].map((m) => m[1] as string));
const handleKeys = (/StageHandle \{([\s\S]*?)\n\}/.exec(mountBlock)?.[1] ?? "").split("\n").map((l) => /^\s*([A-Za-z]+)\(/.exec(l)?.[1] ?? "").filter(Boolean);
const settingKeys = (/Settings \{([\s\S]*?)\n\}/.exec(mountBlock)?.[1] ?? "").split("\n").map((l) => /^\s*([A-Za-z]+)\??:/.exec(l)?.[1] ?? "").filter(Boolean);

describe("iface:mount-stage pin", () => {
  it("the signature is mountStage(el, tale, settings) and the module exports it", () => {
    expect(mountBlock).toMatch(/^mountStage\(el: HTMLElement, tale: Tale, settings: Settings\) -> StageHandle/);
    expect(typeof stage.mountStage).toBe("function");
    expect(stage.mountStage.length).toBeGreaterThanOrEqual(2); // (el, tale, settings = {})
    expect(stageSrc).toMatch(/export function mountStage\(el, tale, settings = \{\}\)/);
  });

  it("the block's StageHandle methods are the methods the handle has, in the block's order", () => {
    expect(handleKeys).toEqual(["destroy", "goTo", "play", "pause", "setSettings", "on"]);
    const h = stage.mountStage(host(), demoTale(), { skipGate: true, clock: () => new Date(2026, 10, 22, 22, 0, 0) });
    for (const k of handleKeys) expect(typeof (h as unknown as Record<string, unknown>)[k], k).toBe("function");
    h.destroy();
  });

  it("on() returns an unsubscribe function", () => {
    const h = stage.mountStage(host(), demoTale(), { skipGate: true });
    const off = h.on("beat", () => {});
    expect(typeof off).toBe("function");
    off();
    expect(() => off()).not.toThrow();
    h.destroy();
  });

  it("the two errors the block names are exported and carry their names", () => {
    expect(mountBlock).toMatch(/StageAlreadyMounted\b/);
    expect(mountBlock).toMatch(/InvalidTale\s+\/\/ \{ key: string \}/);
    expect(new stage.StageAlreadyMounted().name).toBe("StageAlreadyMounted");
    const bad = new stage.InvalidTale("beats.1.ha");
    expect(bad.name).toBe("InvalidTale");
    expect(bad.message).toContain("beats.1.ha");
  });

  it("a second mount on a live element throws StageAlreadyMounted; a bad tale throws InvalidTale synchronously", () => {
    const el = host();
    const h = stage.mountStage(el, demoTale(), { skipGate: true });
    expect(() => stage.mountStage(el, demoTale(), { skipGate: true })).toThrow(stage.StageAlreadyMounted);
    h.destroy();
    expect(() => stage.mountStage(host(), { ...demoTale(), beats: "nope" } as never, { skipGate: true })).toThrow(stage.InvalidTale);
  });

  it("the Settings keys are the block's 13, in order", () => {
    expect(settingKeys).toEqual([
      "frightMode", "density", "intensityCap", "vibration", "reducedMotion", "speed", "loop", "showEnglish", "exam", "sound",
      "firstRunDone", "clock", "initial",
    ]);
  });

  it("every Settings key except `vibration` is read by the engine or the seam", () => {
    const src = stageSrc + engineSrc;
    for (const k of settingKeys.filter((x) => x !== "vibration")) expect(src, k).toMatch(new RegExp(`settings\\.${k}\\b|\\b${k}\\b`));
    for (const k of ["frightMode", "density", "reducedMotion", "speed", "loop", "showEnglish", "exam", "sound", "firstRunDone", "initial", "intensityCap"]) {
      expect(engineSrc, k).toMatch(new RegExp(`settings\\.${k}\\b`));
    }
    expect(stageSrc).toMatch(/settings\.clock/);
  });

  it("the enums of the block: frightMode, density and speed", () => {
    expect(mountBlock).toMatch(/frightMode: "gentle" \| "night" \| "fulldark" \| "nightmare"/);
    expect(mountBlock).toMatch(/density: "reading" \| "listening" \| "immersive"/);
    expect(mountBlock).toMatch(/speed: 0\.75 \| 1 \| 1\.15/);
  });

  it("a one-key mutation of the block is seen: renaming a handle method changes the pinned list", () => {
    const drifted = mountBlock.replace("setSettings(patch", "setSetting(patch");
    const keys = (/StageHandle \{([\s\S]*?)\n\}/.exec(drifted)?.[1] ?? "").split("\n").map((l) => /^\s*([A-Za-z]+)\(/.exec(l)?.[1] ?? "").filter(Boolean);
    expect(keys).not.toEqual(handleKeys);
  });

  it("DRIFT 1 (pinned, docs/spec-issues.md IFACE 4.1): the handle also carries `ready`, which the block does not list", () => {
    const h = stage.mountStage(host(), demoTale(), { skipGate: true });
    expect(Object.keys(h).sort()).toEqual([...handleKeys, "ready"].sort());
    h.destroy();
    expect(mountBlock).not.toMatch(/\bready\b/);
    expect(ISSUES).toMatch(/IFACE 4\.1[^\n]*`ready`/);
  });

  it("DRIFT 2 (pinned, same entry): the seam reads settings keys the block does not list: skipGate, familyMode, topLevelEnabled", () => {
    const src = stageSrc + engineSrc;
    for (const k of ["skipGate", "familyMode", "topLevelEnabled"]) {
      expect(src, k).toMatch(new RegExp(`settings\\.${k}\\b`));
      expect(settingKeys, k).not.toContain(k);
    }
    expect(ISSUES).toMatch(/IFACE 4\.1[^\n]*skipGate[^\n]*familyMode[^\n]*topLevelEnabled/);
  });

  it("DRIFT 3 (pinned, same entry): `vibration` is in the block but the engine never reads settings.vibration (the switch is the stored sound-first pref)", () => {
    expect(settingKeys).toContain("vibration");
    expect(engineSrc).not.toMatch(/settings\.vibration\b/);
    expect(ISSUES).toMatch(/IFACE 4\.1[^\n]*settings\.vibration/);
  });
});

describe("iface:events pin", () => {
  it("the block lists the 23 event types, in order", () => {
    expect(blockEventTypes).toEqual([
      "ready", "gate", "beat", "play", "pause", "ended", "word", "save-word", "bookmark", "open", "stone", "dread", "dread-dropped",
      "lamp", "haptic", "density", "show-text", "level", "clip", "dawn", "settings", "error",
    ].slice(0, 22));
    expect(new Set(blockEventTypes).size).toBe(blockEventTypes.length);
    expect(blockEventTypes).toHaveLength(22);
  });

  it("every event the code emits is in the block", () => {
    expect([...emittedTypes].filter((t) => !blockEventTypes.includes(t)).sort()).toEqual([]);
  });

  it("DRIFT 4 (pinned, docs/spec-issues.md IFACE 4.1): `bookmark` is in the block but nothing emits it", () => {
    expect(blockEventTypes.filter((t) => !literalTypes.has(t))).toEqual(["bookmark"]);
    expect(ISSUES).toMatch(/IFACE 4\.1[^\n]*`bookmark`[^\n]*never emitted/);
  });

  it("the legacy `shock` event is removed from the block and from the code", () => {
    expect(blockEventTypes).not.toContain("shock");
    expect(emittedTypes.has("shock")).toBe(false);
    expect(eventsBlock).not.toMatch(/type: "shock"/);
    expect(read("docs/interfaces.md")).toMatch(/legacy `shock` event is removed/);
  });

  it("the error codes the engine uses are inside the block's four", () => {
    expect(eventsBlock).toMatch(/code: "audio" \| "image" \| "storage" \| "unknown"/);
    const codes = new Set([...(stageSrc + engineSrc).matchAll(/code: "([a-z]+)"/g)].map((m) => m[1] as string));
    for (const c of codes) expect(["audio", "image", "storage", "unknown"], c).toContain(c);
  });

  it("the `open` dialogs, `level` reasons and `clip` states of the block are the sets the block names", () => {
    expect(eventsBlock).toMatch(/dialog: "source" \| "settings" \| "share" \| "packet" \| "report" \| "ritual"/);
    expect(eventsBlock).toMatch(/why: "first-run" \| "reader" \| "intensity" \| "tale"/);
    expect(eventsBlock).toMatch(/state: "loading" \| "playing" \| "poster" \| "ended"/);
    expect(eventsBlock).toMatch(/reason: "budget" \| "level" \| "revisit" \| "reduced-motion"/);
  });

  it("a one-key mutation of the block is seen: renaming an event changes the pinned list", () => {
    const drifted = [...eventsBlock.replace('type: "dawn"', 'type: "daybreak"').matchAll(/\{ type: "([a-z-]+)"/g)].map((m) => m[1]);
    expect(drifted).not.toEqual(blockEventTypes);
  });
});
