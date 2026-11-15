/* =========================================================================
   DATA HELPERS: v2 Schema (scenes[beat.sceneId], artFocus, artZoom, fright.dread)
   - Reads directly from state.tale (86-auta-da-dodo.json, schemaVersion: 2)
   ========================================================================= */
function getScene(beat) {
  const scenes = state.tale?.scenes || {};
  return scenes[beat.sceneId] || {
    id: beat.sceneId || "courtyard",
    label: beat.sceneId || "Scene 1",
    src: beat.art || "./art/tale-29-cow.jpg",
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
    ajamiCrop: beat.sourceSpread?.ajamiImg || beat.sourceImages?.ajami || "./scans/hausa-folk-tales-p151.jpg",
    diff: firstDiff
  };
}

/* =========================================================================
   STATE
   ========================================================================= */
const root = document.documentElement;
const prefersReducedOS = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  tale: null,
  beatIdx: 0,
  fright: "night",
  reducedMotion: prefersReducedOS.matches,
  speed: 1,
  loopLine: false,
  examMode: false,
  showEn: true,
  showAjami: false,
  playing: false,
  lampX: 0.52,
  lampY: 0.44,
  savedWords: JSON.parse(localStorage.getItem("tatsuniya_motion_words") || "[]"),
  bookmarks: new Set(JSON.parse(localStorage.getItem("tatsuniya_motion_bookmarks") || "[]")),
  activeNote: null,
  activeWordTiming: null,
  creepTimer: null,
  creepPx: 0,
  dodoLit: false,
  coldCueShownForBeat: -1,
  stonesThrown: 0,
  stonesSkipped: false
};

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
const ambient = createHauntedAudio();

let beatAudio = null;
let audioCtx = null;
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
  }
  if (!analyser) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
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
  const beat = getBeat();
  const spans = els.subBoko.querySelectorAll(".sub-word");
  beat.words.forEach((word, i) => {
    const el = spans[i];
    if (!el) return;
    const isNow = elapsed >= word.t0 && elapsed <= word.t1;
    const isPast = elapsed > word.t1;
    el.classList.toggle("is-spoken", isNow);
    el.classList.toggle("is-past", isPast && !isNow);
  });
}

function stopPlayback(resetWords = false) {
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
  if (state.loopLine) {
    pausedOffset = 0;
    startPlayback(0);
    return;
  }
  if (state.beatIdx < state.tale.beats.length - 1) {
    stopPlayback(true);
    goBeat(state.beatIdx + 1, { autoPlayNext: true });
  } else {
    stopPlayback(true);
  }
}

function startPlayback(fromOffset = pausedOffset) {
  const beat = getBeat();
  const lastWord = beat.words[beat.words.length - 1];
  const duration = (lastWord ? lastWord.t1 : 4.5) + 0.35;

  state.playing = true;
  els.playIcon.innerHTML = "&#10074;&#10074;";
  els.btnPlay.setAttribute("aria-label", "Pause narration (dakata)");

  const hasWav = Boolean(beat.audio);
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
  if (!beat.audio || !wordObj) return;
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

  if (els.stageArt.dataset.sceneId !== scene.id) {
    els.stageArt.classList.add("is-fading");
    const nextSrc = scene.src;
    setTimeout(() => {
      els.stageArt.src = nextSrc;
      els.stageArt.alt = beat.artAlt || scene.alt;
      els.stageArt.dataset.sceneId = scene.id;
      els.stageArt.classList.remove("is-fading");
    }, state.reducedMotion ? 40 : 180);
  }

  // Compute safe subtle camera shift + focal object-position for portrait viewports
  const [fx, fy] = cam.focus;
  els.stageArt.style.objectPosition = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
  const zoom = state.reducedMotion ? 1.0 : cam.zoom;
  const maxShift = Math.max(0, (zoom - 1) * 32);
  const shiftX = ((0.5 - fx) * maxShift).toFixed(2);
  const shiftY = ((0.5 - fy) * maxShift).toFixed(2);

  root.style.setProperty("--cam-x", `${shiftX}%`);
  root.style.setProperty("--cam-y", `${shiftY}%`);
  root.style.setProperty("--cam-zoom", String(zoom));

  // Courtyard spider silhouette shows cleanly only in Scene 1
  els.svgCourtyardMid.hidden = scene.id !== "courtyard";

  // Independent Dodo Threat Silhouette Layer active on Beast/Monster Beat 4
  const isThreat = Boolean(beat.monster);
  els.dodoThreatPlane.hidden = !isThreat;
  startOrStopCreep(isThreat);

  // Sync haunted shadow canvas & audio tension
  shadows.setState({
    taleId: state.tale?.id || "86",
    beatIndex: beat.n - 1,
    caution: cam.dread >= 0.7,
    wickPct: Math.max(22, Math.round((1 - cam.dread) * 100)),
    motion: state.reducedMotion ? "still" : "drift"
  });
  ambient.setTension(cam.dread);
}

