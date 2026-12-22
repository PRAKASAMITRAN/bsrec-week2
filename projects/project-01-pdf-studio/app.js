/* PDF Studio — 29 Offline PDF Tools (uses bundled pdf-lib + pdfjs-dist) */
const { PDFDocument, StandardFonts, rgb, degrees } = window.PDFLib;
const pdfjsLib = window.pdfjsLib;
pdfjsLib.GlobalWorkerOptions.workerSrc = "./vendor/pdf.worker.min.js";

const TOOL_GROUPS = {
  organise: [
    { id: "merge", label: "Merge" },
    { id: "split", label: "Split" },
    { id: "reorder", label: "Reorder" },
    { id: "rotate", label: "Rotate 90°" },
    { id: "delete", label: "Delete" },
    { id: "duplicate", label: "Duplicate" },
    { id: "extract", label: "Extract Pages" },
    { id: "insertBlank", label: "Insert Blank" },
    { id: "crop", label: "Crop" }
  ],
  edit: [
    { id: "addText", label: "Add Text" },
    { id: "addImage", label: "Add Image" },
    { id: "highlight", label: "Highlight" },
    { id: "draw", label: "Draw" },
    { id: "shapes", label: "Shapes" },
    { id: "whiteout", label: "Whiteout" },
    { id: "redact", label: "Redact (True)" },
    { id: "sign", label: "Sign" },
    { id: "fillForms", label: "Fill Forms" }
  ],
  stamp: [
    { id: "watermark", label: "Watermark" },
    { id: "pageNumbers", label: "Page Numbers" },
    { id: "headerFooter", label: "Header & Footer" },
    { id: "dateStamp", label: "Date Stamp" }
  ],
  convert: [
    { id: "imagesToPdf", label: "Images to PDF" },
    { id: "pdfToImages", label: "PDF to Images" },
    { id: "pdfToText", label: "PDF to Text" }
  ],
  finish: [
    { id: "compress", label: "Compress" },
    { id: "editDetails", label: "Edit Details" },
    { id: "removeDetails", label: "Remove Details" },
    { id: "comparePdfs", label: "Compare 2 PDFs" }
  ]
};

const state = {
  bytes: null,
  filename: "document.pdf",
  pageCount: 0,
  currentPage: 1,
  activeGroup: "organise",
  activeTool: "merge",
  scale: 1.25,
  // Per-page pending canvas redactions (burned into rasterized page on apply/save)
  redactions: {}, // { [pageNum]: Array<{x,y,w,h}> } (in canvas px)
  // Interactive drawing state on overlayCanvas
  drawing: false,
  startPt: { x: 0, y: 0 },
  freehandPts: [],
  pendingSignatureDataUrl: null,
  pendingImageBytes: null,
  pendingImageType: null
};

