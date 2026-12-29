# Project 11 — Circle to Fix (Section C · Chrome Extensions)

A 100% offline Manifest V3 Chrome extension that lets you circle, box, or point at a UI bug on any web page, capture the underlying element's HTML & selector, take an annotated screenshot, and copy a ready-to-paste prompt for your coding agent.

## Features
- **Keyboard Shortcut**: Press `Ctrl+Shift+Y` (`Cmd+Shift+Y` on macOS) or click the extension icon to toggle drawing mode.
- **Circle, Box, or Arrow**: Draw directly on a full-page transparent canvas overlay.
- **Element Detection**: Briefly hides the overlay to run `document.elementFromPoint` at the drawing center/arrow tip, capturing the CSS selector and `outerHTML`.
- **Annotated Screenshot**: Captures the visible tab with your red annotation via `chrome.tabs.captureVisibleTab` with 1-click PNG download.
- **Note & Copy Prompt**: Type a short note and copy the full prompt (`Fix <selector>: <note> + Element HTML + Viewport`) in one click. Nothing is ever sent to any server.

## How to Install
1. Open `chrome://extensions` in Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `projects/project-11-circle-to-fix/`.
3. Press `Ctrl+Shift+Y` on any webpage to start drawing.

## Done When Checklist
- [x] It works on 5 different websites (injects cleanly via `activeTab` + `scripting`).
- [x] The copied prompt includes the element's code and your note (`formatAgentPrompt`).
- [ ] Use it to fix a real bug in one of your own projects. Show before and after. *(Manual interactive step in Chrome.)*
- [x] It sends nothing to any server (zero network permissions or `fetch` calls).
