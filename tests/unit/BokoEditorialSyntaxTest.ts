// s9-corpus-editorial: three narrow additions to the change list (owner ruling 26 Nov 2026).
//   `=<token> -> x`   exact-token match, edge punctuation included
//   `<word>#<n> -> x`  the n-th matching word of the beat only
//   `@tidy`           per-beat: close spaces before ? ! ; : , . and drop a hyphen left dangling before a space
import { describe, expect, it } from "vitest";
import { applyBoko, parseBoko } from "../../src/lib/compile-tale.js";

const run = (print: string, list: string) => applyBoko(print, parseBoko(`1: ${list}`)[0]!, 1);

describe("exact-token form", () => {
  it("parses `=token -> x` and keeps the older forms", () => {
    expect(parseBoko("1: =Lādi. -> Ladi; che -> ce")[0]).toEqual([
      { print: "Lādi.", modern: "Ladi", exact: true },
      { print: "che", modern: "ce" },
    ]);
  });
  it("replaces the whole token, edge punctuation included", () => {
    expect(run("ruan Lādi. che. Wani", "=Lādi. -> Ladi; che -> ce")).toBe("ruan Ladi ce. Wani");
  });
  it("an exact pair wins over a core pair for the same token", () => {
    expect(run("ta che. ' Ya che, ' Ga", "che -> ce; =che. -> ce")).toBe("ta ce ' Ya ce, ' Ga");
  });
  it("an exact token that is not in the print throws", () => {
    expect(() => run("ruan Lādi che", "=Lādi. -> Ladi")).toThrow(/matches no word/);
  });
});

describe("occurrence selector", () => {
  it("changes only the n-th occurrence", () => {
    expect(run("da da ji zafi", "da#2 -> ta")).toBe("da ta ji zafi");
    expect(run("da da da", "da#1 -> ta; da#3 -> ta")).toBe("ta da ta");
  });
  it("throws when the beat has fewer occurrences", () => {
    expect(() => run("da ji", "da#2 -> ta")).toThrow(/matches no word/);
  });
  it("works with the exact form", () => {
    expect(run("Lādi. x Lādi.", "=Lādi.#2 -> Ladi")).toBe("Lādi. x Ladi");
  });
  it("#0 is refused", () => {
    expect(() => parseBoko("1: da#0 -> ta")).toThrow(/occurrence/);
  });
});

describe("@tidy directive", () => {
  it("closes spaces before ? ! ; : , . and drops a dangling hyphen", () => {
    expect(run("Ta-na- ham ! ham !", "Ta-na -> Tana; @tidy")).toBe("Tana ham! ham!");
    expect(run("ya ji shirū ; ya kāra ?", "shirū -> shiru; kāra -> kara; @tidy")).toBe("ya ji shiru; ya kara?");
    expect(run("ci ? ' Ya", "@tidy")).toBe("ci? ' Ya");
  });
  it("keeps a hyphen inside a word", () => {
    expect(run("mai-riga ya zo !", "@tidy")).toBe("mai-riga ya zo!");
  });
  it("without @tidy spacing is untouched", () => {
    expect(run("ci ? ' Ya", "(none)")).toBe("ci ? ' Ya");
  });
  it("@tidy alone parses; an unknown directive or syntax still throws", () => {
    expect(parseBoko("1: @tidy")[0]).toEqual([{ directive: "tidy" }]);
    expect(() => parseBoko("1: @shrink")).toThrow(/directive/);
    expect(() => parseBoko("1: che ce")).toThrow(/cannot read/);
  });
});
