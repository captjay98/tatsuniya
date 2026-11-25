/* Haunted Nocturnal WebAudio Engine for Tatsuniya
   - Stereo-panned Harmattan breeze + wood-hearth ember crackles
   - Procedural ConvolverNode underground earth/tambo reverb
   - Tension-scaled Kalangu talking-drum heartbeat (54-94 BPM)
   - Acoustic omen cues, stoke flare, ominous bowl, & thunderstorm crack/rumble
   - Strictly opt-in courtyard microphone envelope listener (never auto-prompts)
*/

/** @param {{context?: () => AudioContext | null, bed?: boolean}} [o] `context` lends the sound bed's AudioContext and `bed: false` leaves the wind to that bed (review SF-B) */
function createHauntedAudio({ context, bed = true } = {}) {
  let ownsCtx = true;
  let ctx = null;
  let masterGain = null;
  let dryBus = null;
  let wetBus = null;
  let convolver = null;
  let panner = null;
  let windFilter = null;
  let windGain = null;
  let crackleTimer = null;
  let drumTimer = null;

  let enabled = false;
  let acousticSpace = "courtyard";
  let tension = 0.22; // 0..1
  let lampX = 0.5;
  let isAlive = true;

  // Mic listener state (strictly user-initiated)
  let micStream = null;
  let micSource = null;
  let micAnalyser = null;
  let micRaf = 0;
  let micActive = false;
  let lastMicTriggerAt = 0;
  let reducedMotion = false; // set by the engine; a mic trigger never starts a startle under reducedMotion

  function makeNoiseBuffer(audioCtx, seconds = 2) {
    const len = Math.floor(audioCtx.sampleRate * seconds);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.1;
    }
    return buf;
  }

  function makeImpulseResponse(audioCtx, seconds = 1.35, decay = 3.1) {
    const len = Math.floor(audioCtx.sampleRate * seconds);
    const buf = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    return buf;
  }

  function ensureGraph() {
    if (ctx) return true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      const shared = context?.() ?? null;
      ownsCtx = !shared;
      ctx = shared || new AudioCtx();

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(ctx.destination);

      dryBus = ctx.createGain();
      dryBus.gain.value = 1;
      dryBus.connect(masterGain);

      convolver = ctx.createConvolver();
      convolver.buffer = makeImpulseResponse(ctx, 1.35, 3.0);

      wetBus = ctx.createGain();
      wetBus.gain.value = 0.14;
      wetBus.connect(convolver);
      convolver.connect(masterGain);

      // Harmattan dusk breeze (stereo panned with lamp focus)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = makeNoiseBuffer(ctx, 3);
      windSrc.loop = true;

      windFilter = ctx.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.value = 260;
      windFilter.Q.value = 0.85;

      windGain = ctx.createGain();
      windGain.gain.value = bed ? 0.085 : 0;

      panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      if (panner) {
        windGain.connect(panner);
        panner.connect(dryBus);
        panner.connect(wetBus);
      } else {
        windGain.connect(dryBus);
      }
      windSrc.start();

      scheduleCrackle();
      scheduleDrum();
      return true;
    } catch (_) {
      ctx = null;
      return false;
    }
  }

  function playCrackleGrain() {
    if (!enabled || !ctx || ctx.state !== "running") return;
    try {
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.032);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 1400 + Math.random() * 2200;
      hp.Q.value = 2.4;

      const g = ctx.createGain();
      const amp = 0.012 + Math.random() * 0.022;
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      src.connect(hp);
      hp.connect(g);
      g.connect(dryBus);
      src.start(now);
    } catch (_) {}
  }

  function scheduleCrackle() {
    if (crackleTimer) clearTimeout(crackleTimer);
    if (!isAlive) return;
    const wait = 210 + Math.random() * 520;
    crackleTimer = setTimeout(() => {
      if (enabled && ctx) playCrackleGrain();
      scheduleCrackle();
    }, wait);
  }

  function playKalanguHit(freqStart = 128, freqEnd = 74, vol = 0.055) {
    if (!enabled || !ctx || ctx.state !== "running") return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + 0.14);

      bp.type = "lowpass";
      bp.frequency.value = 340;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(bp);
      bp.connect(g);
      g.connect(dryBus);
      g.connect(wetBus);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (_) {}
  }

  function scheduleDrum() {
    if (drumTimer) clearTimeout(drumTimer);
    if (!isAlive) return;

    // Speed up heartbeat cleanly with danger / dim wick (54 -> 92 BPM)
    const bpm = 54 + Math.min(1, Math.max(0, tension)) * 38;
    const intervalMs = Math.round(60000 / bpm);

    drumTimer = setTimeout(() => {
      if (bed && enabled && ctx && ctx.state === "running" && tension > 0.16) { // D41: with the bed in charge (bed: false) its kalangu throb is the only drum
        const vol = 0.025 + tension * 0.055;
        playKalanguHit(124 + tension * 22, 72, vol);
        setTimeout(() => {
          if (enabled && ctx && ctx.state === "running") {
            playKalanguHit(104 + tension * 18, 64, vol * 0.72);
          }
        }, 165);
      }
      scheduleDrum();
    }, intervalMs);
  }

  function setAcousticSpace(mode = "courtyard") {
    acousticSpace = mode;
    if (!ctx || !wetBus || !windFilter || !windGain) return;
    const now = ctx.currentTime;
    if (mode === "hollow") {
      wetBus.gain.setTargetAtTime(0.56, now, 0.25);
      windFilter.frequency.setTargetAtTime(165, now, 0.25);
      if (bed) windGain.gain.setTargetAtTime(0.055, now, 0.25);
    } else if (mode === "storm") {
      wetBus.gain.setTargetAtTime(0.42, now, 0.25);
      windFilter.frequency.setTargetAtTime(430, now, 0.25);
      if (bed) windGain.gain.setTargetAtTime(0.115, now, 0.25);
    } else {
      wetBus.gain.setTargetAtTime(0.14, now, 0.25);
      windFilter.frequency.setTargetAtTime(260, now, 0.25);
      if (bed) windGain.gain.setTargetAtTime(0.08, now, 0.25);
    }
  }

  function setLampPosition(nx = 0.5) {
    lampX = Math.min(1, Math.max(0, nx));
    if (panner && ctx) {
      const panVal = (lampX - 0.5) * 0.84;
      panner.pan.setTargetAtTime(panVal, ctx.currentTime, 0.12);
    }
  }

  function setTension(t01 = 0.25) {
    tension = Math.min(1, Math.max(0, t01));
    if (windFilter && ctx && acousticSpace !== "hollow") {
      const baseCut = acousticSpace === "storm" ? 390 : 230;
      windFilter.frequency.setTargetAtTime(baseCut + tension * 170, ctx.currentTime, 0.35);
    }
  }

  function playOmen(kind = "shimmer") {
    if (!enabled || !ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    try {
      const now = ctx.currentTime;
      if (kind === "twig") {
        const len = Math.floor(ctx.sampleRate * 0.06);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.14));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 1950;
        bp.Q.value = 3.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        src.connect(bp);
        bp.connect(g);
        g.connect(dryBus);
        g.connect(wetBus);
        src.start(now);
        return;
      }

      if (kind === "hollow") {
        playKalanguHit(156, 62, 0.09);
        return;
      }

      if (kind === "stoke") {
        const len = Math.floor(ctx.sampleRate * 0.36);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / len);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(240, now);
        bp.frequency.exponentialRampToValueAtTime(920, now + 0.28);
        bp.Q.value = 1.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        src.connect(bp);
        bp.connect(g);
        g.connect(dryBus);
        src.start(now);
        return;
      }

      if (kind === "caution" || kind === "fail") {
        [152, 108].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx === 0 ? "sawtooth" : "triangle";
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.value = 320;
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.52, now + 0.72);
          g.gain.setValueAtTime(0.065, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
          osc.connect(lp);
          lp.connect(g);
          g.connect(dryBus);
          g.connect(wetBus);
          osc.start(now);
          osc.stop(now + 0.8);
        });
        return;
      }

      if (kind === "unlock" || kind === "riddle") {
        const notes = [293.66, 349.23, 440, 587.33];
        notes.forEach((f, i) => {
          const t0 = now + i * 0.11;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, t0);
          g.gain.setValueAtTime(0.065, t0);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
          osc.connect(g);
          g.connect(dryBus);
          g.connect(wetBus);
          osc.start(t0);
          osc.stop(t0 + 0.48);
        });
        return;
      }

      if (kind === "thunder") {
        // Sharp sky crack followed by sub-bass thunder roll
        const crackLen = Math.floor(ctx.sampleRate * 0.18);
        const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
        const cd = crackBuf.getChannelData(0);
        for (let i = 0; i < crackLen; i++) {
          cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (crackLen * 0.18));
        }
        const cSrc = ctx.createBufferSource();
        cSrc.buffer = crackBuf;
        const cHp = ctx.createBiquadFilter();
        cHp.type = "highpass";
        cHp.frequency.value = 680;
        const cGain = ctx.createGain();
        cGain.gain.setValueAtTime(0.14, now);
        cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
        cSrc.connect(cHp);
        cHp.connect(cGain);
        cGain.connect(dryBus);
        cGain.connect(wetBus);
        cSrc.start(now);

        const rumbleLen = Math.floor(ctx.sampleRate * 1.65);
        const rBuf = makeNoiseBuffer(ctx, 1.65);
        const rSrc = ctx.createBufferSource();
        rSrc.buffer = rBuf;
        const rLp = ctx.createBiquadFilter();
        rLp.type = "lowpass";
        rLp.frequency.setValueAtTime(160, now + 0.08);
        rLp.frequency.exponentialRampToValueAtTime(52, now + 1.55);
        const rGain = ctx.createGain();
        rGain.gain.setValueAtTime(0.001, now);
        rGain.gain.linearRampToValueAtTime(0.22, now + 0.14);
        rGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        rSrc.connect(rLp);
        rLp.connect(rGain);
        rGain.connect(dryBus);
        rGain.connect(wetBus);
        rSrc.start(now + 0.04);
        rSrc.stop(now + 1.64);
        return;
      }

      if (kind === "cold") {
        // Eerie icy inhalation + sub drone when Fitila sweeps near a Dodo in Full Dark
        const len = Math.floor(ctx.sampleRate * 0.92);
        const buf = makeNoiseBuffer(ctx, 0.92);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 5.5;
        bp.frequency.setValueAtTime(1480, now);
        bp.frequency.exponentialRampToValueAtTime(420, now + 0.86);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.14, now + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        src.connect(bp);
        bp.connect(g);
        g.connect(wetBus);
        g.connect(dryBus);
        src.start(now);
        src.stop(now + 0.92);

        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(76, now);
        sub.frequency.exponentialRampToValueAtTime(52, now + 0.85);
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.09, now + 0.14);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.88);
        sub.connect(sg);
        sg.connect(wetBus);
        sub.start(now);
        sub.stop(now + 0.9);
        return;
      }

      // Default silken gourd/bead shimmer
      const base = kind === "bante" ? 523.25 : 440;
      [base, base * 1.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        g.gain.setValueAtTime(0.042, now + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(g);
        g.connect(dryBus);
        g.connect(wetBus);
        osc.start(now + idx * 0.06);
        osc.stop(now + 0.46);
      });
    } catch (_) {}
  }

  function playCue(freq = 196) {
    if (!enabled || !ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.3);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(gain);
      gain.connect(dryBus);
      gain.connect(wetBus);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch (_) {}
  }

  function toggle() {
    if (enabled) {
      enabled = false;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      }
      if (ctx && ownsCtx) {
        ctx.suspend().catch(() => {}); // a borrowed context also carries the narration voice (FRIGHT-R10.5): never suspend it
      }
      return false;
    }

    if (!ensureGraph()) return false;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (masterGain) {
      masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.08);
    }
    enabled = true;
    playCue(220);
    return true;
  }

  function stopMic() {
    micActive = false;
    if (micRaf) cancelAnimationFrame(micRaf);
    micRaf = 0;
    try {
      if (micSource) micSource.disconnect();
      if (micStream) {
        micStream.getTracks().forEach((t) => t.stop());
      }
    } catch (_) {}
    micSource = null;
    micAnalyser = null;
    micStream = null;
  }

  async function toggleMic(onTrigger) {
    if (micActive) {
      stopMic();
      return { ok: true, active: false };
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return { ok: false, active: false, reason: "unsupported" };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const mCtx = ctx || new AudioCtx();
      if (!ctx) ctx = mCtx;
      if (mCtx.state === "suspended") await mCtx.resume();

      micStream = stream;
      micSource = mCtx.createMediaStreamSource(stream);
      micAnalyser = mCtx.createAnalyser();
      micAnalyser.fftSize = 256;
      micAnalyser.smoothingTimeConstant = 0.65;
      micSource.connect(micAnalyser);
      micActive = true;

      const bins = new Uint8Array(micAnalyser.frequencyBinCount);
      const poll = () => {
        if (!micActive || !micAnalyser) return;
        micAnalyser.getByteTimeDomainData(bins);
        let sumSq = 0;
        for (let i = 0; i < bins.length; i++) {
          const norm = (bins[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / bins.length);
        const now = performance.now();
        if (!reducedMotion && rms > 0.085 && now - lastMicTriggerAt > 1800) {
          lastMicTriggerAt = now;
          if (typeof onTrigger === "function") onTrigger(rms);
        }
        micRaf = requestAnimationFrame(poll);
      };
      micRaf = requestAnimationFrame(poll);
      return { ok: true, active: true };
    } catch (_) {
      stopMic();
      return { ok: false, active: false, reason: "denied" };
    }
  }

  function destroy() {
    isAlive = false;
    stopMic();
    if (crackleTimer) clearTimeout(crackleTimer);
    if (drumTimer) clearTimeout(drumTimer);
    if (holdTimer) clearTimeout(holdTimer);
    if (ctx) {
      if (ownsCtx) ctx.close().catch(() => {});
      ctx = null;
    }
  }

  function setEnabled(nextState) {
    if (Boolean(nextState) === enabled) return enabled;
    return toggle();
  }

  /** FRIGHT-R10.3: a held silence. The master gain ramps to near zero for `ms`, then returns if still enabled. */
  let holdTimer = 0;
  function hold(ms) {
    if (!enabled || !ctx || !masterGain) return;
    masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      holdTimer = 0;
      if (enabled && ctx && masterGain) masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.08);
    }, Math.max(0, Number(ms) || 0));
  }

  return {
    toggle,
    hold,
    setEnabled,
    toggleMic,
    stopMic,
    playCue,
    playOmen,
    setAcousticSpace,
    setLampPosition,
    setReducedMotion(v) { reducedMotion = Boolean(v); },
    setTension,
    isEnabled: () => enabled,
    isMicActive: () => micActive,
    destroy
  };
}

/**
 * Heartbeat tempo for a dread value in [0, 1] (FRIGHT-R4.1): minBpm at 0 up to maxBpm at 1 (50 to 140 in config/fright.json).
 * Pure; the drum scheduler above still uses its mock tempo until the sound-bed tasks wire this in.
 * @param {number} dread
 * @param {{heartbeat?: {minBpm?: number, maxBpm?: number}}} cfg
 */
function heartbeatBpm(dread, cfg = {}) {
  const lo = cfg.heartbeat?.minBpm ?? 50;
  const hi = cfg.heartbeat?.maxBpm ?? 140;
  const d = Number.isFinite(dread) ? Math.min(1, Math.max(0, dread)) : 0;
  return lo + d * (hi - lo);
}

export { createHauntedAudio, heartbeatBpm };
