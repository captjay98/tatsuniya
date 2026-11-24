// LIB 5.1. What the pack controls show for each pack state (LIB-R6, LIB-R9.3: the state is in text, the button is a real button).
import { describe, expect, it } from "vitest";
import { packControlView } from "../../src/lib/pack-view";

describe("packControlView", () => {
  it("not downloaded with a pack: text and a Download action with the size", () => {
    const v = packControlView({ kind: "not-downloaded", totalBytes: 12_300_000 });
    expect(v.label).toBe("Not downloaded");
    expect(v.action).toBe("download");
    expect(v.actionText).toBe("Download (12.3 MB)");
  });
  it("not downloaded and size unknown (the list is not read until you act): Download, no size", () => {
    const v = packControlView({ kind: "not-downloaded" });
    expect(v.label).toBe("Not downloaded");
    expect(v.action).toBe("download");
    expect(v.actionText).toBe("Download");
  });
  it("downloading shows the percent and a Cancel-free, disabled state", () => {
    const v = packControlView({ kind: "downloading", pct: 42 });
    expect(v.label).toBe("Downloading 42%");
    expect(v.action).toBeNull();
    expect(v.busy).toBe(true);
  });
  it("ready and partial offer Remove; partial says what is missing", () => {
    expect(packControlView({ kind: "ready", totalBytes: 5_000_000 })).toMatchObject({ label: "Ready offline", action: "remove", actionText: "Remove download" });
    expect(packControlView({ kind: "partial" })).toMatchObject({ label: "Ready offline, without some effects", action: "remove" });
  });
  it("retry offers Retry; no space says so and offers Retry", () => {
    expect(packControlView({ kind: "retry" })).toMatchObject({ label: "Retry", action: "download", actionText: "Retry download" });
    expect(packControlView({ kind: "no-space" })).toMatchObject({ label: "Not enough space", action: "download" });
  });
  it("a stale ready pack offers an update", () => {
    expect(packControlView({ kind: "ready", stale: true })).toMatchObject({ action: "download", actionText: "Update download" });
  });
});
