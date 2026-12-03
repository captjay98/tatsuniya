/* Ported from mocks/theater/motion-theater.js (D8: port, never regenerate). The body is unchanged except where a comment
   says "port:". It runs once per mount inside startEngine() and returns a dispose function (READ-R8.3). */
import { createShadowTheater } from "./shadows.js";
import { ashAllowed } from "./ash-specks.js";
import { createLingerEyes } from "./linger-eyes.js";
import { setHidden } from "./set-hidden.js";
import { asset as assetPath } from "./asset-path.js";
import { createHauntedAudio } from "./audio.js";
import { coverCrop, plateToView, clampPin, plateLift } from "./geometry.js";
import { ritualForClock, GATE_CALL, GATE_REPLY, TSINKE_NOTICE } from "./gate.js";
import { renderTokens, markCurrent, tokenAt, badgeFor, renderCaptions, afterBeatEnd, cadenceDuration } from "./player.js";
import { createNotePopover } from "./note-popover.js";
import { renderSourceSheet, brandCredit, sourceTitle } from "./source-sheet.js";
import { densityFor, revealedCount, DENSITIES } from "./density.js";
import { createIdleTimer, firstBeatPath, idleSweep } from "./lamp-motion.js";
import { startLevel, goDarker, LEVELS, normLevel, levelCeiling, levelCap, levelRank } from "./first-run.js";
import { frightLimitsFrom, levelUnavailable } from "./fright-config.js";
import { createContentNotice } from "./content-notice.js";
import { placeMenu } from "./place-menu.js";
import { planeDepths, layersFrozen, parallaxOffset, mountLayerImages, hasThreatCutout } from "./layers.js";
import { interactiveBeat, skipLabel, skipAriaLabel } from "./interactive.js";
import { clipMode } from "../lib/lazy-plan";
import { createCreepLoop } from "./creep-loop.js";
import { createStonesBar } from "./stones-bar.js";
import { hideSoundSwitchIfUnavailable } from "./audio-bed.js";
import { dragHintHidden } from "./hint-rules.js";
import { createSoundFirst, headphonesPromptNeeded } from "./sound-first.js";
import { effectsFor } from "./fright-policy.js";
import { createLampDeath, lampLook, shouldKillLamp, wordDropFor } from "./lamp-death.js";
import { routePeaks } from "./peak-wiring.js";
import { createHaptics } from "./haptics.js";
import readerCfg from "../../config/reader.json";
import frightCfg from "../../config/fright.json";
import { buildPacket, packetDownload, PACKET_COLUMNS, packetTableHeading } from "../lib/packet";
import { downloadShareCard, drawSharePreview, makeShareCard, shareCardResult } from "../lib/share-card";
import packCfg from "../../config/pack.json";

export function startEngine({ tale, settings = {}, emit = () => {}, clock = () => new Date() }) {
/* port: every window listener goes through track() so dispose can remove it. */
const tracked = [];
// READ 8.1: the scene whose layers[] are on the planes, and how to take its extra image layers off.
let layerSceneId = null;
let dropLayerImages = () => {};
function track(target, type, fn, opts) {
  target.addEventListener(type, fn, opts);
  tracked.push(() => target.removeEventListener(type, fn, opts));
}
const timers = new Set();
/* port: no sound before the reader's first gesture (READ-R9.6, READ-P17). A programmatic play() or a sound: true
   setting only records the wish; the first pointerdown or keydown on the page lets audio start. */
let hasGesture = false;
let showHeadphonesPrompt = () => {}; // set by wireEvents once the DOM is wired (FRIGHT-R10.1)
let contentNoticeHandle = null; // the FRIGHT-R6.3 notice, disposed with the engine
/* Blocked or corrupt localStorage never stops the reader (S10): reads fall back, writes are ignored. */
function readJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(v) ? v : fallback;
  } catch {
    return fallback;
  }
}
function later(fn, ms) {
  const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
  timers.add(id);
  return id;
}
/* port: every dialog opens through here so the open event fires (docs/interfaces.md section 4). */
function openDialog(name) {
  const d = document.getElementById(`${name}-dialog`);
  if (!d) return;
  d.showModal();
  emit({ type: "open", dialog: name });
}
/* port: the tale data uses page-relative paths ("./art/..." in the mock, "art/..." compiled); the app serves them from the origin root. */
const asset = assetPath;
/* =========================================================================
   DATA HELPERS: v2 Schema (scenes[beat.sceneId], artFocus, artZoom, fright.dread)
   - Reads directly from state.tale (86-auta-da-dodo.json, schemaVersion: 2)
   ========================================================================= */
function getScene(beat) {
  const scenes = state.tale?.scenes || {};
  return scenes[beat.sceneId] || {
    id: beat.sceneId || "courtyard",
    label: beat.sceneId || "Scene 1",
    src: beat.art || "",
    alt: beat.artAlt || ""
  };
}

function getCam(beat) {
  const dreadArr = state.tale?.fright?.dread || [];
  const firstNote = beat.notes?.[0];
  const firstDiff = firstNote?.diff1913 || firstNote?.gloss || "";
  return {
    sceneId: beat.sceneId || "courtyard",
    focus: beat.artFocus || [0.5, 0.5],
    zoom: beat.artZoom || 1.05,
    dread: dreadArr[beat.n - 1] ?? 0.2,
    ajamiCrop: beat.sourceSpread?.ajamiImg || beat.sourceImages?.ajami || "/scans/hausa-folk-tales-p151.jpg",
    diff: firstDiff
  };
}

/* =========================================================================
   STATE
   ========================================================================= */
const root = document.documentElement;
// READ-R16.1: the ambient floor is configured, not hard-coded; the CSS default is only the fallback.
if (Number.isFinite(readerCfg.ambientFloor)) root.style.setProperty("--ambient-floor", String(readerCfg.ambientFloor));
const prefersReducedOS = window.matchMedia("(prefers-reduced-motion: reduce)");
let automaticLamp = false;
// The reader's own Reduced Motion choice; OR-ed with the OS setting so the OS turning it off keeps it (D16, SF4).
let inAppReduced = false;
// Layout flags on <html> from a previous reader never carry into this one (SF3).
const LAYOUT_FLAGS = ["sheetOpen", "enOpen", "stones", "provOpen", "noPopover"];
for (const k of LAYOUT_FLAGS) delete document.documentElement.dataset[k];

const state = {
  tale, // port: set at once so a destroy before the first render is safe
  beatIdx: 0,
  fright: "night",
  reducedMotion: prefersReducedOS.matches,
  speed: 1,
  loopLine: false,
  examMode: false,
  examRevealedBeat: -1, // PACK-R3.2: the one beat whose English Reveal has unmasked
  showEn: true,
  showAjami: false,
  playing: false,
  lampX: 0.52,
  lampY: 0.44,
  plateLift: 0,
  savedWords: readJson("tatsuniya_motion_words", []),
  bookmarks: new Set(readJson("tatsuniya_motion_bookmarks", [])),
  activeNote: null,
  activeWordTiming: null,
  creepActive: false,
  creepPx: 0,
  dodoLit: false,
  coldCueShownForBeat: -1,
  stonesThrown: 0,
  stonesSkipped: false
};

/* READ 5 to 7: reader state added on top of the port. */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage may be blocked; the reader still works */ } },
};
const KEY = { firstRun: "tatsuniya_first_run_done", choice: "tatsuniya_fright_choice", density: "tatsuniya_density", en: "tatsuniya_en_open", hint: "tatsuniya_drag_hint_done" };
const frightLimits = frightLimitsFrom(frightCfg); // fail-closed load: a missing key never opens a darker level
const LEVEL_LABEL = { gentle: "Gentle (sauƙi)", night: "Night (dare)", fulldark: "Full Dark (duhu)", nightmare: "Nightmare (tsoro)" };
const extra = {
  densityChoice: DENSITIES.includes(store.get(KEY.density)) ? store.get(KEY.density) : undefined,
  density: "reading",
  textShown: false,
  lineComplete: false,
  hintDone: store.get(KEY.hint) === "1",
  lampLit: false,
};
const idle = createIdleTimer({ idleSweepSeconds: frightCfg.idleSweepSeconds });
const nowSec = () => performance.now() / 1000;
let lampInterval = 0;

/* DOM Refs */
const els = {
  stageViewport: document.getElementById("stage-viewport"),
  stageArt: document.getElementById("stage-art"),
  hotspotPlane: document.getElementById("hotspot-plane"),
  shadowCanvas: document.getElementById("shadow-canvas"),
  dodoThreatPlane: document.getElementById("dodo-threat-plane"),
  svgCourtyardMid: document.getElementById("svg-courtyard-mid"),
  stageCue: document.getElementById("stage-cue"),

  stonesBar: document.getElementById("stones-bar"),
  stonesDots: document.getElementById("stones-dots"),
  btnThrowStone: document.getElementById("btn-throw-stone"),
  btnSkipStones: document.getElementById("btn-skip-stones"),

  storyKicker: document.getElementById("story-kicker"),
  audioBadge: document.getElementById("audio-badge"),
  subBoko: document.getElementById("sub-boko"),
  subEn: document.getElementById("sub-en"),
  hikimaCard: document.getElementById("hikima-card"),
  hikimaHa: document.getElementById("hikima-ha"),
  hikimaEn: document.getElementById("hikima-en"),

  steps: document.getElementById("steps"),
  beatCounter: document.getElementById("beat-counter"),
  btnPrev: document.getElementById("btn-prev"),
  btnPlay: document.getElementById("btn-play"),
  playIcon: document.getElementById("play-icon"),
  btnNext: document.getElementById("btn-next"),

  judgeDrawer: document.getElementById("judge-drawer"),
  btnJudgeTour: document.getElementById("btn-judge-tour"),
  closeJudgeTour: document.getElementById("close-judge-tour"),

  morePopover: document.getElementById("more-popover"),
  notePopover: document.getElementById("note-popover"),
  noteTerm: document.getElementById("note-pop-term"),
  notePos: document.getElementById("note-pop-pos"),
  noteGloss: document.getElementById("note-pop-gloss"),
  noteDiff: document.getElementById("note-pop-diff"),
  btnHearWord: document.getElementById("btn-hear-word"),
  btnSaveWord: document.getElementById("btn-save-word"),
  btnNoteSource: document.getElementById("btn-note-source"),

  savedCountBadge: document.getElementById("saved-count-badge"),
  bookmarkState: document.getElementById("bookmark-state"),
  btnShowText: document.getElementById("btn-show-text"),
  btnDensity: document.getElementById("btn-density"),
  btnGoDarker: document.getElementById("btn-go-darker"),
  btnLightLamp: document.getElementById("btn-light-lamp"),
  modeChip: document.getElementById("mode-chip"),
  frightReason: document.getElementById("fright-reason"),
  densityReason: document.getElementById("density-reason"),

  srcAjamiImg: document.getElementById("src-ajami-img"),
  srcAjamiBox: document.getElementById("src-ajami-box"),
  srcTextImg: document.getElementById("src-text-img"),
  srcTextBox: document.getElementById("src-text-box"),
  srcTextCaption: document.getElementById("src-text-caption"),
  srcColonialLine: document.getElementById("src-colonial-line"),
  srcModernLine: document.getElementById("src-modern-line"),
  srcCorpusNote: document.getElementById("src-corpus-note"),

  ritualClockLabel: document.getElementById("ritual-clock-label"),
  ritualDesc: document.getElementById("ritual-desc"),
  btnRitualConfirm: document.getElementById("btn-ritual-confirm"),

  shareCanvas: document.getElementById("share-canvas"),
  wordbookTotal: document.getElementById("wordbook-total"),
  wordbookList: document.getElementById("wordbook-list"),
  packetTableBody: document.getElementById("packet-table-body"),

  reportContext: document.getElementById("report-context"),
  reportForm: document.getElementById("report-form"),
  reportKind: document.getElementById("report-kind"),
  reportNotes: document.getElementById("report-notes"),
  reportStatus: document.getElementById("report-status")
};

/* =========================================================================
   MODERN WEB GUIDANCE: TOP-LAYER ANIMATION & CLOSED-BY FALLBACK
   ========================================================================= */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400))
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

