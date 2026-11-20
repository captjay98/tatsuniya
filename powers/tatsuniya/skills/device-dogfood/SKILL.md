---
name: "device-dogfood"
description: "Load the Tatsuniya mocks (and later the built app) on an Android emulator or phone with agent-device, on a small-screen low-end profile, and record screenshots, touch-target, text-size and old-browser findings under docs/evidence/device/. Use at a UI gate after the desktop QA matrix, and before submission."
license: "MIT"
compatibility: "A Tatsuniya-shaped repository (scripts/, corpus/, docs/evidence/). Works with Kiro."
metadata:
  author: "Jamal Ibrahim Umar"
  version: "0.1.0"
---
# Device dogfood (Android)

Companion to `browser-qa-matrix`. The matrix runs a modern headless Chromium; this finds what only an older, smaller, slower browser shows. Evidence goes to `docs/evidence/device/`. Never commit. Never read `.env*`.

## Check what exists (read-only)

```bash
which agent-device adb emulator avdmanager      # emulator and avdmanager are not on PATH on this Mac
S=~/Library/Android/sdk                         # SDK location; ANDROID_HOME is not set
$S/emulator/emulator -list-avds                 # Pixel_5 (android-30, google_apis, arm64-v8a)
$S/platform-tools/adb devices
```

If no AVD and no device exist: stop, write `docs/evidence/device/README.md` with status BLOCKED and what is missing. Do not fake a run.

## Run

1. Boot a low-end profile (software GPU, 1.5 GB):
   `$S/emulator/emulator -avd Pixel_5 -no-snapshot -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 1536 &` and wait for `adb devices` to show `device`.
2. Small screen at 360x640 CSS px, 2x: `adb shell wm size 720x1280; adb shell wm density 320`. Do **not** use density 240 with 360x640 (that gives a 240 CSS px viewport and false failures).
3. Serve the mocks (loopback only): `(cd mocks && python3 -m http.server 8765 --bind 127.0.0.1 &)` then `adb reverse tcp:8765 tcp:8765`.
4. Open with agent-device: `agent-device open "http://localhost:8765/theater/index.html" --platform android --foreground`. The first launch of Chrome shows "Accept & continue" and "No thanks": press them by their `@e` refs from the printed snapshot.
5. Evidence: `agent-device screenshot docs/evidence/device/<page>-360x640-<state>.png`; `agent-device snapshot -i` for the accessibility tree.
6. Measure with the page's own DOM over DevTools (read-only): `adb forward tcp:9333 localabstract:chrome_devtools_remote`, then a one-off Node `WebSocket` to `ws://localhost:9333/devtools/page/0` sending `Runtime.evaluate`. Record `CSS.supports('height','100dvh')`, `innerWidth/innerHeight`, `devicePixelRatio`, `navigator.userAgent`, every visible control under 44x44 CSS px, text under 12 px, `scrollWidth` against `clientWidth`. Keep the probe in `/tmp`, not in the repo.
7. Test by touch: tap the 90s Tour, Ritual, Play, Settings, the fright levels, scroll the Boko text, and check reduced motion by turning "Remove animations" on in Android settings.
8. Clean up: `agent-device close --shutdown`; `adb reverse --remove-all; adb forward --remove-all`; stop the HTTP server; `adb shell wm size reset; adb shell wm density reset` if the emulator is kept.

## Rules

- Report; do not edit `mocks/`, hooks, the contract or fixtures. Plain fixes are proposed in `docs/evidence/device/README.md`.
- A check that cannot run is `UNVERIFIED` with the reason. An emulator with a software GPU says nothing about real-phone frame rate; say so.
- The emulator image's Chrome is old (Chrome 91 on the android-30 image). State the version with every finding and say whether a current phone would show it.
- Never claim an agent, hook or workflow ran unless output is pasted.