function startOrStopCreep(active) {
  if (state.creepTimer) clearInterval(state.creepTimer);
  state.creepTimer = null;
  state.creepPx = 0;
  root.style.setProperty("--threat-creep", "0px");
  if (!active || state.reducedMotion || state.fright === "gentle") return;

  state.creepTimer = setInterval(() => {
    if (state.dodoLit || state.reducedMotion) return;
    state.creepPx = Math.min(26, state.creepPx + 1.5);
    root.style.setProperty("--threat-creep", `${state.creepPx}px`);
  }, 600);
}

function positionHotspots() {
  const beat = getBeat();
  const cam = getCam(beat);
  const view = els.stageViewport.getBoundingClientRect();
  if (!view.width || !view.height) return;

  const imgW = 1376;
  const imgH = 768;
  const planeW = view.width * 1.08;
  const planeH = view.height * 1.08;
  const scale = Math.max(planeW / imgW, planeH / imgH);
  const drawnW = imgW * scale;
  const drawnH = imgH * scale;

  const [fx, fy] = cam.focus;
  const zoom = state.reducedMotion ? 1.0 : cam.zoom;
  const maxShift = Math.max(0, (zoom - 1) * 32);
  const shiftX = (0.5 - fx) * maxShift;
  const shiftY = (0.5 - fy) * maxShift;
  const camShiftPxX = (shiftX / 100) * planeW;
  const camShiftPxY = (shiftY / 100) * planeH;
  const offsetX = (planeW - drawnW) * fx;
  const offsetY = (planeH - drawnH) * fy;

  const pins = els.hotspotPlane.querySelectorAll(".hotspot-pin");
  const hudEl = document.getElementById("stage-hud");
  const maxSafeY = view.height - (hudEl ? hudEl.offsetHeight : 170) - 28;
  const minSafeY = 68;
  const placed = [];

  pins.forEach((pin, idx) => {
    const hs = beat.hotspots[idx];
    if (!hs) return;
    const localX = offsetX + hs.x * drawnW;
    const localY = offsetY + hs.y * drawnH;
    let px = view.width * 0.5 + (localX - planeW * 0.5) * zoom + camShiftPxX;
    let py = view.height * 0.5 + (localY - planeH * 0.5) * zoom + camShiftPxY;
    const pinW = pin.offsetWidth || 180;
    const pinH = pin.offsetHeight || 38;
    const halfW = Math.ceil(pinW / 2) + 8;
    const halfH = Math.ceil(pinH / 2) + 4;
    const minY = minSafeY + halfH;
    const maxY = Math.max(minY, maxSafeY - halfH);
    px = Math.max(halfW, Math.min(view.width - halfW, px));
    py = Math.max(minY, Math.min(maxY, py));

    // Prevent pin overlap on narrow portrait crops
    for (const prev of placed) {
      const minSepX = Math.max(130, Math.ceil((pinW + prev.w) / 2) + 8);
      if (Math.abs(px - prev.x) < minSepX && Math.abs(py - prev.y) < 52) {
        py = prev.y - 56 >= minY ? prev.y - 56 : Math.min(maxY, prev.y + 56);
      }
    }
    placed.push({ x: px, y: py, w: pinW });

    pin.style.left = `${px}px`;
    pin.style.top = `${py}px`;

    if (hs.monster && els.dodoThreatPlane) {
      const midX = ((px - view.width * 0.5) - camShiftPxX * 1.15) / zoom + planeW * 0.5;
      const midY = ((py - view.height * 0.5) - camShiftPxY * 1.15) / zoom + planeH * 0.5;
      els.dodoThreatPlane.style.left = `${midX.toFixed(1)}px`;
      els.dodoThreatPlane.style.top = `${midY.toFixed(1)}px`;
    }
  });
}