function setupDialogFallbacks() {
  const dialogs = document.querySelectorAll("dialog");
  const needsClosedByFallback = !("closedBy" in HTMLDialogElement.prototype);
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  for (const dialog of dialogs) {
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeTopLayer(dialog);
    });

    if (needsClosedByFallback && dialog.getAttribute("closedby") === "any") {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, dialog)) closeTopLayer(dialog);
      });
    }
  }

  document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.closeDialog);
      if (target) closeTopLayer(target);
    });
  });
}

/* =========================================================================
   ENGINES: SHADOW CANVAS + HAUNTED AMBIENT AUDIO + VOICE-REACTIVE FITILA
   ========================================================================= */
const shadows = createShadowTheater(els.shadowCanvas);
// D41 C: pinpoint eyes that stay in the dark for about a second after the lamp leaves a revealed monster. Decorative only
// (aria-hidden, no pointer events, no text): it is not a notice, so UI-1's "no overlay in #stage-viewport" rule is not touched.
const lingerHost = document.createElement("div");
lingerHost.className = "linger-eyes";
lingerHost.innerHTML = '<span class="linger-eye linger-eye-l"></span><span class="linger-eye linger-eye-r"></span>';
els.stageViewport?.append(lingerHost);
const lingerEyes = createLingerEyes(lingerHost);
// SF-B: the ambient layer (crackle, drum, omens) borrows the sound bed's AudioContext and plays no wind of its own.
const ambient = createHauntedAudio({ context: () => soundFirst.bed.context(), bed: false });
const soundFirst = createSoundFirst({ store, cfg: frightCfg, voiceElement: () => beatAudio }); // FRIGHT-R10: panned cues, held silences, the synthesised bed

let beatAudio = null;
let audioCtx = null;
let audioCtxOwned = true;
let mediaSrc = null;
let analyser = null;
let analyserBins = null;
let playbackRaf = 0;
let wordClipEndTimer = 0;
let cadenceStartTime = 0;
let pausedOffset = 0;

function ensureVoiceGraph(audioUrl) {
  if (!audioUrl) return;
  if (!beatAudio || beatAudio.dataset.src !== audioUrl) {
    beatAudio = new Audio(audioUrl);
    beatAudio.dataset.src = audioUrl;
    beatAudio.preload = "auto";
    beatAudio.crossOrigin = "anonymous";
    beatAudio.muted = !soundFirst.voiceAudible();
    // The ambient bed ducks to about 35 percent while the narration voice is actually playing, and comes back after.
    const voiceOn = () => soundFirst.setVoiceActive(true);
    const voiceOff = () => soundFirst.setVoiceActive(false);
    beatAudio.addEventListener?.("playing", voiceOn);
    for (const ev of ["pause", "ended", "error", "emptied"]) beatAudio.addEventListener?.(ev, voiceOff);
  }
  if (!analyser) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = soundFirst.bed.context() ?? new AC(); // SF-B: share the bed's context when sound is on
      audioCtxOwned = audioCtx !== soundFirst.bed.context();
      mediaSrc = audioCtx.createMediaElementSource(beatAudio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      mediaSrc.connect(analyser);
      analyser.connect(audioCtx.destination);
      analyserBins = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) {
      analyser = null;
    }
  }
}

function setVoiceGlow(level) {
  const clamped = state.reducedMotion ? 0 : Math.max(0, Math.min(1, level));
  root.style.setProperty("--voice-glow", clamped.toFixed(3));
}

