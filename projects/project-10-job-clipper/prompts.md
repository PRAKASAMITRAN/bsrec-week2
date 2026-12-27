# Prompts Log — Project 10: Job Clipper

1. **Plan & Clarify**
   > "Build Project 10 (Job Clipper) from Section C as a Manifest V3 Chrome extension that saves role, company, link, and deadline in one click from any job page, keeps every field editable, organizes applications on a drag-and-drop Saved / Applied / Interview / Result board, fires deadline reminders via Chrome notifications, and supports search + CSV export."

2. **Build Job Page Extractor & Popup**
   > "Create `manifest.json`, `extractor.js` (supporting JSON-LD JobPosting schema, common job site selectors, and title parsing with manual fallback), and `popup.html` / `popup.css` / `popup.js`."

3. **Build Drag-and-Drop Board, Reminders & CSV Export**
   > "Create `board.html`, `board.css`, `board.js`, and `background.js` with 4-column HTML5 drag-and-drop, card editing, live search, `chrome.alarms` + `chrome.notifications` deadline reminders, harmless sample jobs, and RFC-4180 CSV export."

4. **Verify Extraction, CSV & DOM IDs**
   > "Verify `manifest.json`, JS syntax, `parseTitleParts` / `normalizeDeadlineString`, `jobsToCsv` quoting, and all popup/board DOM IDs."