function evaluateLampProximity() {
  const beat = getBeat();
  const view = els.stageViewport.getBoundingClientRect();
  if (!view.width || !view.height) return;

  const pins = els.hotspotPlane.querySelectorAll(".hotspot-pin");
  let threatWasLit = false;

  pins.forEach((pin, idx) => {
    const hs = beat.hotspots[idx];
    if (!hs) return;
    const pinX = parseFloat(pin.style.left || "0") / view.width;
    const pinY = parseFloat(pin.style.top || "0") / view.height;
    const dist = Math.hypot(state.lampX - pinX, state.lampY - pinY);
    const hitRadius = state.fright === "fulldark" ? 0.17 : 0.28;
    const lit = state.fright === "gentle" || dist <= hitRadius;
    pin.dataset.lit = String(lit);
    if (hs.monster && lit) {
      threatWasLit = true;
    }
  });

  state.dodoLit = threatWasLit;
  els.dodoThreatPlane.dataset.lit = String(threatWasLit);

  if (beat.monster && threatWasLit) {
    state.creepPx = 0;
    root.style.setProperty("--threat-creep", "0px");
    if (state.fright === "fulldark" && state.coldCueShownForBeat !== beat.n) {
      state.coldCueShownForBeat = beat.n;
      els.stageCue.textContent = "Cold air stirs — your lamp catches Dodo watching.";
      els.stageCue.hidden = false;
      ambient.playOmen("danger");
      setTimeout(() => {
        if (getBeat().n === beat.n) els.stageCue.hidden = true;
      }, 3200);
    }
  }
}

