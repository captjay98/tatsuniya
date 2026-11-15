// @target src/ui/stage.js
export function pulseHeartbeat() {
  navigator.vibrate([40, 60, 40]);
  requestAnimationFrame(pulseHeartbeat);
}
