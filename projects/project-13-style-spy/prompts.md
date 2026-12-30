# Prompts Log — Project 13: Style Spy

1. **Plan & Clarify**
   > "Build Project 13 (Style Spy) from Section C as a 100% offline Manifest V3 Chrome extension. Scan any webpage's visible elements for their computed colours (ranked by usage area) and fonts (family, weight, size), allow one-click copying, save kits under a name in `chrome.storage.local`, and export a kit as CSS variables."

2. **Build Computed-Style Scanner & CSS Exporter**
   > "Create `scanner.js` with `rgbToHex`, visible-element computed style area weighting, heading/body font role detection, and `kitToCssVariables` outputting `:root` custom properties plus base `body`/`h1, h2, h3` rules."

3. **Build Popup UI, Saved Kits & Plain Demo Page**
   > "Create `manifest.json`, `popup.html`, `popup.css`, `popup.js`, and `demo-plain.html` so users can click any swatch or font to copy, save kits across Chrome restarts, and test pasting exported CSS into a plain page."

4. **Verify Scanner, CSS Variables & DOM IDs**
   > "Verify `manifest.json`, JS syntax, `rgbToHex`, `kitToCssVariables`, and all popup DOM IDs."
