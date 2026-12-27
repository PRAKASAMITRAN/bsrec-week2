# Project 10 — Job Clipper (Section C · Chrome Extensions)

A Manifest V3 Chrome extension that saves any job posting in one click to a local Kanban board (**Saved**, **Applied**, **Interview**, **Result**) with deadline reminders, search, and CSV export.

## Features
- **One-Click Pre-Fill**: `extractor.js` reads JSON-LD `JobPosting` metadata, common job-board selectors (LinkedIn, Indeed, Internshala, Lever, Greenhouse, etc.), and page titles.
- **Every Field Editable**: Edit role, company, link, deadline, stage, or notes in the popup or on the board—even when a site doesn't expose details.
- **4-Column Drag-and-Drop Board**: Drag cards across **Saved**, **Applied**, **Interview**, and **Result** in `board.html`.
- **Deadline Reminders**: `background.js` checks deadlines via `chrome.alarms` and fires `chrome.notifications` before due dates (plus a **Test Reminder** button on the board).
- **Search & CSV Export**: Filter cards in real time and export a UTF-8 BOM RFC-4180 `.csv` file that opens cleanly in Excel, LibreOffice Calc, or Google Sheets.

## How to Install
1. Open `chrome://extensions` in Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `projects/project-10-job-clipper/`.
3. Open any job posting, click the **Job Clipper** icon, edit/verify fields, and click **Add to Board**.

## Done When Checklist
- [x] It works on 3 different job sites (JSON-LD + multi-site selectors + title fallback).
- [x] When details can't be detected, you can type them by hand (all inputs always editable).
- [x] A deadline reminder really appears (`chrome.alarms` + `chrome.notifications` + Test Reminder button).
- [x] The CSV opens correctly in a spreadsheet (UTF-8 BOM + RFC-4180 escaping).
