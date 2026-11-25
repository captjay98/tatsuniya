// D41 C: drifting ash specks in the lamp beam (docs/decisions.md D41). Pure rules; shadows.js draws them on the ember canvas.
// Off in Gentle and under Reduced Motion. The specks are dim and slow and never flash.

export const ASH_COUNT = 18;

/** Ash drifts only at Night and darker, with motion on. */
export function ashAllowed(fright, reducedMotion) {
  return !reducedMotion && fright !== "gentle";
}

function one(w, h, rnd, y) {
  return {
    x: rnd() * w,
    y: y ?? rnd() * h,
    r: 0.5 + rnd() * 1.1,
    vx: (rnd() - 0.5) * 0.12,
    vy: 0.12 + rnd() * 0.22,
    alpha: 0.12 + rnd() * 0.3,
    phase: rnd() * Math.PI * 2,
  };
}

/** A fresh field of specks spread over a w x h canvas. */
export function makeAsh(w, h, rnd = Math.random) {
  return Array.from({ length: ASH_COUNT }, () => one(w, h, rnd));
}

/** Moves each speck one frame (it settles downward and sways); a speck that leaves the frame comes back at the top. */
export function stepAsh(ash, w, h, speed = 1, rnd = Math.random) {
  for (let i = 0; i < ash.length; i++) {
    const a = ash[i];
    a.phase += 0.02;
    a.x += a.vx + Math.sin(a.phase) * 0.15;
    a.y += a.vy * speed;
    if (a.y > h + 6 || a.x < -8 || a.x > w + 8) ash[i] = one(w, h, rnd, -4);
  }
  return ash;
}
