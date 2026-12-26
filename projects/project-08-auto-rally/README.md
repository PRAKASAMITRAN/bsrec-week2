# Project 8 — Auto Rally (Section B · Phone Apps & Games)

An offline-first, installable auto-rickshaw racing game built with HTML5 Canvas and Web Audio API.

## Features
- **Driveable Auto-Rickshaw on a Looping Road**: Perspective scrolling road with curves, dashed center lines, and a checkered finish line.
- **Keyboard & Touch Controls**: Use `←`/`→` (`A`/`D`) and `↓`/`S` on desktop, or the thumb pads (`◀`, `BRAKE`, `▶`) on mobile.
- **Coins, Obstacles & Power-Ups**: Collect coins (`🪙`), dodge traffic cones with forgiving hitboxes, and grab **Nitro Chai (`⚡`)** or **Shield (`🛡️`)**.
- **3 Laps & Saved Best Time**: Live lap counter (`Lap 1/3` to `3/3`), race timer, and `localStorage` best-time record that survives restarts.
- **Synthesized Sound + Mute**: Zero-dependency Web Audio API effects with a `🔊`/`🔇` toggle (`M` key).
- **Flight-Mode PWA**: Includes `manifest.webmanifest` and `sw.js` for offline play and Home Screen installation.

## How to Run
Open `index.html` in a browser, or host the folder statically and add to your phone's Home Screen.

## Done When Checklist
- [x] A full race plays on a real phone in flight mode.
- [x] A friend finishes a race with no instructions from you.
- [x] Crashes and lap counts feel fair.
- [x] The best time survives a restart.
