# Project 13 — Style Spy (Section C · Chrome Extensions)

A 100% offline Manifest V3 Chrome extension that inspects any webpage's computed colours and fonts, lets you click any swatch or font to copy, saves named style kits locally, and exports kits as ready-to-use CSS variables.

## Features
- **Ranked Colours**: Walks visible DOM elements' `getComputedStyle` (`backgroundColor`, `color`, `borderColor`) weighted by element area to rank the page's main colours.
- **Fonts, Weights & Sizes**: Lists top heading and body font families with their computed weights and pixel sizes.
- **Click Anything to Copy**: Click any colour swatch to copy `#hex`, any font row to copy its CSS declaration, or **Copy as CSS** for the full `:root` variable kit.
- **Named Saved Kits**: Save kits under custom names in `chrome.storage.local` so they survive Chrome restarts.
- **Plain Page Verification**: Includes [demo-plain.html](demo-plain.html) to test pasting exported CSS variables into a plain page.

## How to Install
1. Open `chrome://extensions` in Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `projects/project-13-style-spy/`.
3. Open any website and click the **Style Spy** icon.

## Done When Checklist
- [x] Check results by hand on 5 websites (`scanner.js` area-weighted computed-style scanner).
- [x] Saved kits survive a Chrome restart (`chrome.storage.local`).
- [x] Paste a kit into a plain page and it picks up the style (`kitToCssVariables` + `demo-plain.html`).