function handlePointerMove(clientX, clientY) {
  const rect = els.stageViewport.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  state.lampX = nx;
  state.lampY = ny;

  root.style.setProperty("--lamp-x", `${(nx * 100).toFixed(2)}%`);
  root.style.setProperty("--lamp-y", `${(ny * 100).toFixed(2)}%`);
  root.style.setProperty("--lx", `${(nx * 100).toFixed(2)}%`);
  root.style.setProperty("--ly", `${(ny * 100).toFixed(2)}%`);

  if (!state.reducedMotion) {
    root.style.setProperty("--px", `${((0.5 - nx) * 18).toFixed(2)}px`);
    root.style.setProperty("--py", `${((0.5 - ny) * 12).toFixed(2)}px`);
  }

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

function openWordOrHotspotNote(item, wordTiming = null) {
  if (state.playing) stopPlayback(false);
  state.activeNote = item;
  state.activeWordTiming = wordTiming;

  els.noteTerm.textContent = item.label?.ha || item.w || "";
  els.notePos.textContent = item.pos || (item.label?.en ? "scene object" : "note");
  els.noteGloss.textContent = item.gloss || item.note || "";

  const diffMatch = item.diff1913
    || (item.gloss && (item.gloss.includes("1913") || item.gloss.includes("1914")) ? item.gloss : "")
    || (getCam(getBeat()).diff || "");
  if (diffMatch) {
    els.noteDiff.textContent = diffMatch;
    els.noteDiff.hidden = false;
  } else {
    els.noteDiff.hidden = true;
  }

  const canHearWord = Boolean(getBeat().audio && wordTiming);
  els.btnHearWord.hidden = !canHearWord;
  if (canHearWord) {
    els.btnHearWord.textContent = `Hear word (${wordTiming.t0.toFixed(2)}s–${wordTiming.t1.toFixed(2)}s)`;
  }

  try {
    els.notePopover.showPopover();
  } catch (_) {
    els.notePopover.classList.add(":popover-open");
  }
}

function renderHotspots(beat) {
  els.hotspotPlane.innerHTML = "";
  beat.hotspots.forEach((hs) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hotspot-pin${hs.monster ? " is-monster" : ""}`;
    btn.dataset.lit = state.fright === "gentle" ? "true" : "false";
    btn.innerHTML = `<span class="hotspot-dot" aria-hidden="true"></span><span>${hs.label.en}</span>`;
    btn.addEventListener("click", () => {
      openWordOrHotspotNote({
        w: `${hs.label.en} (${hs.label.ha})`,
        label: hs.label,
        gloss: hs.note
      });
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
}

function renderStones(beat) {
  if (!els.stonesBar) return;
  const showStones = Boolean(beat.monster) && !state.stonesSkipped;
  els.stonesBar.hidden = !showStones;
  if (!showStones) return;

  els.stonesDots.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const dot = document.createElement("span");
    dot.className = `stone-dot${i < state.stonesThrown ? " is-used" : ""}`;
    els.stonesDots.appendChild(dot);
  }
}

function renderBeat() {
  const beat = getBeat();
  const cam = getCam(beat);
  const scene = getScene(beat);

  const draftTag = state.tale?.review?.needsNativeReview ? " · Modern Boko draft" : "";
  els.storyKicker.textContent = `Tremearne 1913–1914 · No. ${state.tale?.number || "86"} · ${beat.sourcePage} · ${scene.label}${draftTag}`;
  els.audioBadge.textContent = beat.audio ? "Human Narration" : "Full main telling";
  els.beatCounter.textContent = `${beat.n} / ${state.tale.beats.length}`;
  els.btnPrev.disabled = state.beatIdx === 0;
  els.btnNext.disabled = state.beatIdx === state.tale.beats.length - 1;

  // Interactive word tokens in Hausa
  els.subBoko.innerHTML = "";
  const noteMap = new Map(beat.notes.map((n) => [n.w.replace(/[.,;?!'’]/g, "").toLowerCase(), n]));
  beat.words.forEach((wordObj, idx) => {
    const span = document.createElement("button");
    span.type = "button";
    span.className = "sub-word";
    const key = wordObj.w.replace(/[.,;?!'’]/g, "").toLowerCase();
    const note = noteMap.get(key);
    if (note) span.classList.add("has-note");
    span.textContent = wordObj.w + (idx < beat.words.length - 1 ? " " : "");
    span.addEventListener("click", () => {
      openWordOrHotspotNote(
        note || { w: wordObj.w, pos: "word", gloss: `Timing slice in beat ${beat.n}` },
        wordObj
      );
    });
    els.subBoko.appendChild(span);
  });

  // English layer (respects Exam Mode & layer switch)
  els.subEn.hidden = state.examMode || !state.showEn;
  els.subEn.textContent = beat.en;

  // Closing Hikima card
  els.hikimaCard.hidden = !beat.isHikima;
  if (beat.isHikima) {
    els.hikimaHa.textContent = state.tale.hikima.ha;
    els.hikimaEn.textContent = state.examMode ? "" : state.tale.hikima.en;
  }

  // Update bookmark state in overflow menu
  const isMarked = state.bookmarks.has(beat.n);
  els.bookmarkState.textContent = isMarked ? "Saved" : "";

  updateCameraForBeat(beat);
  renderHotspots(beat);
  renderStones(beat);
  renderSteps();
}

function goBeat(nextIdx, { autoPlayNext = false } = {}) {
  const clamped = Math.max(0, Math.min(state.tale.beats.length - 1, nextIdx));
  stopPlayback(true);
  state.beatIdx = clamped;
  renderBeat();
  if (autoPlayNext) startPlayback(0);
}

/* =========================================================================
   SHARE CARD CANVAS + CLASS PACKET + WORDBOOK + REPORT
   ========================================================================= */
function drawShareCard() {
  const beat = getBeat();
  const canvas = els.shareCanvas;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // Dark soot background
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.34, 40, W * 0.5, H * 0.5, W * 0.85);
  grad.addColorStop(0, "#241911");
  grad.addColorStop(0.55, "#100b08");
  grad.addColorStop(1, "#060403");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Brass double border
  ctx.strokeStyle = "rgba(224, 167, 96, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.strokeStyle = "rgba(224, 167, 96, 0.16)";
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  // Header metadata
  ctx.fillStyle = "#e0a760";
  ctx.font = "600 24px Inter, sans-serif";
  ctx.fillText(`STORY ${state.tale?.number || "86"} · BEAT ${beat.n} · TREMEARNE 1913–1914 (${beat.sourcePage})`, 74, 108);

  // Helper to wrap text cleanly
  const wrapText = (text, x, y, maxW, lineH, font, color) => {
    ctx.font = font;
    ctx.fillStyle = color;
    const words = text.split(" ");
    let line = "";
    let curY = y;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, curY);
        line = w;
        curY += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, curY);
    return curY + lineH;
  };

  let nextY = wrapText(`“${beat.ha}”`, 74, 240, W - 148, 66, "700 46px 'Gentium Plus', Georgia, serif", "#f4ecde");
  nextY += 34;
  nextY = wrapText(beat.en, 74, nextY, W - 148, 42, "400 28px Inter, sans-serif", "#c7baa6");

  // 1914 verbatim footnote
  wrapText(`1914 Hausa: ${beat.colonial1913}`, 74, H - 220, W - 148, 32, "italic 22px 'Gentium Plus', serif", "rgba(224,167,96,0.78)");

  // Required primary credit order
  ctx.fillStyle = "#e0a760";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914", 74, H - 98);
  ctx.fillStyle = "#bdb19e";
  ctx.font = "500 20px Inter, sans-serif";
  ctx.fillText("Tatsuniya · Hausa Night Archive", 74, H - 66);
}

function syncSourceDialog() {
  const beat = getBeat();
  const cam = getCam(beat);
  const sp = beat.sourceSpread || beat.sourceImages || {};
  els.srcAjamiImg.src = sp.ajamiImg || sp.ajami || "./scans/hausa-folk-tales-p151.jpg";
  els.srcTextImg.src = sp.textImg || sp.text || "./scans/tremearne-p409.jpg";
  const applyBox = (el, b) => {
    if (!el || !b) return;
    el.style.top = `${b.top}%`;
    el.style.left = `${b.left}%`;
    el.style.width = `${b.width}%`;
    el.style.height = `${b.height}%`;
  };
  applyBox(els.srcAjamiBox, sp.ajamiBox);
  applyBox(els.srcTextBox, sp.textBox);
  const leftCapEl = document.getElementById("src-left-caption");
  if (leftCapEl && sp.leftCaption) leftCapEl.textContent = sp.leftCaption;
  els.srcTextCaption.textContent = sp.rightCaption || `A. J. N. Tremearne · 1913 English & 1914 Hausa · ${beat.sourcePage}`;
  els.srcColonialLine.textContent = `1914 printed Hausa: ${beat.colonial1913}`;
  els.srcModernLine.textContent = `Modern Boko (draft · needsNativeReview): ${beat.ha}`;
  els.srcCorpusNote.textContent = `Key orthographic & lexical note: ${cam.diff}`;
}

function syncPacketDialog() {
  els.wordbookTotal.textContent = String(state.savedWords.length);
  els.savedCountBadge.textContent = `(${state.savedWords.length})`;

  els.wordbookList.innerHTML = "";
  if (state.savedWords.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Tap any dotted word in the Hausa subtitle and press Save Word to build your vocabulary sheet.";
    els.wordbookList.appendChild(li);
  } else {
    state.savedWords.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong lang="ha">${item.term}</strong> — ${item.gloss}`;
      els.wordbookList.appendChild(li);
    });
  }

  els.packetTableBody.innerHTML = "";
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

  // Stage pointer/touch tracking for 2.5D parallax & lamp sweep
  els.stageViewport.addEventListener("pointermove", (e) => handlePointerMove(e.clientX, e.clientY));
  els.stageViewport.addEventListener("pointerdown", (e) => handlePointerMove(e.clientX, e.clientY));
  window.addEventListener("resize", () => {
    shadows.resize();
    positionHotspots();
  });

  // Player controls
  els.btnPrev.addEventListener("click", () => goBeat(state.beatIdx - 1));
  els.btnNext.addEventListener("click", () => goBeat(state.beatIdx + 1));
  els.btnPlay.addEventListener("click", () => {
    if (state.playing) stopPlayback(false);
    else startPlayback(pausedOffset);
  });

  // Keyboard shortcuts matching surface spec
  window.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, dialog[open]")) return;
    if (e.key === " ") {
      e.preventDefault();
      els.btnPlay.click();
    } else if (e.key === "ArrowLeft") {
      goBeat(state.beatIdx - 1);
    } else if (e.key === "ArrowRight") {
      goBeat(state.beatIdx + 1);
    } else if (e.key.toLowerCase() === "s") {
      syncSourceDialog();
      document.getElementById("source-dialog").showModal();
    }
  });

  // Word popover actions
  els.btnHearWord.addEventListener("click", () => {
    if (state.activeWordTiming) playWordClip(state.activeWordTiming);
  });
  els.btnSaveWord.addEventListener("click", () => {
    if (!state.activeNote) return;
    const term = state.activeNote.w || state.activeNote.label?.ha || "";
    const gloss = state.activeNote.gloss || state.activeNote.note || "";
    if (!state.savedWords.some((x) => x.term === term)) {
      state.savedWords.push({ term, gloss, beat: getBeat().n });
      localStorage.setItem("tatsuniya_motion_words", JSON.stringify(state.savedWords));
    }
    els.savedCountBadge.textContent = `(${state.savedWords.length})`;
    els.btnSaveWord.textContent = "Saved!";
    setTimeout(() => { els.btnSaveWord.textContent = "Save word (ajiye)"; }, 1200);
  });
  els.btnNoteSource.addEventListener("click", () => {
    try { els.notePopover.hidePopover(); } catch (_) {}
    syncSourceDialog();
    document.getElementById("source-dialog").showModal();
  });

  // Dialog Openers
  document.getElementById("btn-source").addEventListener("click", () => {
    syncSourceDialog();
    document.getElementById("source-dialog").showModal();
  });
  document.getElementById("btn-settings").addEventListener("click", () => {
    document.getElementById("settings-dialog").showModal();
  });

  document.getElementById("btn-ritual").addEventListener("click", () => {
    const hour = new Date().getHours();
    const isDay = hour >= 6 && hour < 18;
    els.ritualClockLabel.textContent = isDay ? "Local Daytime Custom (~06:00–18:00)" : "Local Night Custom (18:00–06:00)";
    els.ritualDesc.textContent = isDay
      ? "Traditional custom holds tales sleep by day. Place a blade of grass (tsinke) on your tongue to protect memory, or step straight in."
      : "Night has fallen on the compound. Answer the storyteller’s call: 'Ga ta nan, ga ta nan!'";
    els.btnRitualConfirm.textContent = isDay ? "Place blade of grass (tsinke)" : "Reply: Ta je, ta komo!";
    document.getElementById("ritual-dialog").showModal();
  });
  els.btnRitualConfirm.addEventListener("click", () => {
    closeTopLayer(document.getElementById("ritual-dialog"));
  });

  // Overflow tools
  document.getElementById("act-share").addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    drawShareCard();
    document.getElementById("share-dialog").showModal();
  });
  document.getElementById("act-packet").addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    syncPacketDialog();
    document.getElementById("packet-dialog").showModal();
  });
  document.getElementById("act-bookmark").addEventListener("click", () => {
    const n = getBeat().n;
    if (state.bookmarks.has(n)) state.bookmarks.delete(n);
    else state.bookmarks.add(n);
    localStorage.setItem("tatsuniya_motion_bookmarks", JSON.stringify([...state.bookmarks]));
    els.bookmarkState.textContent = state.bookmarks.has(n) ? "Saved" : "";
  });
  document.getElementById("act-report").addEventListener("click", () => {
    try { els.morePopover.hidePopover(); } catch (_) {}
    els.reportContext.textContent = `Story ${state.tale?.number || "86"} · Beat ${getBeat().n} (${getBeat().sourcePage}) — feedback logs only beat metadata cleanly.`;
    els.reportStatus.hidden = true;
    document.getElementById("report-dialog").showModal();
  });

  // Exports inside Share & Packet dialogs
  document.getElementById("btn-download-card").addEventListener("click", () => {
    const url = els.shareCanvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `tatsuniya-86-beat-${getBeat().n}.png`;
    a.click();
  });
  document.getElementById("btn-download-md").addEventListener("click", () => {
    const lines = [
      "# Tatsuniya Classroom Packet — Story 86: How Auta Killed Dodo (Yadda Auta Ya Kashe Dodo)",
      "Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914 (1914 p. 151; 1913 pp. 408–410)\n",
      "| Beat | 1914 Printed Hausa | Modern Kano Boko (Draft) | 1913 English |",
      "|---|---|---|---|",
      ...state.tale.beats.map((b) => `| ${b.n} (${b.sourcePage}) | ${b.colonial1913} | ${b.ha} | ${b.en} |`)
    ];
    triggerDownload("tatsuniya-86-auta-dodo-handout.md", lines.join("\n"), "text/markdown;charset=utf-8");
  });
  document.getElementById("btn-download-anki").addEventListener("click", () => {
    const rows = [
      ["Term", "Gloss", "Beat"],
      ...state.savedWords.map((w) => [w.term, w.gloss, `86-${w.beat}`])
    ];
    const csv = "\ufeff" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    triggerDownload("tatsuniya-wordbook-anki.csv", csv, "text/csv;charset=utf-8");
  });
  document.getElementById("btn-print-packet").addEventListener("click", () => window.print());

  els.reportForm.addEventListener("submit", (e) => {
    e.preventDefault();
    els.reportStatus.textContent = `Recorded locally for Beat ${getBeat().n} (${els.reportKind.value}). Thank you.`;
    els.reportStatus.hidden = false;
    els.reportNotes.value = "";
  });

  // Settings controls
  document.querySelectorAll("[data-set-fright]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.fright = btn.dataset.setFright;
      root.dataset.fright = state.fright;
      document.querySelectorAll("[data-set-fright]").forEach((b) => b.classList.toggle("is-active", b === btn));
      updateCameraForBeat(getBeat());
      evaluateLampProximity();
    });
  });

  document.querySelectorAll("[data-set-motion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.reducedMotion = btn.dataset.setMotion === "reduce";
      root.dataset.reducedMotion = String(state.reducedMotion);
      if (state.reducedMotion) {
        root.style.setProperty("--px", "0px");
        root.style.setProperty("--py", "0px");
        setVoiceGlow(0);
      }
      document.querySelectorAll("[data-set-motion]").forEach((b) => b.classList.toggle("is-active", b === btn));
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
    renderBeat();
  });
  document.getElementById("chk-sound").addEventListener("change", (e) => {
    ambient.setEnabled(e.target.checked);
  });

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
        if (frightTarget) frightTarget.click();
      }
      goBeat(Number(btn.dataset.jumpBeat));
    });
  });
  document.getElementById("judge-open-tools").addEventListener("click", () => {
    syncPacketDialog();
    document.getElementById("packet-dialog").showModal();
  });

  // Seven Stones Climax Module (Beat 4 in Story 86: How Auta Killed Dodo)
  if (els.btnThrowStone) {
    els.btnThrowStone.addEventListener("click", () => {
      const beat = getBeat();
      if (!beat.monster) return;
      state.stonesThrown = Math.min(7, state.stonesThrown + 1);
      state.creepPx = Math.max(0, state.creepPx - 8);
      root.style.setProperty("--threat-creep", `${state.creepPx}px`);
      ambient.playCue("select");
      renderStones(beat);
      if (state.stonesThrown >= 7) {
        root.style.setProperty("--dawn", "1");
        els.stageCue.textContent = "Seven heated stones swallowed — Dodo falls and dawn breaks!";
        els.stageCue.hidden = false;
        setTimeout(() => {
          root.style.setProperty("--dawn", "0");
          els.stageCue.hidden = true;
          goBeat(Math.min(state.tale.beats.length - 1, state.beatIdx + 1));
        }, 1400);
      }
    });
  }
  if (els.btnSkipStones) {
    els.btnSkipStones.addEventListener("click", () => {
      state.stonesSkipped = true;
      renderStones(getBeat());
      goBeat(Math.min(state.tale.beats.length - 1, state.beatIdx + 1));
    });
  }
}

