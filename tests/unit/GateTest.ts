// @vitest-environment jsdom
// READ 3.1. Properties READ-P7, READ-P8. Requirements READ-R4.1, READ-R4.3, READ-R4.4, READ-R4.6.
import { afterEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { mountGate, GATE_CALL, GATE_REPLY, TSINKE_NOTICE } from "../../src/stage/gate.js";

const markup = fs.readFileSync(path.resolve(__dirname, "../../src/stage/stage.html"), "utf8");
const at = (hour: number) => () => new Date(2026, 10, 22, hour, 0, 0);
const $ = (id: string) => document.getElementById(id) as HTMLElement;

function setup() {
  document.body.innerHTML = `<div id="host">${markup}</div>`;
  return $("host");
}

afterEach(() => {
  document.body.innerHTML = "";
});

const masked = () => $("theater-shell").inert === true && $("theater-shell").dataset.masked === "true" && $("player-bar").inert === true;
const open = () => !$("threshold-gate").hidden;

describe("READ-R4.1 the gate masks the stage until answered", () => {
  it("shows #threshold-gate and makes the stage and player bar inert and masked", () => {
    const host = setup();
    mountGate(host, { clock: at(22), onDone: () => {} });
    expect(open()).toBe(true);
    expect(masked()).toBe(true);
  });
});

describe("READ-R4.2 and READ-P7 the text follows the hour", () => {
  it("by day shows the Tsinke notice, in English, before the call (29 Nov: the notice is its own line, not inside the Hausa)", () => {
    const host = setup();
    mountGate(host, { clock: at(10), onDone: () => {} });
    const notice = $("gate-notice");
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toBe(TSINKE_NOTICE);
    expect(notice.getAttribute("lang")).not.toBe("ha");
    expect(notice.compareDocumentPosition($("gate-prompt")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect($("gate-prompt").textContent).toBe(GATE_CALL);
    expect($("gate-answer").textContent).toBe(GATE_REPLY);
  });

  it("at night shows the call alone", () => {
    const host = setup();
    mountGate(host, { clock: at(22), onDone: () => {} });
    expect($("gate-prompt").textContent).toBe(GATE_CALL);
    expect($("gate-notice").hidden).toBe(true);
  });

  it("the copy is short: notice, gloss and help are one sentence each (29 Nov owner)", () => {
    const host = setup();
    mountGate(host, { clock: at(10), onDone: () => {} });
    for (const id of ["gate-notice", "gate-gloss", "gate-help"]) {
      const t = $(id).textContent ?? "";
      expect(t.length, id).toBeLessThanOrEqual(90);
      expect(t, id).not.toMatch(/Traditional custom holds|optional microphone|--/);
    }
    expect($("gate-mic").textContent).toBe("Answer aloud");
  });

  it("labels the custom as a Tatsuniya feature, not the source text", () => {
    const host = setup();
    mountGate(host, { clock: at(22), onDone: () => {} });
    expect($("gate-help").textContent).toMatch(/not part of the 1913/i);
  });
});

describe("READ-R4.3 and READ-R4.6 answering, skipping and focus", () => {
  it("moves focus to the first gate control on open", () => {
    const host = setup();
    mountGate(host, { clock: at(22), onDone: () => {} });
    expect(document.activeElement?.id).toBe("gate-answer");
  });

  it("a tap answers (tsinke by day, call at night), unmasks the stage and focuses Play", () => {
    for (const [hour, answer] of [[10, "tsinke"], [22, "call"]] as const) {
      const host = setup();
      const onDone = vi.fn();
      mountGate(host, { clock: at(hour), onDone });
      $("gate-answer").click();
      expect(onDone).toHaveBeenCalledWith(answer);
      expect(open()).toBe(false);
      expect($("theater-shell").inert).toBe(false);
      expect($("theater-shell").dataset.masked).toBe("false");
      expect(document.activeElement?.id).toBe("btn-play");
    }
  });

  it("Enter without ritual is a keyboard-reachable button and counts as an answer", () => {
    const host = setup();
    const onDone = vi.fn();
    mountGate(host, { clock: at(22), onDone });
    const skip = $("gate-skip");
    expect(skip.tagName).toBe("BUTTON");
    expect(skip.textContent).toBe("Enter without ritual");
    skip.click();
    expect(onDone).toHaveBeenCalledWith("skip");
    expect(masked()).toBe(false);
  });

  it("Escape on the gate counts as skip", () => {
    const host = setup();
    const onDone = vi.fn();
    mountGate(host, { clock: at(22), onDone });
    $("threshold-gate").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onDone).toHaveBeenCalledWith("skip");
  });
});

describe("READ-R4.4 the microphone is optional", () => {
  it("hides the microphone button when speech input is unavailable", () => {
    const host = setup();
    mountGate(host, { clock: at(22), onDone: () => {}, listen: null });
    expect($("gate-mic").hidden).toBe(true);
  });

  it("a denied microphone raises no error and the tap still answers", async () => {
    const host = setup();
    const onDone = vi.fn();
    const errors: unknown[] = [];
    mountGate(host, { clock: at(22), onDone, listen: () => Promise.reject(new Error("NotAllowedError")), onError: (e: unknown) => errors.push(e) });
    expect($("gate-mic").hidden).toBe(false);
    $("gate-mic").click();
    await new Promise((r) => setTimeout(r, 0));
    expect(errors).toEqual([]);
    expect(onDone).not.toHaveBeenCalled();
    expect(open()).toBe(true);
    $("gate-answer").click();
    expect(onDone).toHaveBeenCalledWith("call");
  });

  it("a spoken reply that contains the call words answers", async () => {
    const host = setup();
    const onDone = vi.fn();
    mountGate(host, { clock: at(22), onDone, listen: () => Promise.resolve("ga ta nan") });
    $("gate-mic").click();
    await new Promise((r) => setTimeout(r, 0));
    expect(onDone).toHaveBeenCalledWith("call");
  });

  it("never asks for the microphone until the reader presses the microphone button", () => {
    const host = setup();
    const listen = vi.fn(() => Promise.resolve(""));
    mountGate(host, { clock: at(22), onDone: () => {}, listen });
    expect(listen).not.toHaveBeenCalled();
  });
});

describe("READ-P8 the gate never traps", () => {
  it("for any action sequence, the first answering action unmasks and nothing answers twice", async () => {
    type Act = "tap" | "skip" | "escape" | "micDenied";
    await fc.assert(
      fc.asyncProperty(fc.array(fc.constantFrom<Act>("tap", "skip", "escape", "micDenied"), { minLength: 1, maxLength: 8 }), fc.integer({ min: 0, max: 23 }), async (acts, hour) => {
        const host = setup();
        const onDone = vi.fn();
        mountGate(host, { clock: at(hour), onDone, listen: () => Promise.reject(new Error("denied")) });
        let answered = false;
        for (const a of acts) {
          if (a === "tap") $("gate-answer").click();
          else if (a === "skip") $("gate-skip").click();
          else if (a === "escape") $("threshold-gate").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          else { $("gate-mic").click(); await new Promise((r) => setTimeout(r, 0)); }
          if (a !== "micDenied") answered = true;
          if (answered) {
            expect(masked()).toBe(false);
            expect(document.activeElement?.id).toBe("btn-play");
          } else expect(masked()).toBe(true);
        }
        expect(onDone).toHaveBeenCalledTimes(answered ? 1 : 0);
      }),
      { numRuns: 60 },
    );
  });
});

describe("dispose", () => {
  it("unmasks the stage and removes the gate's key listener", () => {
    const host = setup();
    const onDone = vi.fn();
    const g = mountGate(host, { clock: at(22), onDone });
    g.dispose();
    expect(masked()).toBe(false);
    $("threshold-gate").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onDone).not.toHaveBeenCalled();
  });
});
