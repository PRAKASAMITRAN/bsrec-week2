const STORAGE_KEY = "scribbly_notes_state_v1";
const LINES_PER_PAGE = 27;
const LINE_WIDTH_PX = 640; // Available width inside 794px page after 94px left + 46px right padding

const SAMPLE_TITLE = "Thermodynamics — Quick Revision";
const SAMPLE_DATE = "21 Dec 2026";
const SAMPLE_TEXT = `1. Zeroth Law & Temperature
If system A is in thermal equilibrium with B, and B is in thermal equilibrium with C, then A and C are in thermal equilibrium with each other.
Temperature is the intensive property that determines thermal equilibrium.

2. First Law of Thermodynamics
Energy can neither be created nor destroyed; it only changes form.
Equation: dQ = dU + dW
For an ideal gas, internal energy U depends only on absolute temperature T.
- Isothermal process (T constant): dU = 0, so dQ = dW = nRT ln(V2/V1).
- Adiabatic process (dQ = 0): PV^gamma = constant, and dW = -dU.
- Isochoric process (V constant): dW = 0, so dQ = n Cv dT.
- Isobaric process (P constant): dQ = n Cp dT, and Mayer's relation Cp - Cv = R.

3. Second Law & Carnot Cycle
Kelvin-Planck statement: It is impossible to construct a cyclic engine that converts all absorbed heat into work without rejecting some heat to a sink.
Clausius statement: Heat cannot spontaneously flow from a colder body to a hotter body without external work.

Carnot Engine Efficiency:
eta = 1 - (T_cold / T_hot)
Notice that efficiency depends ONLY on the source and sink temperatures (in Kelvin), not on the working substance!
No real or ideal engine operating between two fixed temperatures can exceed Carnot efficiency.

4. Entropy (S)
For a reversible process: dS = dQ_rev / T.
In any irreversible (real) process, total entropy of the universe increases: dS_univ > 0.
For an adiabatic reversible (isentropic) process, dS = 0.

5. Key Formulas to Remember
- RMS speed of gas molecules: v_rms = sqrt(3RT / M)
- Degrees of freedom (f): monatomic = 3, diatomic = 5, polyatomic = 6.
- Specific heat ratio: gamma = 1 + (2 / f).
- Work done in polytropic process (PV^n = C): W = (P1V1 - P2V2) / (n - 1).

6. Quick Numerical Checklist
Always convert Celsius to Kelvin (+ 273.15) before plugging into Carnot efficiency or ideal gas ratios!
Check units of R: 8.314 J/(mol*K) vs 0.0821 L*atm/(mol*K).
Keep pressure in Pascals and volume in m^3 when computing work in Joules.

7. Practice Questions to Revisit
Q1: Why does a gas cool down during adiabatic expansion?
Because the gas performs positive external work at the expense of its own internal energy, lowering temperature.
Q2: What happens to entropy when ice melts at 0 deg C?
Heat is absorbed reversibly at constant temperature, so dS = mL / T > 0 (disorder increases).
Q3: Compare isothermal and adiabatic slopes on a P-V diagram.
Adiabatic curve is steeper by a factor of gamma (since slope_adiabatic = gamma * slope_isothermal).`;

const el = {
  fontSelect: document.getElementById("fontSelect"),
  inkSelect: document.getElementById("inkSelect"),
  paperSelect: document.getElementById("paperSelect"),
  variationRange: document.getElementById("variationRange"),
  variationVal: document.getElementById("variationVal"),
  noteTitle: document.getElementById("noteTitle"),
  noteDate: document.getElementById("noteDate"),
  noteInput: document.getElementById("noteInput"),
  pageCountBadge: document.getElementById("pageCountBadge"),
  pagesContainer: document.getElementById("pagesContainer"),
  loadSampleBtn: document.getElementById("loadSampleBtn"),
  saveImagesBtn: document.getElementById("saveImagesBtn"),
  exportPdfBtn: document.getElementById("exportPdfBtn")
};

let state = loadState();
const measureCanvas = document.createElement("canvas");
const measureCtx = measureCanvas.getContext("2d");

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    font: "InkFree",
    ink: "#1d4ed8",
    paper: "ruled",
    variation: 70,
    title: SAMPLE_TITLE,
    date: SAMPLE_DATE,
    text: SAMPLE_TEXT
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

