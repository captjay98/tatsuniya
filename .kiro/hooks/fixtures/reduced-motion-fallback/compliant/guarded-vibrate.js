// @target src/ui/stage.js
export function pulseHeartbeat(state) {
  if (state.reducedMotion) return;
  if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
  requestAnimationFrame(() => pulseHeartbeat(state));
}
