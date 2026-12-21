# Prompts Log — Project 5: Scribbly Notes

1. **Plan & Clarify**
   > "Build Project 5 (Scribbly Notes) from Section A. Store 3 handwriting font files directly inside `fonts/` so it works 100% offline with Wi-Fi off, support 3 ink colours and 3 paper styles, add natural per-word/per-line variation, paginate long notes onto multiple pages without cutting any line in half, and support saving pages as PNG images or PDF."

2. **Local Handwriting Fonts & Paper Styles**
   > "Include `Inkfree.ttf`, `segoepr.ttf`, and `segoesc.ttf` via `@font-face` in `styles.css`, and style three distinct notebook backgrounds: Ruled Notebook, Graph/Grid, and Ivory Dot Grid."

3. **Natural Variation & Clean Page Splitting**
   > "Wrap text using Canvas `measureText` matching the active font and split lines strictly at `LINES_PER_PAGE` boundaries so a 3-page note never cuts a line in half. Add deterministic seeded jitter (vertical offset, rotation, scale, opacity) per word."

4. **PNG & PDF Export + Rule Notice**
   > "Implement HTML5 Canvas rendering to download each page as a PNG image, add `@media print` A4 rules for PDF export, and display the PDF rule notice ('For your own notes only. Never submit its pages as handwritten schoolwork.')."