// Deterministic pseudo-random [-1, 1] from integer seed
function seededRand(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function wrapLines(text, fontFamily) {
  measureCtx.font = `21px "${fontFamily}", cursive, sans-serif`;
  const paragraphs = text.split("\n");
  const lines = [];

  for (const para of paragraphs) {
    if (para.trim() === "") {
      lines.push([]);
      continue;
    }
    const words = para.split(/\s+/);
    let current = [];
    let currentWidth = 0;
    const spaceW = measureCtx.measureText(" ").width + 2;

    for (const word of words) {
      const wWidth = measureCtx.measureText(word).width + 1.5;
      if (current.length > 0 && currentWidth + spaceW + wWidth > LINE_WIDTH_PX) {
        lines.push(current);
        current = [word];
        currentWidth = wWidth;
      } else {
        if (current.length > 0) currentWidth += spaceW;
        current.push(word);
        currentWidth += wWidth;
      }
    }
    if (current.length > 0) lines.push(current);
  }
  return lines;
}

function paginateLines(lines) {
  const pages = [];
  for (let i = 0; i < lines.length; i += LINES_PER_PAGE) {
    pages.push(lines.slice(i, i + LINES_PER_PAGE));
  }
  if (pages.length === 0) pages.push([]);
  return pages;
}

function getWordJitter(lineIdx, wordIdx, intensity) {
  const s = intensity / 100;
  const base = lineIdx * 131 + wordIdx * 17 + 7;
  return {
    dy: seededRand(base) * 1.4 * s,
    rot: seededRand(base + 1) * 1.5 * s,
    scale: 1 + seededRand(base + 2) * 0.045 * s,
    opacity: 1 - Math.abs(seededRand(base + 3)) * 0.1 * s
  };
}

function renderPages() {
  const lines = wrapLines(state.text, state.font);
  const pages = paginateLines(lines);
  el.pageCountBadge.textContent = `${pages.length} ${pages.length === 1 ? "page" : "pages"}`;
  el.pagesContainer.innerHTML = "";

  pages.forEach((pageLines, pageIdx) => {
    const page = document.createElement("article");
    page.className = `notebook-page paper-${state.paper}`;
    page.style.fontFamily = `"${state.font}", cursive, sans-serif`;
    page.style.color = state.ink;

    const header = document.createElement("div");
    header.className = "page-header";
    header.innerHTML = `
      <span>${escapeHtml(pageIdx === 0 ? state.title : `${state.title} (cont.)`)}</span>
      <span class="page-date">${escapeHtml(state.date)}</span>
    `;
    page.appendChild(header);

    const linesWrap = document.createElement("div");
    linesWrap.className = "page-lines";

    pageLines.forEach((words, localLineIdx) => {
      const globalLineIdx = pageIdx * LINES_PER_PAGE + localLineIdx;
      const lineDiv = document.createElement("div");
      lineDiv.className = "nb-line";
      const lineOffset = seededRand(globalLineIdx * 37 + 3) * 1.8 * (state.variation / 100);
      lineDiv.style.paddingLeft = `${Math.max(0, lineOffset + 2)}px`;

      words.forEach((word, wIdx) => {
        const span = document.createElement("span");
        span.className = "nb-word";
        const j = getWordJitter(globalLineIdx, wIdx, state.variation);
        span.style.transform = `translateY(${j.dy.toFixed(2)}px) rotate(${j.rot.toFixed(2)}deg) scale(${j.scale.toFixed(3)})`;
        span.style.opacity = j.opacity.toFixed(2);
        span.textContent = wIdx < words.length - 1 ? `${word} ` : word;
        lineDiv.appendChild(span);
      });

      linesWrap.appendChild(lineDiv);
    });

    page.appendChild(linesWrap);

    const footer = document.createElement("div");
    footer.className = "page-footer";
    footer.textContent = `Page ${pageIdx + 1} of ${pages.length}`;
    page.appendChild(footer);

    el.pagesContainer.appendChild(page);
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function drawPaperBackground(ctx, w, h, paper) {
  if (paper === "ruled") {
    ctx.fillStyle = "#fffef9";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(75, 0);
    ctx.lineTo(75, h);
    ctx.stroke();

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    for (let y = 108; y < h - 36; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (paper === "grid") {
    ctx.fillStyle = "#fdfefe";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "#fcf8ed";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#94a3b8";
    for (let x = 24; x < w; x += 24) {
      for (let y = 24; y < h; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

async function exportPagesAsPng() {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const lines = wrapLines(state.text, state.font);
  const pages = paginateLines(lines);
  const w = 794;
  const h = 1123;

  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    drawPaperBackground(ctx, w, h, state.paper);
    ctx.fillStyle = state.ink;

    // Header
    ctx.font = `700 20px "${state.font}", cursive, sans-serif`;
    ctx.fillText(pIdx === 0 ? state.title : `${state.title} (cont.)`, 94, 46);
    ctx.font = `400 15px "${state.font}", cursive, sans-serif`;
    const dateW = ctx.measureText(state.date || "").width;
    ctx.fillText(state.date || "", w - 46 - dateW, 46);

    // Lines
    const pageLines = pages[pIdx];
    pageLines.forEach((words, localIdx) => {
      const globalIdx = pIdx * LINES_PER_PAGE + localIdx;
      const baseY = 72 + (localIdx + 1) * 36 - 8;
      let cursorX = 94 + seededRand(globalIdx * 37 + 3) * 1.8 * (state.variation / 100);

      words.forEach((word, wIdx) => {
        const j = getWordJitter(globalIdx, wIdx, state.variation);
        const text = wIdx < words.length - 1 ? `${word} ` : word;
        ctx.save();
        ctx.globalAlpha = j.opacity;
        ctx.font = `${(21 * j.scale).toFixed(1)}px "${state.font}", cursive, sans-serif`;
        ctx.translate(cursorX, baseY + j.dy);
        ctx.rotate((j.rot * Math.PI) / 180);
        ctx.fillText(text, 0, 0);
        cursorX += ctx.measureText(text).width;
        ctx.restore();
      });
    });

    // Footer
    ctx.globalAlpha = 0.65;
    ctx.font = `13px "${state.font}", cursive, sans-serif`;
    const footerTxt = `Page ${pIdx + 1} of ${pages.length}`;
    ctx.fillText(footerTxt, w - 46 - ctx.measureText(footerTxt).width, h - 18);

    const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    if (blob) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `scribbly-page-${pIdx + 1}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  }
}

function bindControls() {
  el.fontSelect.value = state.font;
  el.inkSelect.value = state.ink;
  el.paperSelect.value = state.paper;
  el.variationRange.value = state.variation;
  el.variationVal.textContent = `${state.variation}%`;
  el.noteTitle.value = state.title;
  el.noteDate.value = state.date;
  el.noteInput.value = state.text;
}

el.fontSelect.addEventListener("change", () => {
  state.font = el.fontSelect.value;
  saveState();
  renderPages();
});
el.inkSelect.addEventListener("change", () => {
  state.ink = el.inkSelect.value;
  saveState();
  renderPages();
});
el.paperSelect.addEventListener("change", () => {
  state.paper = el.paperSelect.value;
  saveState();
  renderPages();
});
el.variationRange.addEventListener("input", () => {
  state.variation = Number(el.variationRange.value);
  el.variationVal.textContent = `${state.variation}%`;
  saveState();
  renderPages();
});
el.noteTitle.addEventListener("input", () => {
  state.title = el.noteTitle.value;
  saveState();
  renderPages();
});
el.noteDate.addEventListener("input", () => {
  state.date = el.noteDate.value;
  saveState();
  renderPages();
});
el.noteInput.addEventListener("input", () => {
  state.text = el.noteInput.value;
  saveState();
  renderPages();
});

el.loadSampleBtn.addEventListener("click", () => {
  state.title = SAMPLE_TITLE;
  state.date = SAMPLE_DATE;
  state.text = SAMPLE_TEXT;
  saveState();
  bindControls();
  renderPages();
});

el.saveImagesBtn.addEventListener("click", exportPagesAsPng);
el.exportPdfBtn.addEventListener("click", () => window.print());

bindControls();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(renderPages);
} else {
  renderPages();
}
