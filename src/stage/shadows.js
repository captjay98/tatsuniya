/* Kinetic 2.5D Shadow Theater, Perimeter Predator Eyes, Procedural Lightning,
   and Cursor-Wind Hearth Embers for Tatsuniya */
import { makeAsh, stepAsh } from "./ash-specks.js";

function createShadowTheater(canvas) {
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let raf = 0;
  let alive = true;

  const state = {
    taleId: "29",
    beatIndex: 0,
    wickPct: 100,
    motion: "drift", // "drift" | "still"
    caution: false,
    paused: false,
    lampNormX: 0.52,
    lampNormY: 0.44,
    lampRadiusNorm: 0.28,
    ash: false // D41 C: drifting ash specks; the engine sets it with ashAllowed (off in Gentle and Reduced Motion)
  };
  let ash = [];

  // D41 C: ash settles through the beam; brightest where the lamp falls, almost gone outside it. Never flashes.
  function drawAsh() {
    if (!w || !h) return;
    if (!ash.length) ash = makeAsh(w, h);
    stepAsh(ash, w, h);
    const lx = state.lampNormX * w;
    const ly = state.lampNormY * h;
    const lr = Math.max(1, state.lampRadiusNorm * Math.max(w, h));
    for (const a of ash) {
      const beam = Math.max(0.12, 1 - Math.hypot(a.x - lx, a.y - ly) / lr);
      ctx.fillStyle = `rgba(185, 175, 162, ${(a.alpha * beam).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Perimeter eyes lurking outside the Fitila circle
  const EYES = [
    { x: 0.085, y: 0.56, sep: 9, scale: 1.0, phase: 0.4, hue: "235, 168, 72" },
    { x: 0.905, y: 0.48, sep: 11, scale: 1.15, phase: 2.1, hue: "224, 92, 68" },
    { x: 0.14, y: 0.24, sep: 8, scale: 0.85, phase: 3.9, hue: "235, 168, 72" }
  ].map((e) => ({ ...e, vis: 0 }));

  // Lightning bolt state (photosensitive-safe: soft flash & >=2.6s cooldown)
  let lightningAlpha = 0;
  let lightningPts = [];
  let lightningBranch = [];
  let lastLightningAt = 0;

  // Smoke wisps for tambo & cauldron beats
  const wisps = Array.from({ length: 14 }, (_, i) => ({
    offset: i / 14,
    seed: i * 1.73,
    r: 16 + (i % 5) * 9
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildBolt(startX) {
    const pts = [{ x: startX, y: 0 }];
    const branches = [];
    let x = startX;
    let y = 0;
    const steps = 11;
    const targetH = h * 0.68;
    for (let i = 1; i <= steps; i++) {
      y = (targetH / steps) * i;
      x += (Math.random() - 0.48) * (w * 0.055);
      pts.push({ x, y });
      if (i === 4 || i === 7) {
        const dir = i === 4 ? -1 : 1;
        branches.push([
          { x, y },
          { x: x + dir * (w * 0.045), y: y + h * 0.065 },
          { x: x + dir * (w * 0.085), y: y + h * 0.125 }
        ]);
      }
    }
    return { pts, branches };
  }

  function triggerLightning() {
    if (state.motion === "still") {
      // Gentle non-flashing static glow in reduced-motion mode
      lightningAlpha = 0.24;
      const built = buildBolt(w * (0.28 + Math.random() * 0.44));
      lightningPts = built.pts;
      lightningBranch = built.branches;
      return true;
    }
    const now = performance.now();
    if (now - lastLightningAt < 2600) return false;
    lastLightningAt = now;
    const built = buildBolt(w * (0.24 + Math.random() * 0.52));
    lightningPts = built.pts;
    lightningBranch = built.branches;
    lightningAlpha = 0.88;
    return true;
  }

  function drawSpiderSilhouette(t, dimFactor) {
    const anchorX = w * 0.16;
    const sway = Math.sin(t * 0.9) * 14;
    const dropY = h * (0.13 + Math.sin(t * 0.45) * 0.035);
    ctx.save();
    ctx.strokeStyle = `rgba(8, 5, 4, ${0.42 + dimFactor * 0.24})`;
    ctx.fillStyle = `rgba(8, 5, 4, ${0.48 + dimFactor * 0.26})`;
    ctx.lineWidth = 1.1;

    // Silk thread from dark eaves
    ctx.beginPath();
    ctx.moveTo(anchorX, 0);
    ctx.lineTo(anchorX + sway * 0.6, dropY);
    ctx.stroke();

    // Articulated spider shadow
    const cx = anchorX + sway * 0.6;
    const cy = dropY;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(cx, cy + 10, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 1.6;
    for (let side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const ang = (k - 1.5) * 0.42;
        const wiggle = Math.sin(t * 2.2 + k + side) * 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + side * (16 + Math.abs(k - 1.5) * 5), cy + ang * 18 - 8 + wiggle);
        ctx.lineTo(cx + side * (25 + k * 2), cy + ang * 28 + 8 + wiggle);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawTamboSmoke(t, fx, fy) {
    ctx.save();
    for (const wisp of wisps) {
      const life = ((t * 0.12 + wisp.offset) % 1);
      const sx = fx + Math.sin(t * 0.9 + wisp.seed) * (14 + life * 26);
      const sy = fy - life * (h * 0.36);
      const alpha = Math.sin(life * Math.PI) * 0.12;
      const rad = wisp.r * (0.7 + life * 1.15);
      const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad);
      grad.addColorStop(0, `rgba(214, 194, 168, ${alpha})`);
      grad.addColorStop(1, "rgba(214, 194, 168, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDodoHorns(t, dimFactor) {
    const loom = Math.max(0.18, dimFactor);
    const swayX = Math.sin(t * 0.55) * 8;
    const baseX = w * 0.88 + swayX;
    const baseY = h * (0.98 - loom * 0.14);

    ctx.save();
    ctx.fillStyle = `rgba(6, 4, 3, ${0.26 + loom * 0.36})`;
    ctx.beginPath();
    ctx.moveTo(baseX - 95, h + 10);
    ctx.quadraticCurveTo(baseX - 80, baseY - 110, baseX - 28, baseY - 185);
    // Left curved horn
    ctx.quadraticCurveTo(baseX - 92, baseY - 275, baseX - 42, baseY - 335);
    ctx.quadraticCurveTo(baseX - 30, baseY - 265, baseX + 5, baseY - 210);
    // Right curved horn
    ctx.quadraticCurveTo(baseX + 46, baseY - 275, baseX + 66, baseY - 325);
    ctx.quadraticCurveTo(baseX + 74, baseY - 255, baseX + 44, baseY - 190);
    ctx.quadraticCurveTo(baseX + 90, baseY - 95, baseX + 120, h + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMayyaLadleShadow(t, dimFactor) {
    const cx = w * 0.87;
    const cy = h * 0.68;
    const stir = Math.sin(t * 1.15) * 14;
    ctx.save();
    ctx.fillStyle = `rgba(7, 4, 4, ${0.24 + dimFactor * 0.32})`;
    ctx.beginPath();
    ctx.moveTo(cx - 56, h);
    ctx.quadraticCurveTo(cx - 48, cy - 55, cx - 8, cy - 115);
    ctx.quadraticCurveTo(cx + 26, cy - 102, cx + 32, cy - 45);
    ctx.lineTo(cx + 68, h);
    ctx.closePath();
    ctx.fill();

    // Stirring arm + ladle over invisible cauldron corner
    ctx.strokeStyle = `rgba(7, 4, 4, ${0.32 + dimFactor * 0.28})`;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 68);
    ctx.quadraticCurveTo(cx - 46 + stir * 0.4, cy - 28, cx - 58 + stir, cy + 28);
    ctx.stroke();
    ctx.restore();
  }

  function drawSavannaGrass(t) {
    ctx.save();
    ctx.strokeStyle = "rgba(7, 5, 3, 0.42)";
    ctx.lineCap = "round";
    const clusters = [0.04, 0.08, 0.13, 0.86, 0.91, 0.96];
    clusters.forEach((cxNorm, idx) => {
      const gx = w * cxNorm;
      for (let b = 0; b < 4; b++) {
        const lean = Math.sin(t * 1.3 + idx + b * 0.6) * 11 + (b - 1.5) * 8;
        const bh = h * (0.14 + (b % 3) * 0.045);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(gx + (b - 1.5) * 5, h);
        ctx.quadraticCurveTo(gx + lean * 0.5, h - bh * 0.55, gx + lean, h - bh);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  function drawStormClouds() {
    // Lightning moved to top-layer atmospheric pass so storm bolts shine through darkness veil
  }

  function drawPredatorEyes() {
    // Perimeter eyes moved to top-layer atmospheric pass so eyes gleam cleanly above dark veil
  }

  function frame(nowMs) {
    if (!alive) return;
    if (state.paused) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const reducedMotion = state.motion === "still"; // the engine sets "still" whenever reducedMotion is on
    const still = reducedMotion;
    ctx.clearRect(0, 0, w, h);
    if (still) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const t = nowMs * 0.001;

    const dimFactor = Math.max(0, Math.min(1, 1 - state.wickPct / 100));

    if (state.taleId === "29") {
      if (state.beatIndex <= 1) drawSpiderSilhouette(t, dimFactor);
      if (state.beatIndex === 2 || state.beatIndex === 3) drawTamboSmoke(t, w * 0.69, h * 0.7);
      if (state.beatIndex >= 3) drawDodoHorns(t, dimFactor);
    } else if (state.taleId === "8") {
      if (state.beatIndex <= 2) drawMayyaLadleShadow(t, dimFactor);
      if (state.beatIndex === 3) drawTamboSmoke(t, w * 0.35, h * 0.68);
    } else if (state.taleId === "22") {
      drawSavannaGrass(t);
    } else if (state.taleId === "12") {
      drawSavannaGrass(t);
      drawStormClouds(t);
      if (!still && lightningAlpha > 0) {
        lightningAlpha = Math.max(0, lightningAlpha - 0.032);
      }
    }

    drawPredatorEyes(t, dimFactor);
    if (state.ash && !reducedMotion) drawAsh();
    else if (ash.length) ash = [];
    raf = requestAnimationFrame(frame);
  }

  resize();
  raf = requestAnimationFrame(frame);

  return {
    setState(patch) {
      Object.assign(state, patch);
    },
    triggerLightning,
    resize,
    destroy() {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
    }
  };
}

function createEmberEngine(canvas) {
  const ctx = canvas.getContext("2d");
  const embers = [];
  let w = 0;
  let h = 0;
  let paused = false;
  let still = false; // reducedMotion: no ember motion, a cleared canvas
  let alive = true;
  let raf = 0;
  let speedMul = 1;

  // Cursor wind repulsion state + perimeter atmospheric layer
  let curX = -9999;
  let curY = -9999;
  let curVx = 0;
  let curVy = 0;

  const atmos = {
    taleId: "29",
    beatIndex: 0,
    wickPct: 100,
    caution: false,
    lampNormX: 0.52,
    lampNormY: 0.44,
    lampRadiusNorm: 0.25
  };

  const topEyes = [
    { x: 0.085, y: 0.52, sep: 12, scale: 1.15, phase: 0.5, hue: "242, 172, 74", vis: 0 },
    { x: 0.905, y: 0.46, sep: 13, scale: 1.25, phase: 2.2, hue: "228, 94, 68", vis: 0 },
    { x: 0.14, y: 0.24, sep: 10, scale: 0.95, phase: 4.1, hue: "242, 172, 74", vis: 0 }
  ];

  let topBoltAlpha = 0;
  let topBoltPts = [];
  let topBoltBranches = [];
  let lastTopBoltAt = 0;

  function triggerLightning() {
    if (still) {
      topBoltAlpha = 0.28;
      return true;
    }
    const now = performance.now();
    if (now - lastTopBoltAt < 2600) return false;
    lastTopBoltAt = now;

    const startX = w * (0.24 + Math.random() * 0.52);
    const pts = [{ x: startX, y: 0 }];
    const branches = [];
    let x = startX;
    let y = 0;
    const steps = 11;
    const targetH = h * 0.66;
    for (let i = 1; i <= steps; i++) {
      y = (targetH / steps) * i;
      x += (Math.random() - 0.48) * (w * 0.055);
      pts.push({ x, y });
      if (i === 4 || i === 7) {
        const dir = i === 4 ? -1 : 1;
        branches.push([
          { x, y },
          { x: x + dir * (w * 0.045), y: y + h * 0.065 },
          { x: x + dir * (w * 0.085), y: y + h * 0.12 }
        ]);
      }
    }
    topBoltPts = pts;
    topBoltBranches = branches;
    topBoltAlpha = 0.92;
    return true;
  }

  function drawTopAtmosphere(nowSec) {
    // 1) Perimeter predator eyes (suppressed in Full Dark monster reveal so Dodo only emerges in the Fitila beam)
    const dim = Math.max(0, 1 - atmos.wickPct / 100);
    const darkNeed = atmos.fullDarkMonster
      ? 0
      : (atmos.caution ? 0.95 : Math.max(0, dim * 1.15 + (atmos.beatIndex >= 2 ? 0.18 : 0) - 0.22));
    if (darkNeed > 0.04 && w && h) {
      const lx = atmos.lampNormX * w;
      const ly = atmos.lampNormY * h;
      const lr = atmos.lampRadiusNorm * Math.max(w, h);
      topEyes.forEach((pair) => {
        const ex = pair.x * w;
        const ey = pair.y * h;
        const dist = Math.hypot(ex - lx, ey - ly);
        const caught = dist < lr * 0.9;
        const target = caught ? 0 : Math.min(0.75, darkNeed);
        pair.vis += (target - pair.vis) * 0.09;
        if (pair.vis < 0.03) return;

        const openScale = Math.sin(nowSec * 1.45 + pair.phase) > 0.92 ? 0.14 : 1;
        const lookX = Math.max(-1.6, Math.min(1.6, ((lx - ex) / Math.max(w, 1)) * 4));
        const lookY = Math.max(-1.0, Math.min(1.0, ((ly - ey) / Math.max(h, 1)) * 3));

        ctx.save();
        ctx.fillStyle = `rgba(${pair.hue}, ${pair.vis})`;
        ctx.shadowColor = `rgba(${pair.hue}, ${pair.vis * 0.8})`;
        ctx.shadowBlur = 8;
        [-pair.sep * 0.5, pair.sep * 0.5].forEach((ox) => {
          ctx.beginPath();
          ctx.ellipse(ex + ox + lookX, ey + lookY, 2.7 * pair.scale, 1.5 * pair.scale * openScale, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      });
    }

    // 2) Forked storm lightning across sky in Story 12
    if (topBoltAlpha > 0.01 && w && h) {
      ctx.save();
      ctx.fillStyle = `rgba(214, 224, 255, ${topBoltAlpha * 0.18})`;
      ctx.fillRect(0, 0, w, h);
      if (topBoltPts.length > 1) {
        ctx.strokeStyle = `rgba(238, 244, 255, ${Math.min(0.9, topBoltAlpha)})`;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "rgba(182, 206, 255, 0.95)";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        topBoltPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        ctx.lineWidth = 1.3;
        topBoltBranches.forEach((br) => {
          ctx.beginPath();
          br.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.stroke();
        });
      }
      ctx.restore();
      if (!still) topBoltAlpha = Math.max(0, topBoltAlpha - 0.036);
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn() {
    const edgeFocus = Math.random() < 0.5 ? 0.16 + Math.random() * 0.68 : 0.74 + Math.random() * 0.2;
    embers.push({
      x: w * edgeFocus,
      y: h * (0.48 + Math.random() * 0.52),
      r: 0.7 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(0.22 + Math.random() * 0.44),
      alpha: 0.16 + Math.random() * 0.44,
      warm: Math.random() > 0.28,
      life: 0,
      maxLife: 190 + Math.random() * 240
    });
  }

  function stokeBurst(count = 16) {
    if (!w || !h) return;
    for (let i = 0; i < count; i++) {
      embers.push({
        x: w * (0.44 + (Math.random() - 0.5) * 0.18),
        y: h * (0.86 + Math.random() * 0.1),
        r: 1.0 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(0.85 + Math.random() * 1.4),
        alpha: 0.48 + Math.random() * 0.42,
        warm: true,
        life: 0,
        maxLife: 130 + Math.random() * 120
      });
    }
  }

  function step() {
    if (!alive) return;
    if (!paused && !still && w && h) {
      ctx.clearRect(0, 0, w, h);
      while (embers.length < 34) spawn();

      // Gentle decay on stored cursor velocity
      curVx *= 0.88;
      curVy *= 0.88;

      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life++;

        // Cursor wind influence within 130px radius
        const dx = e.x - curX;
        const dy = e.y - curY;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16900 && d2 > 4) {
          const dist = Math.sqrt(d2);
          const push = (1 - dist / 130) * 0.42;
          e.vx += (dx / dist) * push * 0.32 + curVx * push * 0.04;
          e.vy += (dy / dist) * push * 0.22 + curVy * push * 0.03 - 0.04;
        }

        // Gentle drag back toward natural buoyancy
        e.vx *= 0.985;
        e.x += e.vx + Math.sin(e.life * 0.04) * 0.18;
        e.y += e.vy * speedMul;

        const fade = Math.sin((e.life / e.maxLife) * Math.PI);
        const a = Math.max(0, e.alpha * fade);
        ctx.fillStyle = e.warm
          ? `rgba(229, 146, 56, ${a})`
          : `rgba(244, 211, 138, ${a * 0.72})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
        if (e.life >= e.maxLife || e.y < -12 || e.x < -30 || e.x > w + 30) {
          embers.splice(i, 1);
        }
      }
      drawTopAtmosphere(performance.now() * 0.001);
    } else if (still && w && h) {
      ctx.clearRect(0, 0, w, h);
    }
    raf = requestAnimationFrame(step);
  }

  resize();
  raf = requestAnimationFrame(step);

  return {
    resize,
    stokeBurst,
    triggerLightning,
    setAtmosphere(patch) {
      Object.assign(atmos, patch);
    },
    setCursor(x, y, vx, vy) {
      curX = x;
      curY = y;
      curVx = Math.max(-24, Math.min(24, vx));
      curVy = Math.max(-24, Math.min(24, vy));
    },
    setPaused(v) {
      paused = v;
    },
    setStill(v) {
      still = v;
    },
    setSpeedMultiplier(m) {
      speedMul = m;
    },
    destroy() {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
    }
  };
}

export { createShadowTheater, createEmberEngine };