const el = {
  docInfo: document.getElementById("docInfo"),
  openPdfInput: document.getElementById("openPdfInput"),
  genSampleBtn: document.getElementById("genSampleBtn"),
  savePdfBtn: document.getElementById("savePdfBtn"),
  statusLog: document.getElementById("statusLog"),
  toolStrip: document.getElementById("toolStrip"),
  toolPanel: document.getElementById("toolPanel"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  pageIndicator: document.getElementById("pageIndicator"),
  pdfCanvas: document.getElementById("pdfCanvas"),
  overlayCanvas: document.getElementById("overlayCanvas"),
  thumbsList: document.getElementById("thumbsList"),
  mergePdfInput: document.getElementById("mergePdfInput"),
  addImageInput: document.getElementById("addImageInput"),
  imagesToPdfInput: document.getElementById("imagesToPdfInput"),
  comparePdfInput: document.getElementById("comparePdfInput"),
  signModal: document.getElementById("signModal"),
  signPadCanvas: document.getElementById("signPadCanvas"),
  clearSignBtn: document.getElementById("clearSignBtn"),
  cancelSignBtn: document.getElementById("cancelSignBtn"),
  useSignBtn: document.getElementById("useSignBtn")
};

function setStatus(msg) {
  el.statusLog.innerHTML = msg;
}

function downloadBytes(bytes, filename, mime = "application/pdf") {
  const blob = new Blob([bytes], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

async function loadPdfBytes(bytes, filename) {
  state.bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  state.filename = filename || state.filename;
  const doc = await PDFDocument.load(state.bytes);
  state.pageCount = doc.getPageCount();
  if (state.currentPage > state.pageCount) state.currentPage = Math.max(1, state.pageCount);
  if (state.currentPage < 1) state.currentPage = 1;

  el.docInfo.textContent = `${state.filename} · ${state.pageCount} pages · ${(state.bytes.length / 1024).toFixed(1)} KB`;
  el.savePdfBtn.disabled = false;
  renderThumbs();
  await renderCurrentPage();
}

async function renderCurrentPage() {
  if (!state.bytes || state.pageCount === 0) return;
  const loadingTask = pdfjsLib.getDocument({ data: state.bytes.slice() });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(state.currentPage);
  const viewport = page.getViewport({ scale: state.scale });

  el.pdfCanvas.width = viewport.width;
  el.pdfCanvas.height = viewport.height;
  el.overlayCanvas.width = viewport.width;
  el.overlayCanvas.height = viewport.height;

  const ctx = el.pdfCanvas.getContext("2d");
  await page.render({ canvasContext: ctx, viewport }).promise;

  // Draw pending redaction previews on overlay
  const octx = el.overlayCanvas.getContext("2d");
  octx.clearRect(0, 0, el.overlayCanvas.width, el.overlayCanvas.height);
  const reds = state.redactions[state.currentPage] || [];
  octx.fillStyle = "rgba(0,0,0,0.82)";
  reds.forEach((r) => octx.fillRect(r.x, r.y, r.w, r.h));

  el.pageIndicator.textContent = `Page ${state.currentPage} / ${state.pageCount}`;
  el.prevPageBtn.disabled = state.currentPage <= 1;
  el.nextPageBtn.disabled = state.currentPage >= state.pageCount;

  // Highlight active thumb
  document.querySelectorAll(".thumb-item").forEach((node) => {
    node.classList.toggle("active", Number(node.dataset.page) === state.currentPage);
  });
}

function renderThumbs() {
  el.thumbsList.innerHTML = "";
  for (let p = 1; p <= state.pageCount; p++) {
    const item = document.createElement("div");
    item.className = `thumb-item ${p === state.currentPage ? "active" : ""}`;
    item.dataset.page = p;
    item.innerHTML = `
      <span>Page ${p}</span>
      <div class="thumb-actions">
        <button type="button" data-act="up" title="Move up">↑</button>
        <button type="button" data-act="down" title="Move down">↓</button>
      </div>
    `;
    item.addEventListener("click", (e) => {
      if (e.target.dataset.act) return;
      state.currentPage = p;
      renderCurrentPage();
    });
    item.querySelector('[data-act="up"]').addEventListener("click", () => movePage(p, p - 1));
    item.querySelector('[data-act="down"]').addEventListener("click", () => movePage(p, p + 1));
    el.thumbsList.appendChild(item);
  }
}

async function movePage(fromPage, toPage) {
  if (!state.bytes || toPage < 1 || toPage > state.pageCount) return;
  const src = await PDFDocument.load(state.bytes);
  const indices = src.getPageIndices();
  const [moved] = indices.splice(fromPage - 1, 1);
  indices.splice(toPage - 1, 0, moved);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  state.currentPage = toPage;
  await loadPdfBytes(await out.save(), state.filename);
  setStatus(`Reordered page ${fromPage} → ${toPage}.`);
}

function renderToolStrip() {
  el.toolStrip.innerHTML = "";
  const tools = TOOL_GROUPS[state.activeGroup] || [];
  tools.forEach((t, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tool-btn ${state.activeTool === t.id ? "active" : ""}`;
    btn.textContent = t.label;
    btn.addEventListener("click", () => {
      state.activeTool = t.id;
      renderToolStrip();
      renderToolPanel();
    });
    if (idx === 0 && !tools.some((x) => x.id === state.activeTool)) {
      state.activeTool = t.id;
      btn.classList.add("active");
    }
    el.toolStrip.appendChild(btn);
  });
  renderToolPanel();
}

function requirePdf() {
  if (!state.bytes) {
    setStatus("Please open a PDF or generate the 50-page sample first.");
    return false;
  }
  return true;
}

function renderToolPanel() {
  const t = state.activeTool;
  el.toolPanel.classList.remove("hidden");
  el.toolPanel.innerHTML = "";

  // Group 1: Organise
  if (t === "merge") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doMergeBtn">Choose PDF(s) to Append</button>`;
    document.getElementById("doMergeBtn").onclick = () => el.mergePdfInput.click();
  } else if (t === "split") {
    el.toolPanel.innerHTML = `
      <label>Split at page: <input type="number" id="splitAt" min="1" value="${Math.max(1, Math.floor(state.pageCount / 2))}" style="width:70px"/></label>
      <button class="btn btn-primary btn-sm" id="doSplitBtn">Download 2 Split PDFs</button>`;
    document.getElementById("doSplitBtn").onclick = async () => {
      if (!requirePdf()) return;
      const splitAt = Math.min(state.pageCount - 1, Math.max(1, Number(document.getElementById("splitAt").value)));
      const src = await PDFDocument.load(state.bytes);
      const p1 = await PDFDocument.create();
      const p2 = await PDFDocument.create();
      (await p1.copyPages(src, Array.from({ length: splitAt }, (_, i) => i))).forEach((p) => p1.addPage(p));
      (await p2.copyPages(src, Array.from({ length: state.pageCount - splitAt }, (_, i) => i + splitAt))).forEach((p) => p2.addPage(p));
      downloadBytes(await p1.save(), `part1-${state.filename}`);
      downloadBytes(await p2.save(), `part2-${state.filename}`);
      setStatus(`Split into pages 1–${splitAt} and ${splitAt + 1}–${state.pageCount}.`);
    };
  } else if (t === "reorder") {
    el.toolPanel.innerHTML = `<span>Use the <strong>↑ / ↓</strong> buttons in the right Pages list to reorder pages.</span>`;
  } else if (t === "rotate") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doRotateBtn">Rotate Current Page +90°</button>`;
    document.getElementById("doRotateBtn").onclick = async () => {
      if (!requirePdf()) return;
      const doc = await PDFDocument.load(state.bytes);
      const p = doc.getPage(state.currentPage - 1);
      p.setRotation(degrees((p.getRotation().angle + 90) % 360));
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Rotated page ${state.currentPage} by 90°.`);
    };
  } else if (t === "delete") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doDeleteBtn">Delete Current Page</button>`;
    document.getElementById("doDeleteBtn").onclick = async () => {
      if (!requirePdf() || state.pageCount <= 1) return setStatus("Cannot delete the last remaining page.");
      const doc = await PDFDocument.load(state.bytes);
      doc.removePage(state.currentPage - 1);
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Deleted page.`);
    };
  } else if (t === "duplicate") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doDupBtn">Duplicate Current Page</button>`;
    document.getElementById("doDupBtn").onclick = async () => {
      if (!requirePdf()) return;
      const doc = await PDFDocument.load(state.bytes);
      const [copied] = await doc.copyPages(doc, [state.currentPage - 1]);
      doc.insertPage(state.currentPage, copied);
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Duplicated page ${state.currentPage}.`);
    };
  } else if (t === "extract") {
    el.toolPanel.innerHTML = `
      <label>Pages (e.g. 1,3-5): <input type="text" id="extractSpec" value="1" style="width:120px"/></label>
      <button class="btn btn-primary btn-sm" id="doExtractBtn">Download Extracted PDF</button>`;
    document.getElementById("doExtractBtn").onclick = async () => {
      if (!requirePdf()) return;
      const indices = parsePageRanges(document.getElementById("extractSpec").value, state.pageCount);
      if (!indices.length) return setStatus("No valid page numbers specified.");
      const src = await PDFDocument.load(state.bytes);
      const out = await PDFDocument.create();
      (await out.copyPages(src, indices)).forEach((p) => out.addPage(p));
      downloadBytes(await out.save(), `extracted-${state.filename}`);
      setStatus(`Extracted ${indices.length} page(s).`);
    };
  } else if (t === "insertBlank") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doBlankBtn">Insert Blank A4 Page After Current</button>`;
    document.getElementById("doBlankBtn").onclick = async () => {
      if (!requirePdf()) return;
      const doc = await PDFDocument.load(state.bytes);
      doc.insertPage(state.currentPage, [595.28, 841.89]);
      state.currentPage += 1;
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Inserted blank A4 page at page ${state.currentPage}.`);
    };
  } else if (t === "crop") {
    el.toolPanel.innerHTML = `
      <label>Margin trim (pt): <input type="number" id="cropPts" value="36" min="5" max="150" style="width:70px"/></label>
      <button class="btn btn-primary btn-sm" id="doCropBtn">Crop Current Page</button>`;
    document.getElementById("doCropBtn").onclick = async () => {
      if (!requirePdf()) return;
      const m = Number(document.getElementById("cropPts").value) || 36;
      const doc = await PDFDocument.load(state.bytes);
      const p = doc.getPage(state.currentPage - 1);
      const { width, height } = p.getSize();
      p.setCropBox(m, m, Math.max(50, width - m * 2), Math.max(50, height - m * 2));
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Cropped page ${state.currentPage} by ${m} pt on all sides.`);
    };

  // Group 2: Edit
  } else if (t === "addText") {
    el.toolPanel.innerHTML = `
      <label>Text: <input type="text" id="editTextStr" value="Verified Note" style="width:160px"/></label>
      <label>Size: <input type="number" id="editTextSize" value="16" min="8" max="64" style="width:64px"/></label>
      <span>Click anywhere on the page to place text.</span>`;
  } else if (t === "addImage") {
    el.toolPanel.innerHTML = `
      <button class="btn btn-primary btn-sm" id="pickImgBtn">Choose Image</button>
      <span>Then click on the page to place it.</span>`;
    document.getElementById("pickImgBtn").onclick = () => el.addImageInput.click();
  } else if (t === "highlight") {
    el.toolPanel.innerHTML = `<span>Drag a rectangle on the page to add a yellow highlight.</span>`;
  } else if (t === "draw") {
    el.toolPanel.innerHTML = `<span>Drag freehand on the page to draw ink strokes.</span>`;
  } else if (t === "shapes") {
    el.toolPanel.innerHTML = `
      <label>Shape: <select id="shapeKind"><option value="rect">Rectangle</option><option value="circle">Circle</option></select></label>
      <span>Drag on the page to draw shape.</span>`;
  } else if (t === "whiteout") {
    el.toolPanel.innerHTML = `<span>Drag a rectangle on the page to cover with opaque whiteout.</span>`;
  } else if (t === "redact") {
    el.toolPanel.innerHTML = `
      <span>Drag rectangles over text to mark redaction, then click:</span>
      <button class="btn btn-primary btn-sm" id="applyRedactBtn">Apply True Redaction (Flatten)</button>`;
    document.getElementById("applyRedactBtn").onclick = applyTrueRedaction;
  } else if (t === "sign") {
    el.toolPanel.innerHTML = `
      <button class="btn btn-primary btn-sm" id="openSignBtn">Draw Signature</button>
      <span>After drawing, click on the page to stamp your signature.</span>`;
    document.getElementById("openSignBtn").onclick = () => el.signModal.showModal();
  } else if (t === "fillForms") {
    renderFormFieldsPanel();

  // Group 3: Stamp
  } else if (t === "watermark") {
    el.toolPanel.innerHTML = `
      <label>Watermark: <input type="text" id="wmText" value="DRAFT" style="width:140px"/></label>
      <button class="btn btn-primary btn-sm" id="doWmBtn">Apply to All Pages</button>`;
    document.getElementById("doWmBtn").onclick = async () => {
      if (!requirePdf()) return;
      const txt = document.getElementById("wmText").value || "DRAFT";
      const doc = await PDFDocument.load(state.bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      doc.getPages().forEach((p) => {
        const { width, height } = p.getSize();
        p.drawText(txt, { x: width * 0.22, y: height * 0.45, size: 54, font, color: rgb(0.75, 0.15, 0.15), opacity: 0.25, rotate: degrees(32) });
      });
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Added "${txt}" watermark across all pages.`);
    };
  } else if (t === "pageNumbers") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doPageNumBtn">Stamp Page Numbers (Bottom Right)</button>`;
    document.getElementById("doPageNumBtn").onclick = async () => {
      if (!requirePdf()) return;
      const doc = await PDFDocument.load(state.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const total = doc.getPageCount();
      doc.getPages().forEach((p, idx) => {
        const { width } = p.getSize();
        p.drawText(`${idx + 1} / ${total}`, { x: width - 72, y: 24, size: 10, font, color: rgb(0.25, 0.25, 0.25) });
      });
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Stamped page numbers on ${total} pages.`);
    };
  } else if (t === "headerFooter") {
    el.toolPanel.innerHTML = `
      <label>Header: <input type="text" id="hfHead" value="B.Sc / B.Tech Notes" style="width:140px"/></label>
      <label>Footer: <input type="text" id="hfFoot" value="Offline Study Copy" style="width:140px"/></label>
      <button class="btn btn-primary btn-sm" id="doHfBtn">Apply Header &amp; Footer</button>`;
    document.getElementById("doHfBtn").onclick = async () => {
      if (!requirePdf()) return;
      const h = document.getElementById("hfHead").value;
      const f = document.getElementById("hfFoot").value;
      const doc = await PDFDocument.load(state.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      doc.getPages().forEach((p) => {
        const { height } = p.getSize();
        if (h) p.drawText(h, { x: 40, y: height - 28, size: 10, font, color: rgb(0.3, 0.3, 0.3) });
        if (f) p.drawText(f, { x: 40, y: 24, size: 10, font, color: rgb(0.3, 0.3, 0.3) });
      });
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Applied header & footer to all pages.`);
    };
  } else if (t === "dateStamp") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doDateBtn">Stamp Today's Date on Current Page</button>`;
    document.getElementById("doDateBtn").onclick = async () => {
      if (!requirePdf()) return;
      const doc = await PDFDocument.load(state.bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const p = doc.getPage(state.currentPage - 1);
      const { width, height } = p.getSize();
      const stamp = new Date().toISOString().slice(0, 10);
      p.drawText(`DATE: ${stamp}`, { x: width - 140, y: height - 34, size: 11, font, color: rgb(0.1, 0.35, 0.7) });
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Stamped date ${stamp} on page ${state.currentPage}.`);
    };

  // Group 4: Convert
  } else if (t === "imagesToPdf") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doImgToPdfBtn">Select Images → Create PDF</button>`;
    document.getElementById("doImgToPdfBtn").onclick = () => el.imagesToPdfInput.click();
  } else if (t === "pdfToImages") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doPdfToImgBtn">Export Current Page as PNG</button>`;
    document.getElementById("doPdfToImgBtn").onclick = () => {
      if (!requirePdf()) return;
      el.pdfCanvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${state.filename.replace(/\.pdf$/i, "")}-page-${state.currentPage}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }, "image/png");
      setStatus(`Exported page ${state.currentPage} as PNG.`);
    };
  } else if (t === "pdfToText") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doPdfToTxtBtn">Extract All Text (.txt)</button>`;
    document.getElementById("doPdfToTxtBtn").onclick = async () => {
      if (!requirePdf()) return;
      const text = await extractAllText(state.bytes);
      downloadBytes(new TextEncoder().encode(text), `${state.filename.replace(/\.pdf$/i, "")}.txt`, "text/plain");
      setStatus(`Extracted text from ${state.pageCount} page(s).`);
    };

  // Group 5: Finish
  } else if (t === "compress") {
    el.toolPanel.innerHTML = `
      <label>JPEG Quality: <input type="number" id="compQuality" value="65" min="20" max="95" style="width:65px"/>%</label>
      <button class="btn btn-primary btn-sm" id="doCompressBtn">Compress PDF</button>`;
    document.getElementById("doCompressBtn").onclick = compressPdf;
  } else if (t === "editDetails") {
    el.toolPanel.innerHTML = `
      <label>Title: <input type="text" id="metaTitle" placeholder="Document Title" style="width:130px"/></label>
      <label>Author: <input type="text" id="metaAuthor" placeholder="Author" style="width:120px"/></label>
      <button class="btn btn-primary btn-sm" id="doMetaBtn">Save Metadata</button>`;
    document.getElementById("doMetaBtn").onclick = async () => {
      if (!requirePdf()) return;
      const doc = await PDFDocument.load(state.bytes);
      const tVal = document.getElementById("metaTitle").value;
      const aVal = document.getElementById("metaAuthor").value;
      if (tVal) doc.setTitle(tVal);
      if (aVal) doc.setAuthor(aVal);
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Updated PDF metadata details.`);
    };
  } else if (t === "removeDetails") {
    el.toolPanel.innerHTML = `<button class="btn btn-primary btn-sm" id="doStripMetaBtn">Remove All Metadata Details</button>`;
    document.getElementById("doStripMetaBtn").onclick = async () => {
      if (!requirePdf()) return;
      const doc = await PDFDocument.load(state.bytes);
      doc.setTitle(""); doc.setAuthor(""); doc.setSubject(""); doc.setKeywords([]); doc.setProducer(""); doc.setCreator("");
      await loadPdfBytes(await doc.save(), state.filename);
      setStatus(`Removed all metadata details.`);
    };
  } else if (t === "comparePdfs") {
    el.toolPanel.innerHTML = `
      <button class="btn btn-primary btn-sm" id="doCompareBtn">Choose Second PDF to Compare</button>
      <div id="compareResult" class="diff-box hidden"></div>`;
    document.getElementById("doCompareBtn").onclick = () => el.comparePdfInput.click();
  }
}

async function renderFormFieldsPanel() {
  if (!state.bytes) {
    el.toolPanel.innerHTML = `<span>Open a PDF with form fields first.</span>`;
    return;
  }
  const doc = await PDFDocument.load(state.bytes);
  const form = doc.getForm();
  const fields = form.getFields();
  if (!fields.length) {
    el.toolPanel.innerHTML = `<span>No fillable AcroForm fields found in this PDF.</span>`;
    return;
  }
  el.toolPanel.innerHTML = fields.slice(0, 6).map((f, i) => `
    <label>${f.getName()}: <input type="text" class="acro-inp" data-idx="${i}" style="width:120px"/></label>
  `).join("") + `<button class="btn btn-primary btn-sm" id="doFillFormBtn">Apply Form Values</button>`;
  document.getElementById("doFillFormBtn").onclick = async () => {
    const d = await PDFDocument.load(state.bytes);
    const fm = d.getForm();
    const flds = fm.getFields();
    document.querySelectorAll(".acro-inp").forEach((inp) => {
      const fld = flds[Number(inp.dataset.idx)];
      if (fld && typeof fld.setText === "function" && inp.value) fld.setText(inp.value);
    });
    await loadPdfBytes(await d.save(), state.filename);
    setStatus(`Updated form field values.`);
  };
}

function parsePageRanges(spec, maxPage) {
  const set = new Set();
  spec.split(",").forEach((part) => {
    const m = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!m) return;
    const a = Math.max(1, Number(m[1]));
    const b = Math.min(maxPage, m[2] ? Number(m[2]) : a);
    for (let i = a; i <= b; i++) set.add(i - 1);
  });
  return [...set].sort((a, b) => a - b);
}

async function extractAllText(bytes) {
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice() }).promise;
  let out = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    out += `--- Page ${i} ---\n` + content.items.map((it) => it.str).join(" ") + "\n\n";
  }
  return out;
}

// True redaction: rasterize pages with redaction boxes so underlying text stream is completely destroyed
async function applyTrueRedaction() {
  if (!requirePdf()) return;
  const pageNums = Object.keys(state.redactions).map(Number).filter((n) => (state.redactions[n] || []).length > 0);
  if (!pageNums.length) return setStatus("Drag rectangles on a page first to mark redactions.");

  setStatus("Applying true redaction (flattening redacted pages)...");
  const pdfJsDoc = await pdfjsLib.getDocument({ data: state.bytes.slice() }).promise;
  const outDoc = await PDFDocument.load(state.bytes);

  for (const pNum of pageNums) {
    const jsPage = await pdfJsDoc.getPage(pNum);
    const vp = jsPage.getViewport({ scale: 1.5 });
    const c = document.createElement("canvas");
    c.width = vp.width;
    c.height = vp.height;
    const ctx = c.getContext("2d");
    await jsPage.render({ canvasContext: ctx, viewport: vp }).promise;

    const ratio = 1.5 / state.scale;
    ctx.fillStyle = "#000000";
    for (const r of state.redactions[pNum]) {
      ctx.fillRect(r.x * ratio, r.y * ratio, r.w * ratio, r.h * ratio);
    }

    const pngBytes = await new Promise((res) => c.toBlob((b) => b.arrayBuffer().then(res), "image/png"));
    const embedded = await outDoc.embedPng(pngBytes);
    const origPage = outDoc.getPage(pNum - 1);
    const { width, height } = origPage.getSize();
    outDoc.removePage(pNum - 1);
    const fresh = outDoc.insertPage(pNum - 1, [width, height]);
    fresh.drawImage(embedded, { x: 0, y: 0, width, height });
  }

  state.redactions = {};
  await loadPdfBytes(await outDoc.save(), state.filename);
  setStatus(`True redaction applied on ${pageNums.length} page(s). Redacted text cannot be selected or searched.`);
}

async function compressPdf() {
  if (!requirePdf()) return;
  const beforeKb = (state.bytes.length / 1024).toFixed(1);
  const q = Math.min(0.95, Math.max(0.2, (Number(document.getElementById("compQuality").value) || 65) / 100));
  setStatus(`Compressing (${beforeKb} KB)...`);

  const pdfJsDoc = await pdfjsLib.getDocument({ data: state.bytes.slice() }).promise;
  const outDoc = await PDFDocument.create();
  for (let i = 1; i <= pdfJsDoc.numPages; i++) {
    const page = await pdfJsDoc.getPage(i);
    const vp = page.getViewport({ scale: 1.1 });
    const c = document.createElement("canvas");
    c.width = vp.width;
    c.height = vp.height;
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    const jpgBytes = await new Promise((res) => c.toBlob((b) => b.arrayBuffer().then(res), "image/jpeg", q));
    const jpg = await outDoc.embedJpg(jpgBytes);
    const newPage = outDoc.addPage([vp.width, vp.height]);
    newPage.drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
  }

  const saved = await outDoc.save({ useObjectStreams: true });
  const afterKb = (saved.length / 1024).toFixed(1);
  await loadPdfBytes(saved, state.filename);
  setStatus(`Compressed: <strong>${beforeKb} KB → ${afterKb} KB</strong>`);
}

// Canvas coordinate helper: browser canvas px -> PDF point coordinates
function canvasToPdfPoint(cx, cy, pageW, pageH) {
  const sx = cx / el.overlayCanvas.width;
  const sy = cy / el.overlayCanvas.height;
  return { x: sx * pageW, y: (1 - sy) * pageH };
}

// Overlay canvas interaction for Edit tools
el.overlayCanvas.addEventListener("pointerdown", async (e) => {
  if (!state.bytes) return;
  const rect = el.overlayCanvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const t = state.activeTool;

  if (t === "addText") {
    const text = document.getElementById("editTextStr")?.value || "Note";
    const size = Number(document.getElementById("editTextSize")?.value) || 16;
    const doc = await PDFDocument.load(state.bytes);
    const page = doc.getPage(state.currentPage - 1);
    const { width, height } = page.getSize();
    const pt = canvasToPdfPoint(x, y, width, height);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    page.drawText(text, { x: pt.x, y: pt.y, size, font, color: rgb(0.1, 0.1, 0.1) });
    await loadPdfBytes(await doc.save(), state.filename);
    setStatus(`Added text "${text}" on page ${state.currentPage}.`);
    return;
  }

  if (t === "addImage" && state.pendingImageBytes) {
    const doc = await PDFDocument.load(state.bytes);
    const page = doc.getPage(state.currentPage - 1);
    const { width, height } = page.getSize();
    const pt = canvasToPdfPoint(x, y, width, height);
    const img = state.pendingImageType === "png"
      ? await doc.embedPng(state.pendingImageBytes)
      : await doc.embedJpg(state.pendingImageBytes);
    page.drawImage(img, { x: pt.x, y: Math.max(20, pt.y - 80), width: 120, height: 80 });
    await loadPdfBytes(await doc.save(), state.filename);
    setStatus(`Placed image on page ${state.currentPage}.`);
    return;
  }

  if (t === "sign" && state.pendingSignatureDataUrl) {
    const doc = await PDFDocument.load(state.bytes);
    const page = doc.getPage(state.currentPage - 1);
    const { width, height } = page.getSize();
    const pt = canvasToPdfPoint(x, y, width, height);
    const pngBytes = await fetch(state.pendingSignatureDataUrl).then((r) => r.arrayBuffer());
    const img = await doc.embedPng(pngBytes);
    page.drawImage(img, { x: pt.x, y: Math.max(10, pt.y - 45), width: 130, height: 50 });
    await loadPdfBytes(await doc.save(), state.filename);
    setStatus(`Stamped signature on page ${state.currentPage}.`);
    return;
  }

  if (["highlight", "draw", "shapes", "whiteout", "redact"].includes(t)) {
    state.drawing = true;
    state.startPt = { x, y };
    state.freehandPts = [{ x, y }];
  }
});

el.overlayCanvas.addEventListener("pointermove", (e) => {
  if (!state.drawing) return;
  const rect = el.overlayCanvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const octx = el.overlayCanvas.getContext("2d");

  if (state.activeTool === "draw") {
    state.freehandPts.push({ x, y });
    octx.strokeStyle = "#dc2626";
    octx.lineWidth = 2.5;
    octx.beginPath();
    const prev = state.freehandPts[state.freehandPts.length - 2];
    octx.moveTo(prev.x, prev.y);
    octx.lineTo(x, y);
    octx.stroke();
  } else {
    octx.clearRect(0, 0, el.overlayCanvas.width, el.overlayCanvas.height);
    octx.strokeStyle = state.activeTool === "redact" ? "#000" : "#2563eb";
    octx.lineWidth = 2;
    octx.strokeRect(state.startPt.x, state.startPt.y, x - state.startPt.x, y - state.startPt.y);
  }
});

el.overlayCanvas.addEventListener("pointerup", async (e) => {
  if (!state.drawing) return;
  state.drawing = false;
  const rect = el.overlayCanvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const t = state.activeTool;

  const rx = Math.min(state.startPt.x, x);
  const ry = Math.min(state.startPt.y, y);
  const rw = Math.abs(x - state.startPt.x);
  const rh = Math.abs(y - state.startPt.y);

  if (t === "redact" && rw > 4 && rh > 4) {
    state.redactions[state.currentPage] = state.redactions[state.currentPage] || [];
    state.redactions[state.currentPage].push({ x: rx, y: ry, w: rw, h: rh });
    await renderCurrentPage();
    setStatus(`Marked redaction box on page ${state.currentPage}. Click "Apply True Redaction" to burn it permanently.`);
    return;
  }

  const doc = await PDFDocument.load(state.bytes);
  const page = doc.getPage(state.currentPage - 1);
  const { width, height } = page.getSize();

  if (t === "draw" && state.freehandPts.length > 1) {
    for (let i = 1; i < state.freehandPts.length; i++) {
      const p1 = canvasToPdfPoint(state.freehandPts[i - 1].x, state.freehandPts[i - 1].y, width, height);
      const p2 = canvasToPdfPoint(state.freehandPts[i].x, state.freehandPts[i].y, width, height);
      page.drawLine({ start: p1, end: p2, thickness: 2, color: rgb(0.85, 0.1, 0.1) });
    }
  } else if (rw > 4 && rh > 4) {
    const bl = canvasToPdfPoint(rx, ry + rh, width, height);
    const tr = canvasToPdfPoint(rx + rw, ry, width, height);
    const pw = tr.x - bl.x;
    const ph = tr.y - bl.y;

    if (t === "highlight") {
      page.drawRectangle({ x: bl.x, y: bl.y, width: pw, height: ph, color: rgb(1, 0.92, 0.2), opacity: 0.4 });
    } else if (t === "whiteout") {
      page.drawRectangle({ x: bl.x, y: bl.y, width: pw, height: ph, color: rgb(1, 1, 1) });
    } else if (t === "shapes") {
      const kind = document.getElementById("shapeKind")?.value || "rect";
      if (kind === "circle") {
        page.drawEllipse({ x: bl.x + pw / 2, y: bl.y + ph / 2, xScale: pw / 2, yScale: ph / 2, borderColor: rgb(0.15, 0.35, 0.85), borderWidth: 2 });
      } else {
        page.drawRectangle({ x: bl.x, y: bl.y, width: pw, height: ph, borderColor: rgb(0.15, 0.35, 0.85), borderWidth: 2 });
      }
    }
  }

  await loadPdfBytes(await doc.save(), state.filename);
  setStatus(`Applied ${t} on page ${state.currentPage}.`);
});

// Signature Pad Modal
let signDrawing = false;
const sctx = el.signPadCanvas.getContext("2d");
sctx.lineWidth = 2.5;
sctx.lineCap = "round";
sctx.strokeStyle = "#0f172a";

el.signPadCanvas.addEventListener("pointerdown", (e) => {
  signDrawing = true;
  const r = el.signPadCanvas.getBoundingClientRect();
  sctx.beginPath();
  sctx.moveTo(e.clientX - r.left, e.clientY - r.top);
});
el.signPadCanvas.addEventListener("pointermove", (e) => {
  if (!signDrawing) return;
  const r = el.signPadCanvas.getBoundingClientRect();
  sctx.lineTo(e.clientX - r.left, e.clientY - r.top);
  sctx.stroke();
});
el.signPadCanvas.addEventListener("pointerup", () => { signDrawing = false; });
el.clearSignBtn.onclick = () => sctx.clearRect(0, 0, el.signPadCanvas.width, el.signPadCanvas.height);
el.cancelSignBtn.onclick = () => el.signModal.close();
el.useSignBtn.onclick = () => {
  state.pendingSignatureDataUrl = el.signPadCanvas.toDataURL("image/png");
  el.signModal.close();
  setStatus("Signature ready — click anywhere on the page to stamp it.");
};

// File Inputs
el.openPdfInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  await loadPdfBytes(await file.arrayBuffer(), file.name);
  setStatus(`Loaded ${file.name} (${state.pageCount} pages).`);
  e.target.value = "";
});

el.mergePdfInput.addEventListener("change", async (e) => {
  if (!requirePdf()) return;
  const files = [...e.target.files];
  if (!files.length) return;
  const base = await PDFDocument.load(state.bytes);
  for (const f of files) {
    const other = await PDFDocument.load(await f.arrayBuffer());
    const copied = await base.copyPages(other, other.getPageIndices());
    copied.forEach((p) => base.addPage(p));
  }
  await loadPdfBytes(await base.save(), state.filename);
  setStatus(`Merged ${files.length} file(s). Total pages: ${state.pageCount}.`);
  e.target.value = "";
});

el.addImageInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  state.pendingImageBytes = await file.arrayBuffer();
  state.pendingImageType = file.type.includes("png") ? "png" : "jpg";
  setStatus(`Image "${file.name}" ready — click on the page to place it.`);
  e.target.value = "";
});

el.imagesToPdfInput.addEventListener("change", async (e) => {
  const files = [...e.target.files];
  if (!files.length) return;
  const doc = await PDFDocument.create();
  for (const f of files) {
    const buf = await f.arrayBuffer();
    const img = f.type.includes("png") ? await doc.embedPng(buf) : await doc.embedJpg(buf);
    const p = doc.addPage([img.width, img.height]);
    p.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  await loadPdfBytes(await doc.save(), "images-combined.pdf");
  setStatus(`Converted ${files.length} image(s) into a PDF.`);
  e.target.value = "";
});

el.comparePdfInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file || !requirePdf()) return;
  const txtA = await extractAllText(state.bytes);
  const txtB = await extractAllText(new Uint8Array(await file.arrayBuffer()));
  const linesA = txtA.split("\n");
  const linesB = txtB.split("\n");
  const diffs = [];
  const max = Math.max(linesA.length, linesB.length);
  for (let i = 0; i < max; i++) {
    if ((linesA[i] || "") !== (linesB[i] || "")) {
      diffs.push(`Line ${i + 1}:\n- ${linesA[i] || "(empty)"}\n+ ${linesB[i] || "(empty)"}`);
    }
  }
  const box = document.getElementById("compareResult");
  if (box) {
    box.classList.remove("hidden");
    box.textContent = diffs.length ? diffs.slice(0, 30).join("\n\n") : "Both PDFs have identical extracted text.";
  }
  e.target.value = "";
});

// Generate 50-Page Harmless Sample PDF (for offline testing of all 5 groups)
el.genSampleBtn.addEventListener("click", async () => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let i = 1; i <= 50; i++) {
    const p = doc.addPage([595.28, 841.89]);
    p.drawText(`Thermodynamics Study Notes — Chapter ${i}`, { x: 50, y: 770, size: 18, font: bold, color: rgb(0.1, 0.15, 0.25) });
    p.drawText(`Sample offline page ${i} of 50. Secret code to redact: SECRET-${1000 + i}`, { x: 50, y: 730, size: 12, font, color: rgb(0.2, 0.2, 0.2) });
    p.drawText(`Carnot efficiency depends only on reservoir temperatures T_cold and T_hot (in Kelvin).`, { x: 50, y: 700, size: 11, font, color: rgb(0.3, 0.3, 0.3) });
  }
  const form = doc.getForm();
  const field = form.createTextField("student_name");
  field.setText("R. Sharma");
  field.addToPage(doc.getPage(0), { x: 50, y: 640, width: 200, height: 24 });

  await loadPdfBytes(await doc.save(), "notes-sem4-50p.pdf");
  setStatus("Generated harmless 50-page sample PDF (with a fillable form field on Page 1).");
});

// Navigation & Save
el.prevPageBtn.onclick = () => { if (state.currentPage > 1) { state.currentPage--; renderCurrentPage(); } };
el.nextPageBtn.onclick = () => { if (state.currentPage < state.pageCount) { state.currentPage++; renderCurrentPage(); } };
el.savePdfBtn.onclick = () => { if (state.bytes) downloadBytes(state.bytes, state.filename); };

document.querySelectorAll(".group-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".group-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeGroup = btn.dataset.group;
    state.activeTool = TOOL_GROUPS[state.activeGroup][0].id;
    renderToolStrip();
  });
});

renderToolStrip();
