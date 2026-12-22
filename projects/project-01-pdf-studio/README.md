# Project 1 — PDF Studio (Section A · Web Tools)

A 100% offline browser PDF studio with **all 29 tools** across 5 groups, powered by locally bundled `pdf-lib` and `pdfjs-dist` (zero uploads, zero internet needed).

## 29 Tools Included
1. **Organise (9)**: Merge, Split, Reorder, Rotate 90°, Delete, Duplicate, Extract Pages, Insert Blank Page, Crop.
2. **Edit (9)**: Add Text, Add Image, Highlight, Draw, Shapes, Whiteout, Redact (True Redaction), Sign (Signature Pad), Fill Forms.
3. **Stamp (4)**: Watermark, Page Numbers, Header & Footer, Date Stamp.
4. **Convert (3)**: Images to PDF, PDF to Images, PDF to Text.
5. **Finish (4)**: Compress (shows Before → After KB), Edit Details, Remove Details, Compare Two PDFs.

## How to Run
Serve `projects/project-01-pdf-studio/` with any local static server (e.g. `python -m http.server`) and open `index.html`. Click **50-Page Sample PDF** to test all 5 groups offline immediately.

## Done When Checklist
- [ ] With Wi-Fi off, edit a 50-page PDF using tools from all 5 groups.
- [ ] Saved PDF opens correctly in another PDF reader.
- [ ] Redacted text can't be selected or found by search afterwards.
- [ ] Compress shows the file size before and after.