function sampleVoiceLevel(elapsedSec) {
  if (analyser && analyserBins && beatAudio && !beatAudio.paused) {
    analyser.getByteTimeDomainData(analyserBins);
    let sumSq = 0;
    for (let i = 0; i < analyserBins.length; i++) {
      const v = (analyserBins[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / analyserBins.length);
    return Math.min(1, rms * 5.2);
  }
  // Gentle cadence contour glow during synthetic preview beats
  return 0.25 + 0.32 * Math.abs(Math.sin(elapsedSec * 4.2));
}

function updateWordHighlights(elapsed) {
  // port: one current token from tokenAt (READ-P10), marked by player.js
  markCurrent(els.subBoko, elapsed < 0 ? -1 : tokenAt(getBeat().words, elapsed), getBeat().words, elapsed < 0 ? NaN : elapsed);
  syncReveal(elapsed);
}

/* Listen mode (READ-R11): which words of the line are revealed. Every token stays in the DOM and in the accessibility tree. */
function syncReveal(elapsed) {
  const tokens = els.subBoko.querySelectorAll(".word-token");
  const beat = getBeat();
  let n;
  if (extra.density === "reading" || extra.textShown) n = tokens.length;
  else if (extra.density === "immersive") n = 0;
  else if (extra.lineComplete) n = tokens.length;
  else n = revealedCount(beat.words, elapsed < 0 ? Number.NaN : elapsed, "listening", Boolean(beat.audio) && hasGesture);
  tokens.forEach((t, i) => {
    const v = String(i < n);
    if (t.dataset.revealed !== v) t.dataset.revealed = v;
  });
  // FRIGHT-R12.3, R12.4: as the threat nears, up to maxDroppedWords words recede (still in the DOM and the
  // accessibility tree); never in Gentle, under Reduced Motion, or once the reader has asked for the text.
  const drop = new Set(wordDropFor({
    words: Array.from(tokens, (t) => t.textContent ?? ""),
    dread: Number(state.tale?.fright?.dread?.[state.beatIdx] ?? 0),
    mode: state.fright,
    reducedMotion: state.reducedMotion,
    shown: extra.textShown,
    cfg: frightCfg,
  }));
  tokens.forEach((t, i) => {
    if (drop.has(i)) { if (t.dataset.dropped !== "true") t.dataset.dropped = "true"; }
    else if (t.dataset.dropped) delete t.dataset.dropped;
  });
  const showText = els.btnShowText;
  if (showText) showText.hidden = (extra.density === "reading" || n >= tokens.length) && drop.size === 0;
}

/* Where the voice is in the beat: live while playing, held while paused mid-beat, none before play (S4). */
function heldElapsed() {
  return state.playing || pausedOffset > 0 ? pausedOffset : -1;
}

/* The current density from the tale's level, the reader's choice, Gentle and reduced motion (READ-R11.1, READ-R11.7). */
function applyDensity() {
  const taleLevel = normLevel(state.tale?.fright?.level);
  const before = extra.density;
  extra.density = densityFor(taleLevel, extra.densityChoice, { reducedMotion: state.reducedMotion, frightSetting: state.fright });
  root.dataset.density = extra.density;
  if (started && before !== extra.density) emit({ type: "density", density: extra.density });
  document.querySelectorAll("[data-set-density]").forEach((b) => b.classList.toggle("is-active", b.dataset.setDensity === extra.density));
  const label = extra.density[0].toUpperCase() + extra.density.slice(1);
  if (els.btnDensity) {
    els.btnDensity.textContent = `Text: ${label}`;
    els.btnDensity.setAttribute("aria-label", `Text: ${label}. Change density`);
  }
  const st = document.getElementById("act-density-state");
  if (st) st.textContent = `(${label})`;
  if (state.tale && els.subBoko) syncReveal(heldElapsed());
}

function densityReasonText() {
  if (state.reducedMotion) return "Reduced Motion keeps plain reading. Turn Reduced Motion off to change the text density.";
  if (state.fright === "gentle" || taleLevelId() === "gentle") return "Gentle keeps plain reading. Choose Night or darker to change the text density.";
  return "";
}

function chooseDensity(d) {
  if (!DENSITIES.includes(d)) return;
  extra.densityChoice = d;
  store.set(KEY.density, d);
  extra.textShown = false;
  applyDensity();
  const why = extra.density !== d ? densityReasonText() : "";
  if (els.densityReason) {
    els.densityReason.textContent = why;
    els.densityReason.hidden = why === "";
  }
}

/* The fright level (READ-R13, FRIGHT-R9): one place sets it, clamps it and refreshes the chip, the segmented
   control, the reason line and "Go darker". Reduced Motion forces Gentle (D16). */
let topLevelEnabled = frightLimits.topLevelEnabled && settings.topLevelEnabled !== false; // the reader can only lower (FRIGHT-R9.4)
let readerCap = settings.intensityCap; // the reader's own cap
let intensityCap = readerCap;
let started = false;
const limits = () => ({ ...frightLimits, topLevelEnabled, intensityCap });
const taleLevelId = () => normLevel(state.tale?.fright?.level);
/** The highest level this tale offers now: its own level, the global ceiling, Reduced Motion (FRIGHT-R9.3, D16). */
const effectiveCap = () => (state.reducedMotion ? "gentle" : levelCap(taleLevelId(), limits()));

/** FRIGHT-R9.6: "Nightmare is unavailable because ..." when the tale does not declare it or maxIntensity is below its threshold. */
function nightmareWhy() {
  const lim = limits();
  const m = Number.isFinite(lim.intensityCap) ? Math.min(lim.maxIntensity, lim.intensityCap) : lim.maxIntensity;
  const why = levelUnavailable("nightmare", taleLevelId(), { ...lim, maxIntensity: m });
  return why ? ` Nightmare is unavailable because ${why}.` : "";
}

function frightReasonText() {
  if (state.reducedMotion) return "Reduced Motion keeps Gentle. Turn Reduced Motion off to choose a darker level.";
  const global = levelCeiling(limits());
  if (levelRank(global) < LEVELS.length - 1) {
    if (topLevelEnabled === false && levelRank(global) === LEVELS.length - 2) return "Nightmare is switched off on this device.";
    return `Levels above ${LEVEL_LABEL[global]} are switched off on this device.${nightmareWhy()}`;
  }
  const cap = effectiveCap();
  if (levelRank(cap) >= LEVELS.length - 1) return "";
  return `This tale goes no darker than ${LEVEL_LABEL[cap]}.${nightmareWhy()}`;
}

function refreshLightLamp() {
  // Shown while the lamp is out (FRIGHT-R12.2) and, under Reduced Motion, until the reader lights it (READ-R12.5).
  if (els.btnLightLamp) els.btnLightLamp.hidden = !((state.reducedMotion && !extra.lampLit) || lampDeath.isOut());
  refreshDragHint(); // F5b: the two hints never show together
}

/* "Drag the lamp" (READ-R12.2): at a Full Dark or darker open, until the first drag or tap on the stage, never under Reduced Motion. */
function refreshDragHint() {
  const el = document.getElementById("drag-hint");
  if (!el) return;
  const hp = document.getElementById("headphones-prompt");
  el.hidden = dragHintHidden({
    hintDone: Boolean(extra.hintDone),
    reducedMotion: state.reducedMotion,
    fright: state.fright,
    lightLampShown: Boolean(els.btnLightLamp && !els.btnLightLamp.hidden)
  });
  el.classList.toggle("is-below-prompt", Boolean(hp && !hp.hidden));
}
function dismissDragHint() {
  if (extra.hintDone) return;
  extra.hintDone = true;
  store.set(KEY.hint, "1");
  refreshDragHint();
}

function refreshFrightUi() {
  refreshLightLamp();
  refreshDragHint();
  const cap = effectiveCap();
  document.querySelectorAll("[data-set-fright]").forEach((b) => {
    const id = normLevel(b.dataset.setFright);
    b.classList.toggle("is-active", id === state.fright);
    b.setAttribute("aria-pressed", String(id === state.fright));
    const off = levelRank(id) > levelRank(cap);
    b.disabled = off;
    b.setAttribute("aria-disabled", String(off));
  });
  const reason = frightReasonText();
  if (els.frightReason) {
    els.frightReason.textContent = reason;
    els.frightReason.hidden = reason === "";
  }
  if (els.modeChip) {
    const lvl = LEVEL_LABEL[state.fright] || LEVEL_LABEL.night;
    els.modeChip.textContent = lvl;
    els.modeChip.setAttribute("aria-label", `Fright level: ${lvl}. Open settings`);
  }
  if (els.btnGoDarker) els.btnGoDarker.hidden = state.reducedMotion || goDarker(state.fright, limits(), taleLevelId()) === state.fright;
}

function setFrightLevel(level, { explicit = false, why } = {}) {
  const from = state.fright;
  let lv = normLevel(level);
  let reason = why ?? "reader";
  if (state.reducedMotion) { if (lv !== "gentle") reason = "intensity"; lv = "gentle"; }
  else if (levelRank(lv) > levelRank(effectiveCap())) { lv = effectiveCap(); reason = "intensity"; }
  state.fright = lv;
  if (lampDeath.isOut() && (lv === "gentle" || state.reducedMotion)) lampDeath.relight("level"); // FRIGHT-R5.1
  if (lv === "gentle") { dropCreatureView(); clearCounterpart(); soundFirst.cancelPending(); } // SF-E (FRIGHT-R5.2): Gentle and Reduced Motion drop a drawn creature at once
  ambient.setReducedMotion(state.reducedMotion);
  shadows.setState({ ash: ashAllowed(lv, state.reducedMotion) }); // D41 C: no ash in Gentle or under Reduced Motion
  soundFirst.setCalm(lv === "gentle" || state.reducedMotion); // D41: no Northern night voices in Gentle or under Reduced Motion
  creepLoop.resume(); // live toggle: starts again when Gentle or reduced motion turns off, stops itself when on
  root.dataset.fright = lv;
  syncParallaxFreeze();
  if (explicit) store.set(KEY.choice, lv);
  refreshFrightUi();
  syncVibrationUi();
  if (state.tale && els.subBoko) applyDensity();
  if (started && from !== lv) emit({ type: "level", from, to: lv, why: reason });
  if (started) {
    updateCameraForBeat(getBeat());
    evaluateLampProximity();
  }
}

function stopPlayback(resetWords = false) {
  if (state.playing) emit({ type: "pause" });
  state.playing = false;
  if (playbackRaf) cancelAnimationFrame(playbackRaf);
  playbackRaf = 0;
  if (beatAudio && !beatAudio.paused) {
    pausedOffset = beatAudio.currentTime || 0;
    beatAudio.pause();
  }
  setVoiceGlow(0);
  els.playIcon.innerHTML = "&#9654;";
  els.btnPlay.setAttribute("aria-label", "Play narration (kunna karatu)");
  if (resetWords) {
    pausedOffset = 0;
    updateWordHighlights(-1);
  }
}

function finishBeatPlayback() {
  const next = afterBeatEnd({ loop: state.loopLine, index: state.beatIdx, count: state.tale.beats.length });
  extra.lineComplete = true; // the whole line stays after the last word, also when it loops (READ-R11.4)
  if (next === "replay") {
    pausedOffset = 0;
    startPlayback(0);
    return;
  }
  stopPlayback(true);
  if (next === "next") goBeat(state.beatIdx + 1, { autoPlayNext: true });
  else emit({ type: "ended" });
}

function startPlayback(fromOffset = pausedOffset) {
  // port fix: a second play while playing used to start a second tick loop and lose the first frame id (READ-P15).
  if (playbackRaf) cancelAnimationFrame(playbackRaf);
  playbackRaf = 0;
  const beat = getBeat();
  const duration = cadenceDuration(beat.words);

  state.playing = true;
  emit({ type: "play" });
  els.playIcon.innerHTML = "&#10074;&#10074;";
  els.btnPlay.setAttribute("aria-label", "Pause narration (dakata)");

  const hasWav = Boolean(beat.audio) && hasGesture;
  if (hasWav) {
    ensureVoiceGraph(beat.audio);
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    beatAudio.playbackRate = state.speed;
    beatAudio.currentTime = Math.min(fromOffset, Math.max(0, duration - 0.15));
    beatAudio.play().catch(() => {});
  }

  cadenceStartTime = performance.now() - (fromOffset / state.speed) * 1000;

  const tick = () => {
    if (!state.playing) return;
    const elapsed = hasWav && beatAudio && !beatAudio.paused
      ? beatAudio.currentTime
      : ((performance.now() - cadenceStartTime) / 1000) * state.speed;

    pausedOffset = elapsed;
    updateWordHighlights(elapsed);
    setVoiceGlow(sampleVoiceLevel(elapsed));

    if (elapsed >= duration) {
      finishBeatPlayback();
      return;
    }
    playbackRaf = requestAnimationFrame(tick);
  };
  playbackRaf = requestAnimationFrame(tick);
}

function playWordClip(wordObj) {
  const beat = getBeat();
  if (!beat.audio || !wordObj || !hasGesture) return;
  stopPlayback(false);
  ensureVoiceGraph(beat.audio);
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  if (wordClipEndTimer) clearTimeout(wordClipEndTimer);

  const clipStart = Math.max(0, wordObj.t0 - 0.03);
  const clipDur = Math.max(0.28, (wordObj.t1 + 0.06) - clipStart);
  beatAudio.playbackRate = state.speed;
  beatAudio.currentTime = clipStart;
  beatAudio.play().catch(() => {});
  setVoiceGlow(0.75);

  wordClipEndTimer = setTimeout(() => {
    beatAudio.pause();
    setVoiceGlow(0);
  }, (clipDur / state.speed) * 1000);
}

/* =========================================================================
   2.5D LIGHTING, CAMERA RIG & CROP-ACCURATE HOTSPOTS
   ========================================================================= */
function updateCameraForBeat(beat) {
  const cam = getCam(beat);
  const scene = getScene(beat);
  applySceneLayers(scene);
  syncClip(beat, scene);
  // H-1: the painted plate is labelled AI-assisted; only a scene that says it is not (aiAssisted: false) drops the label.
  const plateLabel = document.getElementById("plate-label");
  if (plateLabel) plateLabel.hidden = scene.aiAssisted === false;
  if (els.stageArt.dataset.sceneId !== scene.id) {
    const nextSrc = asset(scene.src);
    if (!els.stageArt.dataset.sceneId) {
      // First paint: the markup ships no placeholder, so the plate is set at once, with no fade.
      if (nextSrc) els.stageArt.src = nextSrc;
      els.stageArt.alt = beat.artAlt || scene.alt;
      els.stageArt.dataset.sceneId = scene.id;
    } else {
    els.stageArt.classList.add("is-fading");
    later(() => {
      if (nextSrc) els.stageArt.src = nextSrc; else els.stageArt.removeAttribute("src");
      els.stageArt.alt = beat.artAlt || scene.alt;
      els.stageArt.dataset.sceneId = scene.id;
      els.stageArt.classList.remove("is-fading");
    }, state.reducedMotion ? 40 : 180);
    }
  }

  // Compute safe subtle camera shift + focal object-position for portrait viewports
  const [fx, fy] = cam.focus;
  els.stageArt.style.objectPosition = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
  // r5 F3: a cutout is cropped with the plate's own focus, or it is drawn somewhere else on the plate (PL-3).
  for (const img of document.querySelectorAll(".layer-img")) img.style.objectPosition = els.stageArt.style.objectPosition;
  const zoom = state.reducedMotion ? 1.0 : cam.zoom;
  const maxShift = Math.max(0, (zoom - 1) * 32);
  const shiftX = ((0.5 - fx) * maxShift).toFixed(2);
  const shiftY = ((0.5 - fy) * maxShift).toFixed(2);

  root.style.setProperty("--cam-x", `${shiftX}%`);
  root.style.setProperty("--cam-y", `${shiftY}%`);
  root.style.setProperty("--cam-zoom", String(zoom));
  applyPlateLift();

  // Courtyard spider silhouette shows cleanly only in Scene 1
  setHidden(els.svgCourtyardMid, (beat.sceneId ?? scene.id) !== "courtyard"); // an SVG has no .hidden property (R-2)
  // R-7: on the dawn plate the dark lifts, whether the stones were thrown or skipped.
  root.toggleAttribute("data-dawn-scene", (beat.sceneId ?? scene.id) === "dawn");

  // Independent Dodo Threat Silhouette Layer active on Beast/Monster Beat 4
  const isThreat = Boolean(beat.monster);
  // R4 N2: a tale with its own creature cutouts keeps the plane (the monster stays present) but not the mock's eyes or shape.
  els.dodoThreatPlane.dataset.cutout = String(hasThreatCutout(state.tale));
  els.dodoThreatPlane.hidden = !isThreat;
  startOrStopCreep(isThreat);

  // Sync haunted shadow canvas & audio tension
  shadows.setState({
    taleId: state.tale?.id ?? "",
    beatIndex: beat.n - 1,
    caution: cam.dread >= 0.7,
    wickPct: Math.max(22, Math.round((1 - cam.dread) * 100)),
    motion: state.reducedMotion ? "still" : "drift",
    ash: ashAllowed(state.fright, state.reducedMotion)
  });
  ambient.setTension(cam.dread);
  soundFirst.setDread(cam.dread);
  if (!beat.monster) soundFirst.setProximity(0); // D41: a beat with no threat lets the wind back
}

/* FRIGHT 2.1: one rAF loop writes --creep (0..1); --threat-creep (px) follows it for the existing silhouette rule. */
const CREEP_PX = 26;
let stonesBar = null;
/* FRIGHT 2.7 (FRIGHT-R12.1, R12.2): the lamp goes out on a lamp event of score 4+, for at most lampOutMs. */
/* FRIGHT 2.8 (FRIGHT-R8.6, R11.1, R1.4): every scare event goes through `routePeaks` (mayPlay, then the sound cue and the
   lamp, creature and haptic effects, then the `dread` event). One played list for every kind; nothing plays outside it. */
let played = [];
const OMEN_SCORE = 2; // the "Cold air stirs" danger omen: below the peak threshold, so it never takes a peak slot
let haptics = null;
let hapticSwitch = false; // the reader's vibration switch; the haptics object is built on first use, once the tale is set
const hapticsFor = () => {
  if (!haptics) { haptics = createHaptics(typeof navigator === "undefined" ? {} : navigator, frightCfg, state.tale?.fright?.budget); haptics.setSwitch(hapticSwitch); }
  return haptics;
};
const setHapticSwitch = (on) => { hapticSwitch = Boolean(on); haptics?.setSwitch(hapticSwitch); };
/** F8 (d41-reader-r1): Gentle and Reduced Motion never vibrate, so the switch is shown disabled there, with the reason. */
function syncVibrationUi() {
  const chk = document.getElementById("chk-vibration");
  if (!chk) return;
  const off = state.fright === "gentle" || state.reducedMotion;
  chk.disabled = off;
  const lbl = document.getElementById("lbl-vibration");
  if (lbl) lbl.title = off ? "Off in Gentle and under Reduced Motion" : "";
}
let creatureView = null; // { canvas, stop }
function dropCreatureView() {
  creatureView?.stop();
  creatureView = null;
}
let counterpartTimer = 0;
function clearCounterpart() {
  clearTimeout(counterpartTimer);
  counterpartTimer = 0;
  delete root.dataset.counterpart;
}
function showCounterpart(kind) {
  clearCounterpart();
  root.dataset.counterpart = kind;
  counterpartTimer = later(clearCounterpart, 1800);
}
/* The 2.5D cutout creature (monster-25d.js, loaded on first use), drawn from the scene's own atlas, a few seconds, then removed. */
function showCreature() {
  const scene = getScene(getBeat());
  if (!scene?.atlas || state.reducedMotion) return;
  const forScene = scene.id;
  import("./monster-25d.js").then(({ createMonster25D }) => {
    if (disposed || getScene(getBeat()).id !== forScene) return;
    const plane = document.getElementById("plane-mid");
    if (!plane) return;
    dropCreatureView();
    const canvas = document.createElement("canvas");
    canvas.className = "creature-25d";
    canvas.setAttribute("aria-hidden", "true");
    plane.appendChild(canvas);
    const m = createMonster25D(canvas, { atlas: { ...scene.atlas, src: asset(scene.atlas.src) } });
    if (!m) { canvas.remove(); return; }
    let raf = 0;
    const t0 = nowSec();
    let last = t0;
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; canvas.remove(); };
    creatureView = { canvas, stop };
    const frame = () => {
      const t = nowSec();
      m.render({ lx: state.lampX, ly: state.lampY, creep: state.creepPx / CREEP_PX, fright: state.fright, reducedMotion: state.reducedMotion }, t - last, t - t0);
      last = t;
      if (t - t0 > 4 || creatureView?.canvas !== canvas) { if (creatureView?.canvas === canvas) dropCreatureView(); else stop(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }).catch(() => emit({ type: "error", code: "image", message: "the creature module failed to load" }));
}
function runPeakEvents(fx) {
  const budget = state.tale?.fright?.budget;
  const beat = state.beatIdx + 1;
  played = routePeaks({
    events: (state.tale?.fright?.events ?? []).filter((e) => e.beat === beat),
    budget, played, now: nowSec(), beatCount: state.tale?.beats?.length, cfg: frightCfg,
    mode: fx.mode, reducedMotion: state.reducedMotion,
    emit,
    sinks: {
      sound: (e) => {
        const r = soundFirst.playPeak(e, { mode: fx.mode, reducedMotion: state.reducedMotion, soundOn: state.soundWanted && hasGesture });
        if (!r.played && !r.deferred) showCounterpart(r.counterpart); // SF-D: no sound, so the counterpart carries the beat
      },
      lamp: (e) => { if (shouldKillLamp(e, fx.mode, state.reducedMotion)) lampDeath.kill(); },
      creature: () => showCreature(),
      haptic: (e) => { if (hapticsFor().fire(e, fx.mode, state.reducedMotion)) emit({ type: "haptic", pulses: 1 }); },
    },
  });
}
const lampDeath = createLampDeath({
  lampOutMs: frightCfg.lampOutMs,
  schedule: (fn, ms) => later(fn, ms),
  cancel: (id) => clearTimeout(id),
  onChange: (s) => {
    root.dataset.lamp = s;
    refreshLightLamp();
    emit({ type: "lamp", state: s });
  },
});
const creepLoop = createCreepLoop({
  raf: (fn) => requestAnimationFrame(fn),
  caf: (id) => cancelAnimationFrame(id),
  write: (v) => {
    root.style.setProperty("--creep", v);
    state.creepPx = Number(v) * CREEP_PX;
    root.style.setProperty("--threat-creep", `${state.creepPx}px`);
  },
  inputs: () => ({
    // FRIGHT-R2.1: creep only at Full Dark or Nightmare on a beat with dread >= creepDread (effectsFor decides).
    rate: state.creepActive
      ? effectsFor({ tale: state.tale, beatIdx: state.beatIdx, mode: state.fright, reducedMotion: state.reducedMotion, maxIntensity: intensityCap, cfg: frightCfg }).creepRate
      : 0,
    lit: state.dodoLit,
    reducedMotion: state.reducedMotion,
    hidden: document.hidden === true,
  }),
  cfg: frightCfg,
});

function startOrStopCreep(active) {
  state.creepActive = Boolean(active);
  creepLoop.stop();
  if (active) creepLoop.start();
}

/* r5 F3: on a portrait view the cover-fit plate has no vertical slack, so the parallax rig (the plate planes only; the
   lamp veil, labels, prompts and pins stay put) is lifted until the beat's focus point sits in the clear band between
   the header and the HUD. `--plate-lift` is read back by the lamp masks inside the rig and by positionHotspots(). */
function applyPlateLift() {
  const rig = document.getElementById("parallax-rig");
  const view = els.stageViewport?.getBoundingClientRect();
  if (!rig || !view || !view.width || !view.height) return 0;
  const head = document.querySelector(".site-head")?.getBoundingClientRect();
  const hud = document.getElementById("stage-hud")?.getBoundingClientRect();
  const beat = getBeat();
  const cam = getCam(beat);
  const plate = getScene(beat).artSize || { w: 1376, h: 768 };
  const zoom = state.reducedMotion ? 1.0 : cam.zoom;
  const band = head && hud ? { top: head.bottom - view.top, bottom: hud.top - view.top } : { top: 0, bottom: 0 };
  const lift = plateLift(plate, { w: view.width, h: view.height }, cam.focus, zoom, band);
  if (lift !== state.plateLift) {
    state.plateLift = lift;
    root.style.setProperty("--plate-lift", `${lift}px`);
    syncRigLamp();
  }
  return lift;
}
// Inside the lifted rig the lamp masks must aim `lift` px lower in rig coordinates to stay under the lamp (F3).
function syncRigLamp() {
  root.style.setProperty("--lamp-y-rig", `calc(${(state.lampY * 100).toFixed(2)}% + ${state.plateLift || 0}px)`);
}

function positionHotspots() {
  const beat = getBeat();
  const cam = getCam(beat);
  const view = els.stageViewport.getBoundingClientRect();
  if (!view.width || !view.height) return;
  const lift = applyPlateLift();

  // port: geometry from the pure functions in stage.js (docs/interfaces.md section 5), plate size from the scene.
  const plate = getScene(beat).artSize || { w: 1376, h: 768 };
  const vw = { w: view.width, h: view.height };
  const zoom = state.reducedMotion ? 1.0 : cam.zoom;
  const crop = coverCrop(plate, vw, cam.focus, zoom);
  const planeW = view.width * 1.08;
  const planeH = view.height * 1.08;
  const maxShift = Math.max(0, (zoom - 1) * 32);
  const camShiftPxX = (((0.5 - cam.focus[0]) * maxShift) / 100) * planeW;
  const camShiftPxY = (((0.5 - cam.focus[1]) * maxShift) / 100) * planeH;

  const pins = els.hotspotPlane.querySelectorAll(".hotspot-pin");
  const hudEl = document.getElementById("stage-hud");
  const safe = { minY: 68, maxY: view.height - (hudEl ? hudEl.offsetHeight : 170) - 28 };
  const placed = [];

  pins.forEach((pin, idx) => {
    const hs = beat.hotspots[idx];
    if (!hs) return;
    const raw = plateToView(hs, crop, plate);
    raw.py -= lift; // the plate is drawn `lift` px higher (F3)
    const pinW = pin.offsetWidth;
    const pinH = pin.offsetHeight;
    let { px, py } = clampPin(raw.px, raw.py, pinW, pinH, vw, safe);
    const w = pinW || 180;
    const halfH = Math.ceil((pinH || 38) / 2) + 4;
    const minY = safe.minY + halfH;
    const maxY = Math.max(minY, safe.maxY - halfH);

    // Prevent pin overlap on narrow portrait crops (mock behaviour; only y moves, so the x clamp holds)
    for (const prev of placed) {
      const minSepX = Math.max(130, Math.ceil((w + prev.w) / 2) + 8);
      if (Math.abs(px - prev.x) < minSepX && Math.abs(py - prev.y) < 52) {
        py = prev.y - 56 >= minY ? prev.y - 56 : Math.min(maxY, prev.y + 56);
      }
    }
    placed.push({ x: px, y: py, w });

    pin.style.left = `${px}px`;
    pin.style.top = `${py}px`;

    if (hs.monster && els.dodoThreatPlane) {
      const midX = ((px - view.width * 0.5) - camShiftPxX * 1.15) / zoom + planeW * 0.5;
      const midY = ((py + lift - view.height * 0.5) - camShiftPxY * 1.15) / zoom + planeH * 0.5;
      els.dodoThreatPlane.style.left = `${midX.toFixed(1)}px`;
      els.dodoThreatPlane.style.top = `${midY.toFixed(1)}px`;
    }
  });
}

/* Full Dark and Nightmare light only what the lamp reaches. */
const isDark = () => levelRank(state.fright) >= levelRank("fulldark");

function evaluateLampProximity() {
  const beat = getBeat();
  const view = els.stageViewport.getBoundingClientRect();
  if (!view.width || !view.height) return;

  const pins = els.hotspotPlane.querySelectorAll(".hotspot-pin");
  let threatWasLit = false;
  let threatAt = null;

  pins.forEach((pin, idx) => {
    const hs = beat.hotspots[idx];
    if (!hs) return;
    const pinX = parseFloat(pin.style.left || "0") / view.width;
    const pinY = parseFloat(pin.style.top || "0") / view.height;
    const dist = Math.hypot(state.lampX - pinX, state.lampY - pinY);
    const hitRadius = isDark() ? 0.17 : 0.28;
    const lit = state.fright === "gentle" || dist <= hitRadius;
    pin.dataset.lit = String(lit);
    if (hs.monster && lit) {
      threatWasLit = true;
      threatAt = { x: pinX, y: pinY };
    }
  });

  state.dodoLit = threatWasLit;
  lingerEyes.update({ lit: threatWasLit, monster: Boolean(beat.monster), x: threatAt?.x ?? state.lampX, y: threatAt?.y ?? state.lampY, fright: state.fright, reducedMotion: state.reducedMotion });
  soundFirst.setProximity(beat.monster && threatWasLit ? 1 : 0); // D41: the wind stops when the lamp finds the threat
  stonesBar?.setLamp(threatWasLit);
  els.dodoThreatPlane.dataset.lit = String(threatWasLit);

  if (beat.monster && threatWasLit) {
    creepLoop.add(-1);
    if (isDark() && !automaticLamp && state.coldCueShownForBeat !== beat.n) {
      state.coldCueShownForBeat = beat.n;
      /* FRIGHT 2.8 (B-3): the omen is a score-2 sound event. It goes through the same gate as every scare, so it counts
         against the dread budget, a refusal is reported as `dread-dropped`, and a refused omen shows no cue and makes no sound. */
      let omenPlayed = false;
      played = routePeaks({
        events: [{ beat: beat.n, kind: "sound", score: OMEN_SCORE }],
        budget: state.tale?.fright?.budget, played, now: nowSec(), beatCount: state.tale?.beats?.length, cfg: frightCfg,
        mode: state.fright, reducedMotion: state.reducedMotion, emit,
        sinks: { sound: () => { omenPlayed = true; } },
      });
      if (omenPlayed) {
        els.stageCue.textContent = "Cold air stirs — your lamp catches Dodo watching.";
        els.stageCue.hidden = false;
        ambient.playOmen("danger");
        later(() => {
          if (getBeat().n === beat.n) els.stageCue.hidden = true;
        }, 3200);
      }
    }
  }
}

function handlePointerMove(clientX, clientY) {
  idle.input(nowSec());
  const rect = els.stageViewport.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  setLamp(nx, ny);
}

/* READ-R18.1 (READ 8.1): parallax layers[] from the tale pack. */
function parallaxFrozen() {
  return layersFrozen({ reducedMotion: state.reducedMotion, fright: state.fright, taleId: state.tale?.id ?? tale?.id });
}
function syncParallaxFreeze() {
  if (!parallaxFrozen()) return;
  root.style.setProperty("--px", "0px");
  root.style.setProperty("--py", "0px");
}
function applySceneLayers(scene) {
  if (layerSceneId === scene.id) return;
  layerSceneId = scene.id;
  const depths = planeDepths(scene.layers);
  for (const [id, depth] of Object.entries(depths)) document.getElementById(id)?.style.setProperty("--layer-depth", String(depth));
  dropLayerImages();
  const dropImgs = mountLayerImages(scene, {
    asset,
    onError: (message) => emit({ type: "error", code: "image", message }),
  });
  // READ 8.2: the creature atlas, loaded lazily and only for a scene that has one (READ-R18.6).
  let dropCreature = () => {};
  let dropEffects = () => {};
  dropLayerImages = () => { dropImgs(); dropCreature(); dropCreature = () => {}; dropEffects(); dropEffects = () => {}; };
  const forScene = scene.id;
  // READ 8.3: fog, flicker, embers and soot, loaded lazily and only for a scene that has effects (READ-R18.6).
  if (Array.isArray(scene.effects) && scene.effects.length) {
    import("./effects.js").then(({ mountEffects }) => {
      if (disposed || layerSceneId !== forScene) return;
      const plane = document.getElementById("plane-mid");
      if (!plane) return;
      dropEffects = mountEffects(plane, scene.effects, {
        reducedMotion: () => state.reducedMotion,
        frozen: parallaxFrozen,
        onError: (message) => emit({ type: "error", code: "image", message }),
      });
    }).catch(() => emit({ type: "error", code: "image", message: "the effects module failed to load" }));
  }
  if (!scene.atlas) return;
  import("./atlas.js").then(({ atlasValid, mountAtlasCreature }) => {
    if (disposed || layerSceneId !== forScene) return;
    if (!atlasValid(scene.atlas)) {
      emit({ type: "error", code: "image", message: `scene ${forScene}: atlas is not 8 to 24 frames with a lamp-only reveal` });
      return;
    }
    const plane = document.getElementById("plane-mid");
    if (!plane) return;
    dropCreature = mountAtlasCreature(plane, scene.atlas, {
      asset,
      frozen: parallaxFrozen,
      depth: depths["plane-mid"],
      onError: (message) => { dropCreature = () => {}; emit({ type: "error", code: "image", message }); },
    });
  }).catch(() => emit({ type: "error", code: "image", message: "the creature module failed to load" }));
}

/* READ-R18.4 (READ 8.4): a scene's looping clip, on its own beat only. "poster" whenever the planes are frozen
   (Reduced Motion, Gentle, baby-witch-town); the limits come from config/pack.json. */
let clipKey = "";
let dropClip = () => {};
let lastClipBeat = null;
let lastClipScene = null;
function syncClip(beat, scene) {
  lastClipBeat = beat;
  lastClipScene = scene;
  const clip = (Array.isArray(scene?.clips) ? scene.clips : []).find((c) => c?.beat === beat?.n);
  // The lazy plan (LIB-R8.1): "none" before the first gesture (no request), "poster" for Gentle, Reduced Motion and frozen
  // tales, "play" otherwise.
  const mode = clipMode({ gentle: parallaxFrozen() || state.fright === "gentle", reducedMotion: state.reducedMotion, gestureSeen: hasGesture });
  const key = clip && mode !== "none" ? `${scene.id}|${clip.src}|${mode}` : "";
  if (key === clipKey) return;
  dropClip();
  dropClip = () => {};
  clipKey = key;
  if (!clip || mode === "none") return;
  const sceneId = scene.id;
  import("./clips.js").then(({ clipValid, clipProblem, mountClip }) => {
    if (disposed || clipKey !== key) return;
    if (!clipValid(clip, packCfg)) {
      emit({ type: "error", code: "image", message: clipProblem(clip, packCfg) });
      return;
    }
    const plane = document.getElementById("plane-mid");
    if (!plane) return;
    dropClip = mountClip(plane, clip, {
      mode,
      asset,
      onState: (s) => emit({ type: "clip", sceneId, state: s }),
      onError: (message) => { dropClip = () => {}; emit({ type: "error", code: "image", message }); },
    });
  }).catch(() => emit({ type: "error", code: "image", message: "the clip module failed to load" }));
}

/* Move the lamp to a point in plate fractions. Used by the pointer, the first-beat drift and the idle sweep. */
function setLamp(nx, ny) {
  state.lampX = nx;
  state.lampY = ny;

  root.style.setProperty("--lamp-x", `${(nx * 100).toFixed(2)}%`);
  root.style.setProperty("--lamp-y", `${(ny * 100).toFixed(2)}%`);
  syncRigLamp();
  root.style.setProperty("--lx", `${(nx * 100).toFixed(2)}%`);
  root.style.setProperty("--ly", `${(ny * 100).toFixed(2)}%`);

  // READ-R18.1: the planes drift with the lamp, frozen under Reduced Motion, in Gentle and in a still tale.
  const off = parallaxOffset(nx, ny, parallaxFrozen());
  root.style.setProperty("--px", `${off.px === 0 ? "0" : off.px.toFixed(2)}px`);
  root.style.setProperty("--py", `${off.py === 0 ? "0" : off.py.toFixed(2)}px`);

  shadows.setState({ lampNormX: nx, lampNormY: ny });
  ambient.setLampPosition(nx, ny);
  evaluateLampProximity();
}

/* =========================================================================
   RENDER BEAT + WORD NOTES + MODALS
   ========================================================================= */
function getBeat() {
  return state.tale.beats[state.beatIdx];
}

/* port: the note popover lives in note-popover.js (READ-R6). */
const notePop = createNotePopover({
  root: document,
  getVoices: () => (typeof speechSynthesis !== "undefined" ? speechSynthesis.getVoices() : []),
  hasAudio: () => Boolean(getBeat().audio),
  onHear: (h) => {
    if (h.mode === "seek") playWordClip(state.activeWordTiming);
    else if (h.mode === "speech" && hasGesture && typeof SpeechSynthesisUtterance !== "undefined") {
      const u = new SpeechSynthesisUtterance(h.w);
      u.lang = "ha-NG";
      speechSynthesis.speak(u);
    }
  },
  onSave: (note) => {
    const term = note.w || note.label?.ha || "";
    const gloss = note.gloss || note.note || "";
    const word = { term, gloss, beat: getBeat().n };
    if (!state.savedWords.some((x) => x.term === term)) {
      state.savedWords.push(word);
      try { localStorage.setItem("tatsuniya_motion_words", JSON.stringify(state.savedWords)); } catch { emit({ type: "error", code: "storage", message: "could not save the word" }); }
      emit({ type: "save-word", word });
    }
    els.savedCountBadge.textContent = `(${state.savedWords.length})`;
    els.btnSaveWord.textContent = "Saved!";
    later(() => { els.btnSaveWord.textContent = "Save word (ajiye)"; }, 1200);
  },
  onSource: () => {
    syncSourceDialog();
    openDialog("source");
  },
});

function renderHotspots(beat) {
  els.hotspotPlane.innerHTML = "";
  beat.hotspots.forEach((hs) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hotspot-pin${hs.monster ? " is-monster" : ""}`;
    btn.dataset.lit = state.fright === "gentle" ? "true" : "false";
    const span = document.createElement("span");
    span.textContent = hs.label.en;
    const dot = document.createElement("span");
    dot.className = "hotspot-dot";
    dot.setAttribute("aria-hidden", "true");
    btn.append(dot, span);
    btn.addEventListener("click", () => {
      if (state.playing) stopPlayback(false);
      state.activeWordTiming = null;
      notePop.open({
        w: `${hs.label.en} (${hs.label.ha})`,
        label: hs.label,
        gloss: hs.note
      }, null, btn);
    });
    els.hotspotPlane.appendChild(btn);
  });
  positionHotspots();
  evaluateLampProximity();
}

function renderSteps() {
  els.steps.innerHTML = "";
  state.tale.beats.forEach((b, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `step-dot${b.monster ? " is-fear" : ""}${idx === state.beatIdx ? " is-current" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(idx === state.beatIdx));
    btn.setAttribute("aria-label", `Beat ${b.n}`);
    btn.addEventListener("click", () => goBeat(idx));
    els.steps.appendChild(btn);
  });
  els.steps.querySelector(".is-current")?.scrollIntoView?.({ block: "nearest", inline: "center" });
}

function renderStones(beat) {
  if (!els.stonesBar) return;
  // READ-R18.5: the one interactive moment, on the beat the tale names, never on every monster beat.
  const showStones = state.beatIdx === interactiveBeat(state.tale) && !state.stonesSkipped;
  els.stonesBar.hidden = !showStones;
  document.documentElement.dataset.stones = String(showStones);
  if (!showStones) return;
  if (els.btnSkipStones) {
    els.btnSkipStones.textContent = skipLabel(state.tale);
    els.btnSkipStones.setAttribute("aria-label", skipAriaLabel(state.tale));
    els.btnSkipStones.hidden = false;
  }

  stonesBar?.render();
}

function renderBeat({ fromSettings = false } = {}) {
  const beat = getBeat();
  const cam = getCam(beat);
  const scene = getScene(beat);

  // The draft label is its own badge so the phone line can never truncate it (READ-R19.3, honesty rules).
  const draftBadge = document.getElementById("draft-badge");
  // Fails closed: hidden only for a signed review (needsNativeReview false, a named reviewer and a date).
  const rv = state.tale?.review;
  if (draftBadge) draftBadge.hidden = Boolean(rv && rv.needsNativeReview === false && rv.by && rv.date);
  // F1/F2: the header and the Source sheet title carry this tale's own number.
  const num = state.tale?.number;
  const brandSub = document.getElementById("brand-sub");
  if (brandSub && state.tale) {
    const base = brandCredit(state.tale);
    brandSub.textContent = num ? `${base} · Story ${num}` : base;
  }
  const srcTitle = document.getElementById("source-title");
  if (srcTitle && state.tale) {
    const base = sourceTitle(state.tale);
    srcTitle.textContent = num ? `${base} (No. ${num})` : base;
  }
  els.storyKicker.textContent = "";
  els.storyKicker.append(`${creditLine()} · `, `${beat.sourcePage}`);
  // S2-F1: the number and the scene label drop out on a phone (until the provenance toggle opens the full line).
  const extra = document.createElement("span");
  extra.className = "kick-extra";
  extra.textContent = ` · No. ${state.tale?.number ?? ""} · ${scene.label}`;
  els.storyKicker.append(extra);
  // port: honest badge (READ-R9.3); the mock said "Human Narration" for any audio and "Full main telling" for none.
  els.audioBadge.textContent = badgeFor(beat);
  els.beatCounter.textContent = `${beat.n} / ${state.tale.beats.length}`;
  els.btnPrev.disabled = state.beatIdx === 0;
  els.btnNext.disabled = state.beatIdx === state.tale.beats.length - 1;

  // port: word tokens from player.js (READ-R5); a token with no note opens nothing (READ-R6.4).
  // A settings change keeps the tokens (and keyboard focus) and emits no beat event.
  if (!fromSettings) renderTokens(els.subBoko, beat, {
    onNote: (note, timing, btn) => {
      if (state.playing) stopPlayback(false);
      state.activeWordTiming = timing;
      notePop.open(note, timing, btn);
      emit({ type: "word", beat: getBeat().n, index: Number(btn.dataset.i), w: btn.textContent });
    },
  });

  // English layer, Exam mode and the hikima card (READ-R9.1, READ-R9.5)
  renderCaptions(document, state.tale, beat, { showEn: state.showEn, exam: state.examMode, revealed: state.examRevealedBeat === state.beatIdx });
  // S-3: the two switches show the state the engine holds (a stored setting, or setSettings), not only what was clicked.
  const chkExamEl = document.getElementById("chk-exam");
  if (chkExamEl) chkExamEl.checked = state.examMode;
  const chkEnEl = document.getElementById("chk-en");
  if (chkEnEl) chkEnEl.checked = state.showEn;

  // Update bookmark state in overflow menu
  const isMarked = state.bookmarks.has(beat.n);
  els.bookmarkState.textContent = isMarked ? "Saved" : "";

  updateCameraForBeat(beat);
  renderHotspots(beat);
  renderStones(beat);
  renderSteps();
  // R-6: the last beat ends the telling and offers the way out. No text is added to the tale.
  const backShelf = document.getElementById("btn-back-shelf");
  if (backShelf) backShelf.hidden = state.beatIdx !== state.tale.beats.length - 1;
  syncReveal(heldElapsed());
  if (!fromSettings) {
    // FRIGHT-R10.3: a silence beat holds the bed and the cues quiet before the worst moment.
    const fx = effectsFor({ tale: state.tale, beatIdx: state.beatIdx, mode: state.fright, reducedMotion: state.reducedMotion, maxIntensity: intensityCap, cfg: frightCfg });
    if (fx.silenceMs > 0 && state.soundWanted && hasGesture) { soundFirst.hold(fx.silenceMs); ambient.hold(fx.silenceMs); }
    dropCreatureView(); // SF-E: a creature never outlives its beat
    soundFirst.cancelPending(); // S-1: nor does a cue waiting for a silence
    clearCounterpart();
    runPeakEvents(fx);
    emit({ type: "beat", index: state.beatIdx, n: beat.n });
  }
}

/* The credit comes from the tale's own source block, never a fixed name (READ-R9.3). */
function creditLine() {
  const src = state.tale?.source ?? {};
  const who = String(src.collectorTranslator || "").trim().split(/\s+/).pop() || "Source";
  const a = src.year, b = src.hausaYear;
  const years = a && b && a !== b ? `${Math.min(a, b)}–${Math.max(a, b)}` : String(a || b || "");
  return years ? `${who} ${years}` : who;
}

function goBeat(nextIdx, { autoPlayNext = false } = {}) {
  const clamped = Math.max(0, Math.min(state.tale.beats.length - 1, nextIdx));
  if (clamped !== state.beatIdx) state.examRevealedBeat = -1; // PACK-R3.2: Reveal lasts for the current beat only
  stopPlayback(true);
  state.beatIdx = clamped;
  extra.textShown = false;
  extra.lineComplete = false;
  renderBeat();
  if (autoPlayNext) startPlayback(0);
}

/* =========================================================================
   SHARE CARD CANVAS + CLASS PACKET + WORDBOOK + REPORT
   ========================================================================= */
/** Draw the card through share-card.ts (PACK-R4): layout, truncation, the provenance label and the font wait live there. */
async function drawShareCard() {
  const beat = getBeat();
  const card = await makeShareCard(
    { slug: state.tale.slug ?? state.tale.id, title: state.tale.title, source: state.tale.source, review: state.tale.review },
    { n: beat.n, ha: beat.ha, en: beat.en, sourcePage: beat.sourcePage },
  );
  drawSharePreview(els.shareCanvas, card.canvas);
  extra.shareCard = card;
  return card;
}
function syncSourceDialog() {
  // port: the sheet is filled by source-sheet.js (READ-R7)
  renderSourceSheet(document, state.tale, getBeat());
  // Owner, 1 Dec 2026: the draft and voice labels left the reading screen; Source carries them (honesty rules).
  const labels = document.getElementById("src-labels");
  if (labels) {
    const draft = document.getElementById("draft-badge");
    labels.textContent = [draft && !draft.hidden ? draft.textContent : "", els.audioBadge?.textContent ?? ""].filter((s) => s.trim()).join(" · ");
  }
}

function syncPacketDialog() {
  els.wordbookTotal.textContent = String(state.savedWords.length);
  els.savedCountBadge.textContent = `(${state.savedWords.length})`;

  els.wordbookList.innerHTML = "";
  if (state.savedWords.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No saved words yet. Tap any dotted word in the Hausa subtitle and press Save Word to build your vocabulary sheet.";
    els.wordbookList.appendChild(li);
  } else {
    state.savedWords.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong lang="ha">${item.term}</strong> — ${item.gloss}`;
      els.wordbookList.appendChild(li);
    });
  }

  els.packetTableBody.innerHTML = "";
  const collection = state.tale?.source?.collection;
  const heads = PACKET_COLUMNS[collection] ?? PACKET_COLUMNS["tremearne-1913-1914"];
  document.querySelectorAll(".packet-table thead th").forEach((th, i) => { if (heads[i]) th.textContent = heads[i]; });
  const h3s = document.querySelectorAll("#packet-dialog h3");
  if (h3s[1]) h3s[1].textContent = packetTableHeading(PACKET_COLUMNS[collection] ? collection : "tremearne-1913-1914");
  state.tale.beats.forEach((b) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${b.n} (p. ${b.sourcePage})</td>
      <td>${b.colonial1913}</td>
      <td lang="ha">${b.ha}</td>
      <td>${b.en}</td>
    `;
    els.packetTableBody.appendChild(tr);
  });
}

/** Say something in the packet sheet's live region (never `hidden`, UI-12). */
function packetSaid(text) {
  const s = document.getElementById("packet-status");
  if (s) s.textContent = text;
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* =========================================================================
   EVENT WIRING
   ========================================================================= */
function wireEvents() {
  setupDialogFallbacks();
  track(document, "visibilitychange", () => creepLoop.resume()); // a tab that comes back restarts the loop from 0

  // Stage pointer/touch tracking for 2.5D parallax & lamp sweep
  els.stageViewport.addEventListener("pointermove", (e) => handlePointerMove(e.clientX, e.clientY));
  els.stageViewport.addEventListener("pointerdown", (e) => {
    // READ-R12.4: capture so a finger drag keeps moving the lamp and is not claimed as a scroll.
    // SF-A: not on a control; a captured pointer would send the click to the stage instead of the button.
    const onControl = e.target instanceof Element && e.target.closest("button, a, [role=button]");
    if (!onControl) try { els.stageViewport.setPointerCapture(e.pointerId); } catch { /* a synthetic or ended pointer cannot be captured */ }
    dismissDragHint();
    handlePointerMove(e.clientX, e.clientY);
  });
  const releaseCapture = (e) => {
    try { if (els.stageViewport.hasPointerCapture(e.pointerId)) els.stageViewport.releasePointerCapture(e.pointerId); } catch { /* already released */ }
  };
  els.stageViewport.addEventListener("pointerup", releaseCapture);
  els.stageViewport.addEventListener("pointercancel", releaseCapture);
  // port: the first gesture unlocks sound (READ-R9.6); capture so it is seen before the control's own handler.
  const onGesture = () => {
    lampDeath.relight("input"); // FRIGHT-R12.2: any tap or key relights the lamp at once
    if (hasGesture) return;
    hasGesture = true;
    if (lastClipBeat) syncClip(lastClipBeat, lastClipScene); // the lazy plan: a clip waits for the first gesture
    if (state.soundWanted) { soundFirst.start(); ambient.setEnabled(true); } // the bed first: the ambient layer shares its context
  };
  track(document, "pointerdown", onGesture, true);
  track(document, "keydown", onGesture, true);
  track(document, "keydown", () => idle.touch(nowSec()), true);
  track(document, "pointerdown", () => idle.touch(nowSec()), true);
  els.btnLightLamp?.addEventListener("click", () => {
    if (lampDeath.isOut() || !state.reducedMotion) { lampDeath.relight("input"); refreshLightLamp(); return; } // FRIGHT-R12.2
    // Reduced Motion: the lamp never drifts or sweeps, so the reader lights it by hand (READ-R12.5, FRIGHT-R12.2).
    idle.input(nowSec());
    extra.lampLit = true;
    setLamp(0.5, 0.45);
    evaluateLampProximity();
    refreshLightLamp();
    emit({ type: "lamp", state: "lit" });
  });
  track(window, "orientationchange", () => positionHotspots());
  // An OS Reduced Motion change mid-read takes the same path as the in-app switch (READ-R12.5, D16).
  if (prefersReducedOS.addEventListener) {
    const onMq = () => { applySettings({ reducedMotion: inAppReduced || prefersReducedOS.matches }, true); syncMotionLock(); };
    prefersReducedOS.addEventListener("change", onMq);
    tracked.push(() => prefersReducedOS.removeEventListener("change", onMq));
  }
  // port: recompute on scene change (the new plate has loaded) and on font load (pin widths change) (READ-R3.3).
  els.stageArt.addEventListener("load", () => positionHotspots());
  if (document.fonts) {
    track(document.fonts, "loadingdone", () => positionHotspots());
    document.fonts.ready?.then(() => { if (!disposed) positionHotspots(); });
  }
  track(window, "resize", () => {
    shadows.resize();
    positionHotspots();
  });
  // F3: the clear band changes when the HUD grows or shrinks (content notice, Show English), so the lift follows it.
  const hudEl = document.getElementById("stage-hud");
  if (hudEl && typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(() => { if (!disposed) positionHotspots(); });
    ro.observe(hudEl);
    tracked.push(() => ro.disconnect());
  }

  // Player controls
  els.btnPrev.addEventListener("click", () => goBeat(state.beatIdx - 1));
  els.btnNext.addEventListener("click", () => goBeat(state.beatIdx + 1));
  els.btnPlay.addEventListener("click", () => {
    if (state.playing) stopPlayback(false);
    else startPlayback(pausedOffset);
  });

  // Keyboard shortcuts matching surface spec
  track(window, "keydown", (e) => {
    if (e.target instanceof Element && e.target.closest("input, textarea, select, dialog[open]")) return;
    if (e.key === " ") {
      e.preventDefault();
      els.btnPlay.click();
    } else if (e.key === "ArrowLeft") {
      goBeat(state.beatIdx - 1);
    } else if (e.key === "ArrowRight") {
      goBeat(state.beatIdx + 1);
    } else if (e.key.toLowerCase() === "s") {
      syncSourceDialog();
      openDialog("source");
    }
  });

  // Word popover actions: wired by note-popover.js (createNotePopover above).

  // Dialog Openers
  document.getElementById("btn-source").addEventListener("click", () => {
    syncSourceDialog();
    openDialog("source");
  });
  document.getElementById("btn-settings").addEventListener("click", () => {
    openDialog("settings");
  });

  // While the More sheet is open the phone text block collapses so the sheet never covers a line (READ-R17.2).
  track(els.morePopover, "toggle", (e) => {
    root.dataset.sheetOpen = String(e.newState === "open");
  });
  // Without the Popover API (a Chrome 91-class browser) the sheet is a class toggle (READ-R14, BL2).
  if (typeof HTMLElement.prototype.showPopover !== "function") {
    root.dataset.noPopover = "true";
    const setSheet = (open) => {
      els.morePopover.classList.toggle(":popover-open", open);
      root.dataset.sheetOpen = String(open);
    };
    const btnMore = document.getElementById("btn-more");
    btnMore?.addEventListener("click", () => setSheet(!els.morePopover.classList.contains(":popover-open")));
    track(document, "keydown", (e) => { if (e.key === "Escape") setSheet(false); });
    els.morePopover.addEventListener("click", (e) => { if (e.target instanceof Element && e.target.closest("button")) setSheet(false); });
    track(document, "pointerdown", (e) => {
      if (!els.morePopover.classList.contains(":popover-open")) return;
      const t = e.target;
      if (t instanceof Element && (t.closest("#more-popover") || t.closest("#btn-more"))) return;
      setSheet(false);
    });
  }
  // The provenance line opens its full text; the mode chip opens Settings (READ-R19.3, SF1).
  const provToggle = document.getElementById("prov-toggle");
  // SF-1: --prov-h follows the open provenance line through resize, orientation and font load.
  const syncProvHeight = () => {
    if (root.dataset.provOpen === "true") root.style.setProperty("--prov-h", `${Math.max(44, els.storyKicker?.offsetHeight || 0)}px`);
    else root.style.removeProperty("--prov-h");
  };
  track(window, "resize", syncProvHeight);
  track(window, "orientationchange", syncProvHeight);
  if (document.fonts) track(document.fonts, "loadingdone", syncProvHeight);
  provToggle?.addEventListener("click", () => {
    const open = root.dataset.provOpen !== "true";
    root.dataset.provOpen = String(open);
    provToggle.setAttribute("aria-expanded", String(open));
    // The credit line stacks under the open provenance line, never on top of it (READ-R19.3, BL-A).
    syncProvHeight();
  });
  els.modeChip?.addEventListener("click", () => openDialog("settings"));
  // The phone More menu carries Source and Settings, and English is collapsed behind its own button (READ-R19.2).
  document.getElementById("act-source")?.addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    syncSourceDialog();
    openDialog("source");
  });
  document.getElementById("act-settings")?.addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    openDialog("settings");
  });
  const showEnBtn = document.getElementById("btn-show-english");
  showEnBtn?.addEventListener("click", () => {
    const open = root.dataset.enOpen !== "true";
    setEnOpen(open);
  });
  function setEnOpen(open, remember = true) {
    root.dataset.enOpen = String(open);
    if (remember) store.set(KEY.en, open ? "1" : "0");
    showEnBtn.setAttribute("aria-expanded", String(open));
    showEnBtn.textContent = open ? "Hide English" : "Show English";
    const actEn = document.getElementById("act-english");
    if (actEn) { actEn.textContent = showEnBtn.textContent; actEn.setAttribute("aria-expanded", String(open)); }
  }
  // Owner, 1 Dec 2026: the caption toggles live in More; each More item presses the hidden original, so state stays in one place.
  for (const [act, orig] of [["act-english", "btn-show-english"], ["act-show-text", "btn-show-text"], ["act-darker", "btn-go-darker"]]) {
    document.getElementById(act)?.addEventListener("click", () => {
      try { els.morePopover.hidePopover(); } catch (_) {}
      document.getElementById(orig)?.click();
    });
  }
  els.morePopover?.addEventListener("toggle", () => {
    for (const [li, orig] of [["act-show-text-li", "btn-show-text"], ["act-darker-li", "btn-go-darker"]]) {
      const o = document.getElementById(orig), l = document.getElementById(li);
      if (o && l) l.hidden = o.hasAttribute("hidden");
    }
  });
  // English is shown by default on a wide screen and collapsed by default on a phone; the reader's own choice wins (F6).
  const storedEn = store.get(KEY.en);
  const wide = typeof window.matchMedia === "function" && window.matchMedia("(min-width: 481px)").matches;
  if (showEnBtn && (storedEn === "1" || (storedEn == null && wide))) setEnOpen(true, storedEn != null);

  document.getElementById("btn-ritual").addEventListener("click", () => {
    // port: the hour comes from the injectable clock and the wording matches the gate (READ-R4.2, READ-R4.5).
    const isDay = ritualForClock(clock) === "tsinke+call";
    els.ritualClockLabel.textContent = isDay ? "Local Daytime Custom (~06:00–18:00)" : "Local Night Custom (18:00–06:00)";
    els.ritualDesc.textContent = isDay ? `${TSINKE_NOTICE} ${GATE_CALL}` : GATE_CALL;
    els.btnRitualConfirm.textContent = GATE_REPLY;
    openDialog("ritual");
  });
  els.btnRitualConfirm.addEventListener("click", () => {
    closeTopLayer(document.getElementById("ritual-dialog"));
  });

  // Overflow tools
  document.getElementById("act-share").addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    const shareStatus = document.getElementById("share-status");
    if (shareStatus) shareStatus.textContent = "Making the card…";
    extra.shareCard = null;
    openDialog("share");
    drawShareCard().then(
      () => { if (shareStatus) shareStatus.textContent = "Card ready"; },
      () => { if (shareStatus) shareStatus.textContent = "Could not make the card"; },
    );
  });
  document.getElementById("act-packet").addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    syncPacketDialog();
    packetSaid("");
    openDialog("packet");
  });
  document.getElementById("act-bookmark").addEventListener("click", () => {
    const n = getBeat().n;
    if (state.bookmarks.has(n)) state.bookmarks.delete(n);
    else state.bookmarks.add(n);
    try { localStorage.setItem("tatsuniya_motion_bookmarks", JSON.stringify([...state.bookmarks])); } catch { emit({ type: "error", code: "storage", message: "could not save the bookmark" }); }
    els.bookmarkState.textContent = state.bookmarks.has(n) ? "Saved" : "";
  });
  document.getElementById("act-report").addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    els.reportContext.textContent = `Story ${state.tale?.number ?? ""} · Beat ${getBeat().n} (${getBeat().sourcePage}) — feedback logs only beat metadata cleanly.`;
    els.reportStatus.textContent = ""; // UI-12: the live region stays in the page (never `hidden`) so a later message is announced
    openDialog("report");
  });

  // Exports inside Share & Packet dialogs
  document.getElementById("btn-download-card").addEventListener("click", async () => {
    const s = document.getElementById("share-status");
    const card = extra.shareCard;
    const res = card ? await shareCardResult(card) : { ok: false, message: "Could not make the card" };
    if (res.ok && downloadShareCard(res.blob, state.tale.slug ?? state.tale.id, getBeat().n)) {
      if (s) s.textContent = "Card saved";
    } else if (s) s.textContent = res.ok ? "Could not make the card" : res.message;
  });
  document.getElementById("btn-download-md").addEventListener("click", () => {
    const d = packetDownload(buildPacket({ ...state.tale, slug: state.tale.slug ?? state.tale.id, beats: state.tale.beats.map((b) => ({ ...b, notes: Array.isArray(b.notes) ? b.notes : [] })) }));
    triggerDownload(d.name, d.text, d.mime);
    packetSaid("Handout saved");
  });
  document.getElementById("btn-download-anki").addEventListener("click", () => {
    const rows = [
      ["Term", "Gloss", "Beat"],
      ...state.savedWords.map((w) => [w.term, w.gloss, `${state.tale.slug ?? state.tale.id}-${w.beat}`])
    ];
    const csv = "\ufeff" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    triggerDownload("tatsuniya-wordbook-anki.csv", csv, "text/csv;charset=utf-8");
    packetSaid(state.savedWords.length ? "Wordbook saved" : "No saved words yet, so the file has only its header");
  });
  document.getElementById("btn-print-packet").addEventListener("click", () => window.print());

  // PACK-R5.1 to R5.7: the form hands exactly five fields to settings.reportSubmit (the island's report client), which validates,
  // queues in tatsuniya.reports.v2 and sends. With no handler (a bare stage in a test) nothing is sent and the sheet says so.
  els.reportForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const beat = getBeat();
    const body = { tale: state.tale?.id, beat: beat.n, sourcePage: beat.sourcePage, type: els.reportKind.value, note: els.reportNotes.value };
    const submit = settings.reportSubmit;
    if (typeof submit !== "function") {
      els.reportStatus.textContent = "Not sent: reporting is not connected here.";
      return;
    }
    els.reportStatus.textContent = "Sending…";
    // S-3: one tap is one report. Send stays disabled, and aria-busy, until the answer comes.
    const sendBtn = els.reportForm.querySelector("button[type=submit]");
    if (sendBtn?.getAttribute("aria-busy") === "true") return;
    const hadFocus = document.activeElement === sendBtn;
    sendBtn?.setAttribute("aria-busy", "true");
    if (sendBtn) sendBtn.disabled = true;
    let r;
    try { r = await submit(body); } catch { r = { kind: "queued", message: "Saved on this device; it will be sent when you are back online" }; }
    sendBtn?.removeAttribute("aria-busy");
    if (sendBtn) sendBtn.disabled = false;
    if (hadFocus) sendBtn.focus(); // UI-12: a disabled control drops focus; give it back
    const fields = r && r.fields ? Object.values(r.fields).join(" ") : "";
    els.reportStatus.textContent = fields ? `${r.message}. ${fields}` : r.message;
    if ((r.kind === "sent" || r.kind === "queued" || r.kind === "rejected") && !/^Not saved/.test(String(r.message))) els.reportNotes.value = ""; // UI-13: keep the note when it could not be saved
  });

  // Settings controls
  document.querySelectorAll("[data-set-fright]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      setFrightLevel(btn.dataset.setFright, { explicit: true });
    });
  });
  els.btnGoDarker?.addEventListener("click", () => setFrightLevel(goDarker(state.fright, limits(), taleLevelId()), { explicit: true }));
  document.querySelectorAll("[data-set-density]").forEach((btn) => btn.addEventListener("click", () => chooseDensity(btn.dataset.setDensity)));
  els.btnDensity?.addEventListener("click", () => chooseDensity(DENSITIES[(DENSITIES.indexOf(extra.density) + 1) % DENSITIES.length]));
  const anyDropped = () => Boolean(els.subBoko.querySelector('.word-token[data-dropped="true"]'));
  const restoreLine = () => {
    if (extra.textShown) return;
    if (extra.density === "reading" && !anyDropped()) return;
    extra.textShown = true;
    syncReveal(heldElapsed());
    emit({ type: "show-text", beat: getBeat().n });
  };
  els.btnShowText?.addEventListener("click", restoreLine);
  // Immersive: a tap on the line, or keyboard focus reaching a hidden word, restores it too (READ-R11.1); a receded
  // word is restored by a tap in any density (FRIGHT-R12.3).
  els.subBoko.addEventListener("click", () => { if (extra.density === "immersive" || anyDropped()) restoreLine(); });
  els.subBoko.addEventListener("focusin", () => { if (extra.density === "immersive") restoreLine(); });
  document.getElementById("act-density")?.addEventListener("click", () => chooseDensity(DENSITIES[(DENSITIES.indexOf(extra.density) + 1) % DENSITIES.length]));

  // While the OS asks for reduced motion the "2.5D Theater" option is disabled, with a text reason (not colour alone).
  const syncMotionLock = () => {
    const locked = prefersReducedOS.matches;
    const full = document.querySelector('[data-set-motion="full"]');
    const reduce = document.querySelector('[data-set-motion="reduce"]');
    if (full) { full.disabled = locked; full.setAttribute("aria-disabled", String(locked)); }
    const why = document.getElementById("motion-reason");
    if (why) {
      why.hidden = !locked;
      why.textContent = locked ? "Your device asks for reduced motion, so 2.5D Theater is off." : "";
    }
    // The active button always shows the effective state (SF-C).
    full?.classList.toggle("is-active", !state.reducedMotion);
    reduce?.classList.toggle("is-active", state.reducedMotion);
  };
  syncMotionLock();
  document.querySelectorAll("[data-set-motion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      // The OS Reduced Motion setting always wins; the in-app button can only add it (D16, interfaces section 3).
      inAppReduced = btn.dataset.setMotion === "reduce";
      state.reducedMotion = inAppReduced || prefersReducedOS.matches;
      syncMotionLock();
      root.dataset.reducedMotion = String(state.reducedMotion);
      if (state.reducedMotion) {
        root.style.setProperty("--px", "0px");
        root.style.setProperty("--py", "0px");
        setVoiceGlow(0);
      }
      syncMotionLock();
      setFrightLevel(state.fright);
      updateCameraForBeat(getBeat());
      positionHotspots();
      evaluateLampProximity();
    });
  });

  document.querySelectorAll("[data-set-speed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.speed = parseFloat(btn.dataset.setSpeed);
      if (beatAudio) beatAudio.playbackRate = state.speed;
      document.querySelectorAll("[data-set-speed]").forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  document.getElementById("btn-loop-toggle").addEventListener("click", (e) => {
    state.loopLine = !state.loopLine;
    e.currentTarget.setAttribute("aria-pressed", String(state.loopLine));
  });

  document.getElementById("chk-en").addEventListener("change", (e) => {
    state.showEn = e.target.checked;
    renderBeat();
  });
  document.getElementById("chk-exam").addEventListener("change", (e) => {
    state.examMode = e.target.checked;
    state.examRevealedBeat = -1;
    renderBeat();
    emit({ type: "settings", settings: { exam: state.examMode } }); // PACK-R3.4: the reader stores it (interfaces section 3)
  });
  document.querySelector("[data-exam-reveal]")?.addEventListener("click", () => {
    state.examRevealedBeat = state.beatIdx;
    if (root.dataset.enOpen !== "true") setEnOpen(true, false); // a phone keeps English collapsed: open it so the press shows something
    renderBeat();
    // S-5: Reveal hides itself, so keyboard focus moves to the English line and the line is announced.
    const en = document.getElementById("sub-en");
    en.setAttribute("tabindex", "-1");
    en.focus({ preventScroll: true });
    const cue = document.getElementById("stage-cue");
    if (cue) cue.textContent = en.textContent;
  });
  hideSoundSwitchIfUnavailable(document.getElementById("chk-sound"), soundFirst.bed); // FRIGHT-R4.3
  // FRIGHT-R10.6: the sound and vibration switches are remembered; nothing starts before a gesture.
  const chkSound = document.getElementById("chk-sound");
  const chkVib = document.getElementById("chk-vibration");
  const setSoundWanted = (on, { remember = true } = {}) => {
    state.soundWanted = on;
    if (chkSound) chkSound.checked = on;
    if (remember) soundFirst.setSound(on);
    if (!hasGesture) return;
    if (on) soundFirst.start();
    ambient.setEnabled(on);
    if (!on) soundFirst.stop();
  };
  if (chkSound) chkSound.checked = state.soundWanted;
  chkSound.addEventListener("change", (e) => setSoundWanted(e.target.checked));
  if (chkVib && typeof navigator !== "undefined" && typeof navigator.vibrate === "function" && taleLevelId() !== "gentle") {
    document.getElementById("lbl-vibration").hidden = false; // FRIGHT-R11.3: only where the device can vibrate
    chkVib.checked = soundFirst.prefs().vibration;
    setHapticSwitch(chkVib.checked);
    chkVib.addEventListener("change", (e) => { soundFirst.setVibration(e.target.checked); setHapticSwitch(e.target.checked); });
    syncVibrationUi();
  }
  // FRIGHT-R10.1: "Best with headphones" before a night-or-above tale, until the reader answers it.
  const hp = document.getElementById("headphones-prompt");
  // R-1: the notice goes in the HUD (before the stones bar), not in #stage-viewport: the viewport's `perspective` makes a
  // stacking context, so a notice there sat under the HUD on a phone and its button took no taps.
  const contentNotice = createContentNotice({ before: document.getElementById("stones-bar"), tale: state.tale ?? tale, store });
  contentNoticeHandle = contentNotice;
  const closeHp = () => { if (hp) hp.hidden = true; refreshDragHint(); };
  document.getElementById("btn-headphones-on")?.addEventListener("click", () => { setSoundWanted(true); closeHp(); });
  document.getElementById("btn-headphones-skip")?.addEventListener("click", closeHp);
  showHeadphonesPrompt = () => {
    if (!hp || disposed || state.soundWanted || !soundFirst.available() || !headphonesPromptNeeded(state.fright)) return;
    hp.hidden = false;
    refreshDragHint();
  };
  // FRIGHT-R6.3: the content notice comes first, once per full-dark or nightmare tale; the headphones prompt follows its tap.
  const afterGate = showHeadphonesPrompt;
  showHeadphonesPrompt = () => { if (!contentNotice.show(afterGate)) afterGate(); };

  // Judge Tour drawer
  els.btnJudgeTour.addEventListener("click", () => {
    const opening = els.judgeDrawer.hidden;
    els.judgeDrawer.hidden = !opening;
    els.btnJudgeTour.setAttribute("aria-expanded", String(opening));
  });
  els.closeJudgeTour.addEventListener("click", () => {
    els.judgeDrawer.hidden = true;
    els.btnJudgeTour.setAttribute("aria-expanded", "false");
  });
  document.querySelectorAll("[data-jump-beat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.jumpFright) {
        const frightTarget = document.querySelector(`[data-set-fright="${btn.dataset.jumpFright}"]`);
        if (frightTarget && !frightTarget.disabled) setFrightLevel(btn.dataset.jumpFright); // a tour jump is not the reader's own choice
      }
      goBeat(Number(btn.dataset.jumpBeat));
    });
  });
  document.getElementById("judge-open-tools").addEventListener("click", () => {
    syncPacketDialog();
    openDialog("packet");
  });

  // Seven Stones Climax Module (FRIGHT-R3): the bar module owns the dots, count, hint and the resume count.
  if (els.btnThrowStone && els.btnSkipStones && els.stonesDots) {
    // FRIGHT-R3.7, docs/interfaces.md §4 and §8: the count resumes from the host's progress record
    // (settings.initial.stonesThrown) and every change is a `stone` event; the engine keeps no private key.
    // A stored 7 is a finished read-through, so a new one starts at 0.
    const saved = Number(settings.initial?.stonesThrown);
    stonesBar = createStonesBar({
      els: { bar: els.stonesBar, dots: els.stonesDots, count: document.getElementById("stones-count"), throwBtn: els.btnThrowStone, skipBtn: els.btnSkipStones },
      initial: Number.isInteger(saved) && saved > 0 && saved < 7 ? saved : 0,
      onChange: (n) => { state.stonesThrown = n; emit({ type: "stone", thrown: n }); },
      onCue: (cue) => {
        if (cue === "sizzle") { creepLoop.add(-8 / CREEP_PX); ambient.playCue("select"); }
      },
      onHint: (show) => {
        if (!els.stageCue) return;
        if (show) { els.stageCue.textContent = "Hold the lamp over Dodo, then throw."; els.stageCue.hidden = false; }
        else els.stageCue.hidden = true;
      },
      onDone: () => {
        root.style.setProperty("--dawn", "1");
        els.stageCue.textContent = "Seven heated stones swallowed — Dodo falls and dawn breaks!";
        els.stageCue.hidden = false;
        emit({ type: "dawn" });
        later(() => {
          root.style.setProperty("--dawn", "0");
          els.stageCue.hidden = true;
          state.stonesSkipped = true; // the dawn has happened: the bar does not come back on a return to this beat
          goBeat(Math.min(state.tale.beats.length - 1, state.beatIdx + 1));
        }, 1400);
      },
      onSkip: () => {
        state.stonesSkipped = true;
        els.stageCue.hidden = true;
        renderStones(getBeat());
        goBeat(Math.min(state.tale.beats.length - 1, state.beatIdx + 1));
      },
    });
  }
}

