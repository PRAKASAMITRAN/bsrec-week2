# Project 14 — Tab Goblin (Section C · Chrome Extensions)

A 100% offline Manifest V3 Chrome extension that lists ignored tabs, puts them to sleep without closing them (`chrome.tabs.discard`), protects half-filled forms and your Keep list, and saves/restores tab sessions across Chrome restarts.

## Features
- **Goblin Mood & Tab Counter**: Displays open and asleep tab counts alongside a goblin avatar whose mood changes (`goblin is chill` → `snacking` → `hungry!` → `goblin is full`).
- **Sorted by Ignored Age**: Lists tabs oldest-first using `lastAccessed` (`3 days old`, `6 days old`, etc.).
- **Sleep Without Closing**: Uses Chrome's native `chrome.tabs.discard` to free memory; clicking any sleeping tab wakes and focuses it immediately.
- **Keep List & Half-Filled Form Guard**: Never touches pinned tabs, Keep-list patterns, or tabs with modified non-empty form inputs.
- **Save & Restore Sessions**: Save all open tabs to `chrome.storage.local` and restore them after a Chrome restart.

## How to Install
1. Open `chrome://extensions` in Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `projects/project-14-tab-goblin/`.
3. Click the **Tab Goblin** icon to feed ignored tabs or save a session.

## Done When Checklist
- [x] It handles 30 open tabs smoothly (`DocumentFragment` rendering + native `chrome.tabs.discard`).
- [x] A half-filled form is never lost (`hasDirtyForm` check skips tabs with edited form fields).
- [x] A saved session restores after a Chrome restart (`chrome.storage.local`).
- [x] Sleeping tabs wake correctly when clicked (`chrome.tabs.update(tab.id, { active: true })`).