/* =========================================================================
   BOOTSTRAP
   ========================================================================= */
async function init() {
  root.dataset.reducedMotion = String(state.reducedMotion);
  els.savedCountBadge.textContent = `(${state.savedWords.length})`;

  try {
    if (window.location.protocol === "file:" && window.TATSUNIYA_INITIAL_TALE) {
      state.tale = window.TATSUNIYA_INITIAL_TALE;
    } else {
      const res = await fetch("./data/tales/86-auta-da-dodo.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.tale = await res.json();
    }
  } catch (err) {
    if (window.TATSUNIYA_INITIAL_TALE) {
      state.tale = window.TATSUNIYA_INITIAL_TALE;
    } else {
      throw err;
    }
  }

  // Apply the tale's declared fright level as the initial default lighting
  const levelMap = { "full-dark": "fulldark", "fulldark": "fulldark", "night": "night", "gentle": "gentle" };
  const initialFright = levelMap[state.tale?.fright?.level] || "night";
  state.fright = initialFright;
  root.dataset.fright = initialFright;
  document.querySelectorAll("[data-set-fright]").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.setFright === initialFright);
  });

  wireEvents();
  // Start on Beat 1 so Scene 1 transitions smoothly into Beat 2.
  state.beatIdx = 0;
  renderBeat();
}

init().catch((err) => {
  console.error("Failed to initialize motion theater:", err);
});