/* =========================================================================
   BOOTSTRAP
   ========================================================================= */
async function init() {
  await null; // port: let the caller subscribe with on() before "ready" fires
  if (disposed) return;
  root.dataset.reducedMotion = String(state.reducedMotion);
  root.dataset.lamp = "lit";
  els.savedCountBadge.textContent = `(${state.savedWords.length})`;

  // port: the tale is handed in by mountStage; the engine never fetches it.
  state.tale = tale;
  if (settings.reducedMotion != null) state.reducedMotion = Boolean(settings.reducedMotion) || prefersReducedOS.matches;
  root.dataset.reducedMotion = String(state.reducedMotion);
  if (settings.speed != null) state.speed = settings.speed;
  if (settings.loop != null) state.loopLine = Boolean(settings.loop);
  if (settings.showEnglish != null) state.showEn = Boolean(settings.showEnglish);
  if (settings.exam != null) state.examMode = Boolean(settings.exam);
  state.soundWanted = settings.sound != null ? Boolean(settings.sound) : soundFirst.prefs().sound;

  // Apply the tale's declared fright level as the initial default lighting
  // READ-R13 / D16: the explicit setting wins; else the first-ever open starts at the lower of Night and the
  // tale's level, later opens use the tale's level capped by the reader's last choice and the global max.
  if (settings.density != null && DENSITIES.includes(settings.density)) extra.densityChoice = settings.density;
  const firstRunDone = settings.firstRunDone ?? store.get(KEY.firstRun) === "1";
  const storedChoice = store.get(KEY.choice);
  const lastChoice = ["gentle", "night", "fulldark", "nightmare"].includes(storedChoice) ? storedChoice : undefined;
  setFrightLevel(settings.frightMode || startLevel(firstRunDone, state.tale?.fright?.level, lastChoice, limits(), state.reducedMotion));

  wireEvents();
  // Start on Beat 1 so Scene 1 transitions smoothly into Beat 2.
  state.beatIdx = Math.max(0, Math.min(tale.beats.length - 1, settings.initial?.beatIdx ?? 0));
  renderBeat();
  applyDensity();
  started = true;
  if (settings.skipGate) store.set(KEY.firstRun, "1");
  if (settings.skipGate) showHeadphonesPrompt();
  startLampMotion();
  emit({ type: "ready" });
}

