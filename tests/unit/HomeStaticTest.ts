// Review B-1: the static hero and trailer (kept in the first chunk) must read the same as the islands' own server render, so the swap
// after the first input shows no change in text, links or labels.
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { HeroStatic, TrailerStatic } from "../../src/lib/marketing/HomeStatic";
import { LampHero } from "../../src/lib/marketing/LampHero";
import { TrailerPlayer } from "../../src/lib/marketing/TrailerPlayer";

const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const shape = (html: string) => (html.match(/<(a|button|img|h1|h2|summary|figcaption)\b[^>]*>/g) ?? []).map((t) => t.replace(/ (id|class|aria-[a-z]+|data-[a-z-]+|srcset|decoding|draggable|loading)="[^"]*"/g, "")).join("");

describe("static home views match the islands' server render", () => {
  it("hero: same text and same links, images and buttons", () => {
    const a = renderToString(createElement(HeroStatic, null, createElement("h1", null, "Tatsuniya")));
    const b = renderToString(createElement(LampHero, null, createElement("h1", null, "Tatsuniya")));
    expect(text(a)).toBe(text(b));
    expect(shape(a)).toBe(shape(b));
  });
  it("trailer: same text and same links, images and buttons", () => {
    const a = renderToString(createElement(TrailerStatic));
    const b = renderToString(createElement(TrailerPlayer));
    expect(text(a)).toBe(text(b));
    expect(shape(a)).toBe(shape(b));
  });
  it("the static views import no sound or lamp code", async () => {
    const fs = await import("node:fs");
    const s = fs.readFileSync("src/lib/marketing/HomeStatic.tsx", "utf8");
    const imports = s.split("\n").filter((l) => /^import /.test(l)).join("\n");
    expect(imports).not.toMatch(/hero-sound|trailer-sound|hero-state|lamp-position|TrailerStage|TrailerPlayer|LampHero/);
  });
});
