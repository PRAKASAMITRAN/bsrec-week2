# Prompts Log — Project 14: Tab Goblin

1. **Plan & Clarify**
   > "Build Project 14 (Tab Goblin) from Section C as a 100% offline Manifest V3 Chrome extension. Show open/asleep tab counts and a goblin whose mood changes with tab load, list tabs sorted by how long they have been ignored, put tabs to sleep without closing them via `chrome.tabs.discard` while protecting half-filled forms and a Keep list, and save/restore sessions across Chrome restarts."

2. **Build Goblin Mood, Idle Age & Keep List Logic**
   > "Create `goblin.js` with `getGoblinMood`, `formatIdleAge`, `isOnKeepList`, and `sortTabsByIgnored`, plus `background.js` to keep the toolbar badge updated."

3. **Build Popup, Form Protection & Session Restore**
   > "Create `manifest.json`, `popup.html`, `popup.css`, and `popup.js` with one-click 'Feed the goblin', per-tab Sleep/Keep/Wake controls, dirty-form detection via `chrome.scripting.executeScript`, and `chrome.storage.local` session save/restore."

4. **Verify Goblin Logic & DOM IDs**
   > "Verify `manifest.json`, JS syntax, `getGoblinMood`, `formatIdleAge`, `isOnKeepList`, `sortTabsByIgnored`, and all popup DOM IDs."