/* FRIGHT-R12.1: the lamp's aperture scale, written as --lamp-scale (1 under Reduced Motion, in Gentle and at Night). */
let lampScale = "1";
function writeLampLook(t) {
  const reduced = state.reducedMotion;
  const look = lampLook({
    mode: state.fright,
    reducedMotion: reduced,
    creep: Number(root.style.getPropertyValue("--creep")) || 0,
    dread: Number(state.tale?.fright?.dread?.[state.beatIdx] ?? 0),
    t,
  });
  const v = reduced ? "1" : look.scale.toFixed(3);
  if (v !== lampScale) { lampScale = v; root.style.setProperty("--lamp-scale", v); }
}

/* READ-R12.1, R12.3, R12.5: in Full Dark and above the lamp drifts on the first beat until the reader moves it,
   then sweeps slowly after idleSweepSeconds without input. Never under reduced motion. */
function startLampMotion() {
  if (lampInterval) return;
  idle.start(nowSec());
  lampInterval = window.setInterval(() => {
    if (disposed) return;
    writeLampLook(nowSec()); // FRIGHT-R12.1: flicker and shrink; plain light under Reduced Motion and below Full Dark
    if (state.reducedMotion) return;
    if (levelRank(state.fright) < levelRank("fulldark")) return;
    const t = nowSec();
    // The automatic drift and sweep move the lamp but never fire a threat cue: only the reader's own light does (S2).
    automaticLamp = true;
    try {
      if (idle.drifting(t) && state.beatIdx === 0) {
        const p = firstBeatPath(t);
        setLamp(p.x, p.y);
      } else if (idle.sweeping(t)) {
        const p = idleSweep(t);
        setLamp(p.x, p.y);
      }
    } finally {
      automaticLamp = false;
    }
  }, 80);
}

