# Prompts Log — Project 2: Form Photo Fixer

1. **Plan & Clarify**
   > "I want to build Project 2 (Form Photo Fixer) from Section A. It must run 100% offline in the browser with no external CDNs, support uploading a photo and signature, include at least 3 real exam presets with cm/px and KB limits, a draggable cropper with a face alignment guide, iterative JPEG compression to stay just under the KB limit, custom user presets saved locally, and one-click download."

2. **Build Core UI & Cropper**
   > "Create `index.html`, `styles.css`, and `app.js` with Photo/Signature mode tabs, a preset selector (UPSC CSE, SSC CGL, NTA NEET UG, SSC Signature), an interactive HTML5 Canvas cropper with drag-to-pan, zoom, rotate, and an oval face/shoulder guide overlay."

3. **Add Iterative KB Compression & Harmless Sample**
   > "Implement binary-search JPEG quality compression on the output canvas so the exported file lands just under the preset's KB limit, show a live KB progress bar with 'Ready to upload' status, and add a 'Load Harmless Sample' button that generates a synthetic avatar and signature locally."

4. **Custom Presets & Verification**
   > "Add a modal to save custom presets (name, cm dimensions, DPI, max KB) in `localStorage`, and verify that opening `index.html` offline produces valid JPEGs matching the target dimensions and KB limits."
