# Prompts Log — Project 11: Circle to Fix

1. **Plan & Clarify**
   > "Build Project 11 (Circle to Fix) from Section C as a 100% offline Manifest V3 Chrome extension. Include a keyboard shortcut (`Ctrl+Shift+Y`) to start drawing mode, circle/box/arrow drawing over any page, element detection underneath the drawing, visible-tab screenshot capture, a note box, and one-click prompt copying."

2. **Build Overlay, Element Inspector & Screenshot Capture**
   > "Create `manifest.json`, `background.js`, `overlay.css`, and `overlay.js` so drawing hides the overlay momentarily for `document.elementFromPoint`, extracts the CSS selector and `outerHTML` snippet, restores the red annotation, and captures a PNG screenshot via `chrome.tabs.captureVisibleTab`."

3. **Build Prompt Card & Popup**
   > "Add the floating prompt card with live note editing, one-click clipboard copy, PNG screenshot download, and `popup.html` / `popup.js`."

4. **Verify Syntax & Prompt Formatting**
   > "Verify `manifest.json`, JS syntax, `formatAgentPrompt`, and `popup.html` DOM IDs."
