# Project 12 — Chat Saver (Section C · Chrome Extensions)

A 100% offline Manifest V3 Chrome extension that saves any AI chat (ChatGPT, Claude, Gemini) as a clean **Markdown (`.md`)** or **PDF** file in one click.

## Features
- **Works Across AI Chat Sites**: Supports **ChatGPT** (`chatgpt.com`), **Claude** (`claude.ai`), and **Gemini** (`gemini.google.com`), plus a generic fallback.
- **Full Chat or Selected Messages**: Export the entire conversation (50+ messages) or check only the turns you want.
- **Preserves Structure**: Converts headings, nested lists, GFM pipe tables, and fenced code blocks (stripping UI "Copy code" buttons so copied code still runs).
- **Markdown & Selectable PDF Export**: Downloads `.md` directly or opens `print.html` to save a clean A4 PDF with real tables and selectable code.
- **Auto-Named from Chat Title**: Pre-fills the filename from the active chat title (editable).

## How to Install
1. Open `chrome://extensions` in Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `projects/project-12-chat-saver/`.
3. Open any ChatGPT, Claude, or Gemini conversation and click the **Chat Saver** icon.

## Done When Checklist
- [x] A long chat of 50 or more messages saves completely (no pagination cap in DOM scan).
- [x] Code from the saved file can be copied and still runs (`<pre><code>` UI buttons stripped).
- [x] Tables stay as tables (GFM pipe tables in `.md`, `<table>` in PDF).
- [x] It sends nothing to any server (zero network permissions or remote requests).
