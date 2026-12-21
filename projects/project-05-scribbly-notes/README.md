# Project 5 — Scribbly Notes (Section A · Web Tools)

Turn typed revision notes into natural, multi-page handwritten notebook sheets that work 100% offline.

> **Rule**: For your own notes only. Never submit its pages as handwritten schoolwork.

## Features
- **3 Bundled Local Handwriting Fonts** (stored in `./fonts/`):
  1. `Ink Free` (`fonts/Inkfree.ttf`)
  2. `Segoe Print` (`fonts/segoepr.ttf`)
  3. `Segoe Script` (`fonts/segoesc.ttf`)
- **5 Ink Colours**: Blue Ballpoint, Classic Black, Fountain Teal, Violet Gel, Red Margin Ink.
- **3 Paper Styles**: Ruled Notebook, Graph / Grid, Ivory Dot Grid.
- **Natural Variation**: Deterministic per-word baseline, angle, size, and opacity variation (adjustable 0–100%).
- **Clean Multi-Page Flow**: Wraps text with `measureText` and splits strictly between lines so no line is cut in half across pages.
- **Export**: Download each page as a PNG image (`Save Pages (PNG)`) or export/print as an A4 PDF (`Save / Print PDF`).

## How to Run
Open `index.html` directly in your browser (works completely offline with Wi-Fi off).

## Done When Checklist
- [ ] A 3-page note splits with no line cut in half.
- [ ] Fonts are stored in `fonts/`, so it works with Wi-Fi off.
- [ ] Print a page — pleasant and readable.
