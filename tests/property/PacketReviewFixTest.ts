// PACK 1.1 to 1.3 review fixes F1, F4, F9, F10, F11. Requirements PACK-R1.5, PACK-R1.4.
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildPacket, packetToHtml, packetToMarkdown, downloadPacket, type PacketTale } from "../../src/lib/packet";
import { SOURCE_LABEL } from "../../src/lib/shelf-data";
import { validateTale } from "../../src/lib/tale-schema.js";

const mk = (collection: "rattray-1913" | "tremearne-1913-1914"): PacketTale => ({
  slug: "t",
  title: { ha: "T", en: "T" },
  source: { collection, work: "W", collectorTranslator: "X", year: 1913, pages: "p. 1" },
  review: { status: "retelling-draft", by: null, date: null, needsNativeReview: true },
  beats: [{ colonial1913: "a", ha: "b", en: "c", sourcePage: "p. 1", notes: [{ w: "gida", pos: "n", gloss: "house", diff1913: "x" }] }],
  prompts: [],
});

describe("F1: the credit line names the teller (PACK-R1.5)", () => {
  for (const c of ["rattray-1913", "tremearne-1913-1914"] as const) {
    it(`${c}: packet, markdown and html carry the steering credit`, () => {
      const p = buildPacket(mk(c));
      expect(p.credits.join("\n")).toContain(SOURCE_LABEL[c]);
      expect(packetToMarkdown(p)).toContain(SOURCE_LABEL[c]);
      expect(packetToHtml(p)).toContain(SOURCE_LABEL[c].replace(/&/g, "&amp;"));
    });
  }
  it("a Rattray packet names Malam Shaihu", () => {
    expect(buildPacket(mk("rattray-1913")).credits.join(" ")).toContain("Malam Shaihu");
  });
});

describe("F9: the notes label claims no check", () => {
  it("says the notes are ours and does not say agent-checked", () => {
    const p = buildPacket(mk("rattray-1913"));
    expect(p.notesLabel).toMatch(/ours/);
    expect(p.notesLabel).not.toMatch(/agent-checked/);
  });
});

describe("F10: beat numbers follow b.n when present", () => {
  it("uses n from the beat", () => {
    const t = mk("rattray-1913");
    (t.beats[0] as unknown as { n: number }).n = 7;
    expect(buildPacket(t).rows[0]!.n).toBe(7);
  });
});

describe("F4: the .md download", () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const fakeDoc = () => {
    const a = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
    const doc = { createElement: vi.fn(() => a), body: { appendChild: vi.fn() } } as unknown as Document;
    return { a, doc };
  };
  it("clicks a link named for the tale and revokes the URL only after a delay", () => {
    vi.useFakeTimers();
    const revoke = vi.fn();
    vi.stubGlobal("URL", { createObjectURL: () => "blob:x", revokeObjectURL: revoke });
    const { a, doc } = fakeDoc();
    expect(downloadPacket(buildPacket(mk("rattray-1913")), doc)).toBe(true);
    expect(a.click).toHaveBeenCalledOnce();
    expect(a.download).toBe("tatsuniya-t-packet.md");
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    expect(revoke).toHaveBeenCalledWith("blob:x");
  });
  it("returns false and does not throw when Blob or URL is missing", () => {
    vi.stubGlobal("Blob", undefined);
    const { doc } = fakeDoc();
    expect(downloadPacket(buildPacket(mk("rattray-1913")), doc)).toBe(false);
  });
});

describe("F11: a whitespace-only prompt is refused", () => {
  it("schema trims", async () => {
    const { readFileSync } = await import("node:fs");
    const tale = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8"));
    expect(validateTale({ ...tale, prompts: ["a", "  ", "c"] }).ok).toBe(false);
  });
});
