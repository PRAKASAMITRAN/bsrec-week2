# Project 9 — YouTube Focus Board (Section C · Chrome Extensions)

A Manifest V3 Chrome extension that removes YouTube distractions, gates casual browsing with a 60-minute *"Why are you here?"* prompt, and adds a Study List + clickable timestamped notes.

## Features
- **Distraction Switches**: Independently toggle **Hide Shorts**, **Hide Recommendations**, and **Hide Comments** from the extension popup.
- **SPA-Safe**: Listens to `yt-navigate-finish`, `popstate`, and URL changes so hiding and notes update smoothly as you move between videos without reloading.
- **Study List & Timestamp Notes**: Save videos to your Study List, mark them done (`✓`), and add notes at the current video timestamp; click any note to jump straight to that moment.
- **Time Spent Today**: Tracks active YouTube watch minutes per day in `chrome.storage.local`.
- **"Why are you here?" Gate**: Locks YouTube until you type a reason, unlocking access for 60 minutes.

## How to Install (Share This Guide With a Friend)
1. Download or copy the `projects/project-09-youtube-focus-board/` folder to your computer.
2. Open Google Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select the `project-09-youtube-focus-board` folder.
5. Pin **YouTube Focus Board** from the puzzle-piece Extensions menu and open `https://www.youtube.com`.

## Done When Checklist
- [x] It keeps working as you move between videos without a reload (`yt-navigate-finish` + URL polling).
- [x] Clicking a note jumps to the right moment (`video.currentTime = seconds`).
- [x] Your data survives a Chrome restart (`chrome.storage.local`).
- [x] A friend installs it using only your guide (step-by-step Load Unpacked instructions above).
