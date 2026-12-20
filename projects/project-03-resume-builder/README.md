# Project 3 — Resume Builder (Section A · Web Tools)

An offline A4 resume builder with live preview, 3 distinct templates, drag-to-reorder sections, JSON save/load, and selectable-text PDF export.

## Features
- **Live A4 Preview**: Exact `210mm × 297mm` proportions with `@page` print rules.
- **3 Distinct Templates**:
  1. `Classic Academic`: Centered serif header with horizontal rules.
  2. `Modern Sidebar`: Two-column layout with dark slate sidebar and skill pills.
  3. `Bold Minimal`: Asymmetric left-accent header with clean pill tags.
- **Drag-to-Reorder Sections**: Drag `⠿` handles (or use `↑` / `↓` buttons) to reorder Summary, Projects, Experience, Skills, and Education.
- **Selectable PDF Export**: Uses browser Print to PDF (`window.print()`) so all text remains selectable and copyable.
- **Save & Load**: Export your resume data as `.json` and load it back anytime (plus `localStorage` auto-save).

## How to Run
Open `index.html` directly in Chrome/Edge/Firefox (works 100% offline). Click **Export PDF** and choose **Save as PDF**.

## Done When Checklist
- [ ] A long resume breaks cleanly across 2 pages (`break-inside: avoid` on entries).
- [ ] Text in the exported PDF can be selected and copied.
- [ ] Loading the saved `.json` file restores everything.
- [ ] Works with Wi-Fi off.