const ready = init().catch((err) => {
  emit({ type: "error", code: "unknown", message: String(err?.message ?? err) });
});

let disposed = false;
/* port: the settings seam (docs/interfaces.md section 3). Each key does what the matching settings control does. */
function applySettings(patch = {}, fromOS = false) {
  if (patch.topLevelEnabled != null) topLevelEnabled = frightLimits.topLevelEnabled && Boolean(patch.topLevelEnabled);
  if (patch.intensityCap != null) readerCap = Number(patch.intensityCap);
  intensityCap = readerCap;
  if (patch.frightMode) setFrightLevel(patch.frightMode);
  else if (patch.topLevelEnabled != null || patch.intensityCap != null) setFrightLevel(state.fright);
  if (patch.reducedMotion != null) {
    if (!fromOS) inAppReduced = Boolean(patch.reducedMotion);
    state.reducedMotion = Boolean(patch.reducedMotion) || prefersReducedOS.matches;
    root.dataset.reducedMotion = String(state.reducedMotion);
    if (state.reducedMotion) setVoiceGlow(0);
    setFrightLevel(state.fright);
  }
  if (patch.density != null && DENSITIES.includes(patch.density)) {
    extra.densityChoice = patch.density;
    extra.textShown = false;
    applyDensity();
  }
  if (patch.speed != null) {
    state.speed = patch.speed;
    if (beatAudio) beatAudio.playbackRate = state.speed;
  }
  if (patch.loop != null) state.loopLine = Boolean(patch.loop);
  if (patch.showEnglish != null) state.showEn = Boolean(patch.showEnglish);
  if (patch.exam != null) { state.examMode = Boolean(patch.exam); state.examRevealedBeat = -1; }
  if (patch.sound != null) {
    state.soundWanted = Boolean(patch.sound);
    if (hasGesture) { if (state.soundWanted) soundFirst.start(); ambient.setEnabled(state.soundWanted); if (!state.soundWanted) soundFirst.stop(); }
  }
  if (state.tale) {
    renderBeat({ fromSettings: true });
    evaluateLampProximity();
  }
}
return {
  ready,
  goTo(i) { goBeat(i); },
  play() { startPlayback(pausedOffset); },
  pause() { stopPlayback(false); },
  setSettings(patch) { applySettings(patch); },
  /** The gate has been answered: only now does the first run count as done (READ-R13, S5). */
  markFirstRunDone() { store.set(KEY.firstRun, "1"); showHeadphonesPrompt(); },
  dispose() {
    if (disposed) return;
    disposed = true;
    stopPlayback(true);
    creepLoop.destroy();
    stonesBar?.destroy();
    if (lampInterval) clearInterval(lampInterval);
    lampInterval = 0;
    if (playbackRaf) cancelAnimationFrame(playbackRaf);
    if (wordClipEndTimer) clearTimeout(wordClipEndTimer);
    shadows.destroy();
    lingerEyes.dispose();
    lingerHost.remove();
    notePop.dispose();
    contentNoticeHandle?.dispose();
    ambient.destroy();
    soundFirst.destroy();
    lampDeath.destroy();
    clearCounterpart();
    dropCreatureView();
    delete root.dataset.lamp;
    root.style.removeProperty("--lamp-scale");
    if (audioCtx && audioCtxOwned) audioCtx.close().catch(() => {});
    tracked.forEach((off) => off());
    timers.forEach((t) => clearTimeout(t));
    dropLayerImages();
    dropClip();
    dropClip = () => {};
    clipKey = "";
    for (const p of ["--voice-glow", "--cam-x", "--cam-y", "--cam-zoom", "--plate-lift", "--lamp-y-rig", "--dawn", "--lamp-x", "--lamp-y", "--lx", "--ly", "--px", "--py", "--threat-creep", "--creep", "--ambient-floor"]) root.style.removeProperty(p);
    delete root.dataset.fright;
    root.removeAttribute("data-dawn-scene");
    delete root.dataset.density;
    delete root.dataset.reducedMotion;
    delete root.dataset.exam; // N-1
    delete root.dataset.examRevealed;
    for (const k of LAYOUT_FLAGS) delete root.dataset[k];
  },
  getState: () => ({ beatIdx: state.beatIdx, playing: state.playing, fright: state.fright, reducedMotion: state.reducedMotion }),
};
}
