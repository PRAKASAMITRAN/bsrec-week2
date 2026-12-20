const BUILTIN_PRESETS = [
  {
    id: "upsc-cse-photo",
    name: "UPSC CSE — Passport Photo",
    target: "photo",
    widthCm: 3.5,
    heightCm: 4.5,
    dpi: 300,
    minKb: 20,
    maxKb: 300,
    note: "UPSC CSE / NDA Notice (20–300 KB, min 350×350 px)"
  },
  {
    id: "ssc-cgl-photo",
    name: "SSC CGL — Photo",
    target: "photo",
    widthCm: 3.5,
    heightCm: 4.5,
    dpi: 300,
    minKb: 20,
    maxKb: 50,
    note: "SSC Notice (3.5×4.5 cm, 20–50 KB)"
  },
  {
    id: "neet-ug-photo",
    name: "NTA NEET UG — Passport Photo",
    target: "photo",
    widthCm: 3.5,
    heightCm: 4.5,
    dpi: 250,
    minKb: 10,
    maxKb: 200,
    note: "NTA NEET Information Bulletin (10–200 KB)"
  },
  {
    id: "ssc-signature",
    name: "SSC / UPSC — Signature",
    target: "signature",
    widthCm: 4.0,
    heightCm: 2.0,
    dpi: 200,
    minKb: 10,
    maxKb: 20,
    note: "SSC Signature Standard (4.0×2.0 cm, 10–20 KB)"
  }
];

const STORAGE_KEY = "form_photo_fixer_custom_presets_v1";

const state = {
  mode: "photo", // "photo" | "signature"
  presets: [],
  selectedPresetId: "ssc-cgl-photo",
  images: { photo: null, signature: null },
  transforms: {
    photo: { x: 0, y: 0, zoom: 1, rotate: 0 },
    signature: { x: 0, y: 0, zoom: 1, rotate: 0 }
  },
  outputBlobs: { photo: null, signature: null },
  dragging: false,
  dragStart: { x: 0, y: 0 }
};

const el = {
  presetSelect: document.getElementById("presetSelect"),
  tabPhoto: document.getElementById("tabPhoto"),
  tabSignature: document.getElementById("tabSignature"),
  photoInput: document.getElementById("photoInput"),
  sigInput: document.getElementById("sigInput"),
  photoFileName: document.getElementById("photoFileName"),
  sigFileName: document.getElementById("sigFileName"),
  specPhysical: document.getElementById("specPhysical"),
  specPixels: document.getElementById("specPixels"),
  specLimit: document.getElementById("specLimit"),
  zoomRange: document.getElementById("zoomRange"),
  zoomVal: document.getElementById("zoomVal"),
  rotateRange: document.getElementById("rotateRange"),
  rotateVal: document.getElementById("rotateVal"),
  toggleFaceGuide: document.getElementById("toggleFaceGuide"),
  toggleWhiteBg: document.getElementById("toggleWhiteBg"),
  kbText: document.getElementById("kbText"),
  kbProgress: document.getElementById("kbProgress"),
  kbStatus: document.getElementById("kbStatus"),
  loadSampleBtn: document.getElementById("loadSampleBtn"),
  downloadBtn: document.getElementById("downloadBtn"),
  resetCropBtn: document.getElementById("resetCropBtn"),
  cropStage: document.getElementById("cropStage"),
  cropCanvas: document.getElementById("cropCanvas"),
  faceGuideOverlay: document.getElementById("faceGuideOverlay"),
  sigGuideOverlay: document.getElementById("sigGuideOverlay"),
  stageTitle: document.getElementById("stageTitle"),
  outputMeta: document.getElementById("outputMeta"),
  outputPreviewImg: document.getElementById("outputPreviewImg"),
  openCustomPresetBtn: document.getElementById("openCustomPresetBtn"),
  customPresetModal: document.getElementById("customPresetModal"),
  customPresetForm: document.getElementById("customPresetForm"),
  cancelCustomPreset: document.getElementById("cancelCustomPreset")
};

function cmToPx(cm, dpi) {
  return Math.max(40, Math.round((cm / 2.54) * dpi));
}

function loadPresets() {
  let custom = [];
  try {
    custom = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    custom = [];
  }
  state.presets = [...BUILTIN_PRESETS, ...custom];
  renderPresetSelect();
}

function renderPresetSelect() {
  el.presetSelect.innerHTML = "";
  for (const p of state.presets) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.name} (${p.widthCm}×${p.heightCm} cm, ≤${p.maxKb} KB)`;
    el.presetSelect.appendChild(opt);
  }
  el.presetSelect.value = state.selectedPresetId;
  updateSpecCard();
}

function getActivePreset() {
  return state.presets.find((p) => p.id === state.selectedPresetId) || state.presets[0];
}

function updateSpecCard() {
  const preset = getActivePreset();
  const wPx = cmToPx(preset.widthCm, preset.dpi);
  const hPx = cmToPx(preset.heightCm, preset.dpi);
  el.specPhysical.textContent = `${preset.widthCm} × ${preset.heightCm} cm`;
  el.specPixels.textContent = `${wPx} × ${hPx} px (${preset.dpi} DPI)`;
  el.specLimit.textContent = preset.minKb
    ? `${preset.minKb} – ${preset.maxKb} KB`
    : `≤ ${preset.maxKb} KB`;
}

function switchMode(mode) {
  state.mode = mode;
  el.tabPhoto.classList.toggle("active", mode === "photo");
  el.tabSignature.classList.toggle("active", mode === "signature");
  el.downloadBtn.textContent = mode === "photo" ? "Download Photo" : "Download Signature";
  el.stageTitle.textContent =
    mode === "photo"
      ? "Photo Cropper (drag image to position inside face guide)"
      : "Signature Cropper (drag signature inside box)";

  // Auto-pick a matching preset if current preset targets the other mode
  const current = getActivePreset();
  if (current.target !== mode) {
    const match = state.presets.find((p) => p.target === mode);
    if (match) {
      state.selectedPresetId = match.id;
      el.presetSelect.value = match.id;
      updateSpecCard();
    }
  }

  const t = state.transforms[mode];
  el.zoomRange.value = t.zoom;
  el.zoomVal.textContent = `${Number(t.zoom).toFixed(2)}×`;
  el.rotateRange.value = t.rotate;
  el.rotateVal.textContent = `${t.rotate}°`;
  updateGuides();
  renderAndCompress();
}

function updateGuides() {
  const show = el.toggleFaceGuide.checked;
  el.faceGuideOverlay.classList.toggle("hidden", !show || state.mode !== "photo");
  el.sigGuideOverlay.classList.toggle("hidden", !show || state.mode !== "signature");
}

function handleFileUpload(file, target) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      state.images[target] = img;
      state.transforms[target] = { x: 0, y: 0, zoom: 1, rotate: 0 };
      if (target === "photo") el.photoFileName.textContent = file.name;
      else el.sigFileName.textContent = file.name;
      switchMode(target);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function generateSampleImage(mode) {
  const c = document.createElement("canvas");
  if (mode === "photo") {
    c.width = 900;
    c.height = 1100;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 0, c.width, c.height);
    // Simple synthetic avatar (harmless sample data)
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(450, 960, 290, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#f1c27d";
    ctx.beginPath();
    ctx.ellipse(450, 440, 155, 195, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(395, 415, 16, 0, Math.PI * 2);
    ctx.arc(505, 415, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(450, 475, 45, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Subtle camera-grain texture so JPEG size behaves like a real phone photo
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = ((i * 2654435761) % 17) - 8;
      data[i] = Math.min(255, Math.max(0, data[i] + n));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
    }
    ctx.putImageData(imgData, 0, 0);
  } else {
    c.width = 800;
    c.height = 350;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(110, 220);
    ctx.bezierCurveTo(180, 90, 240, 280, 320, 160);
    ctx.bezierCurveTo(380, 80, 440, 260, 520, 175);
    ctx.bezierCurveTo(580, 130, 650, 210, 695, 190);
    ctx.stroke();
  }
  const img = new Image();
  img.onload = () => {
    state.images[mode] = img;
    state.transforms[mode] = { x: 0, y: 0, zoom: 1, rotate: 0 };
    if (mode === "photo") el.photoFileName.textContent = "sample-portrait.png";
    else el.sigFileName.textContent = "sample-signature.png";
    switchMode(mode);
  };
  img.src = c.toDataURL("image/png");
}

function drawTransformedToCanvas(canvas, img, targetW, targetH, transform, whiteBg) {
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (whiteBg) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
  } else {
    ctx.clearRect(0, 0, targetW, targetH);
  }
  if (!img) return;

  const baseScale = Math.max(targetW / img.width, targetH / img.height);
  const scale = baseScale * transform.zoom;

  ctx.save();
  ctx.translate(targetW / 2 + transform.x, targetH / 2 + transform.y);
  ctx.rotate((transform.rotate * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
  });
}

async function compressToLimit(canvas, maxKb) {
  const maxBytes = maxKb * 1024;
  let low = 0.08;
  let high = 0.96;
  let bestBlob = await canvasToBlob(canvas, low);
  let bestQuality = low;

  // Binary search for highest JPEG quality that stays <= maxBytes
  for (let i = 0; i < 9; i++) {
    const mid = (low + high) / 2;
    const blob = await canvasToBlob(canvas, mid);
    if (blob && blob.size <= maxBytes) {
      bestBlob = blob;
      bestQuality = mid;
      low = mid;
    } else {
      high = mid;
    }
  }
  return { blob: bestBlob, quality: bestQuality };
}

let renderSeq = 0;
async function renderAndCompress() {
  const seq = ++renderSeq;
  const mode = state.mode;
  const img = state.images[mode];
  const preset = getActivePreset();
  const targetW = cmToPx(preset.widthCm, preset.dpi);
  const targetH = cmToPx(preset.heightCm, preset.dpi);

  // Draw interactive preview on stage canvas
  drawTransformedToCanvas(
    el.cropCanvas,
    img,
    targetW,
    targetH,
    state.transforms[mode],
    el.toggleWhiteBg.checked || true
  );

  if (!img) {
    el.downloadBtn.disabled = true;
    el.kbText.textContent = `0 KB of ${preset.maxKb} KB limit`;
    el.kbProgress.style.width = "0%";
    el.kbStatus.textContent = "Upload an image or click 'Load Harmless Sample'.";
    el.kbStatus.className = "status-msg";
    el.outputPreviewImg.removeAttribute("src");
    return;
  }

  const { blob, quality } = await compressToLimit(el.cropCanvas, preset.maxKb);
  if (seq !== renderSeq || !blob) return;

  state.outputBlobs[mode] = blob;
  const kb = (blob.size / 1024).toFixed(1);
  const pct = Math.min(100, Math.round((blob.size / (preset.maxKb * 1024)) * 100));

  el.kbText.textContent = `${kb} KB of ${preset.maxKb} KB limit`;
  el.kbProgress.style.width = `${pct}%`;

  const underMax = blob.size <= preset.maxKb * 1024;
  const aboveMin = !preset.minKb || blob.size >= preset.minKb * 1024;

  if (underMax && aboveMin) {
    el.kbProgress.className = "progress-fill ok";
    el.kbStatus.className = "status-msg ok";
    el.kbStatus.textContent = `✓ Ready to upload (${kb} KB, JPEG ${Math.round(quality * 100)}%)`;
  } else if (!underMax) {
    el.kbProgress.className = "progress-fill over";
    el.kbStatus.className = "status-msg over";
    el.kbStatus.textContent = `Exceeds ${preset.maxKb} KB even at minimum quality. Try a smaller preset or DPI.`;
  } else {
    el.kbProgress.className = "progress-fill";
    el.kbStatus.className = "status-msg warn";
    el.kbStatus.textContent = `Under ${preset.minKb} KB minimum (${kb} KB). Increase zoom or DPI.`;
  }

  el.outputMeta.textContent = `${targetW}×${targetH} px · ${kb} KB · Quality ${Math.round(quality * 100)}%`;
  const url = URL.createObjectURL(blob);
  el.outputPreviewImg.onload = () => URL.revokeObjectURL(url);
  el.outputPreviewImg.src = url;
  el.downloadBtn.disabled = false;
}

// Event listeners
el.presetSelect.addEventListener("change", () => {
  state.selectedPresetId = el.presetSelect.value;
  const p = getActivePreset();
  updateSpecCard();
  if (p.target !== state.mode) switchMode(p.target);
  else renderAndCompress();
});

el.tabPhoto.addEventListener("click", () => switchMode("photo"));
el.tabSignature.addEventListener("click", () => switchMode("signature"));

el.photoInput.addEventListener("change", (e) => handleFileUpload(e.target.files[0], "photo"));
el.sigInput.addEventListener("change", (e) => handleFileUpload(e.target.files[0], "signature"));

el.zoomRange.addEventListener("input", () => {
  const z = Number(el.zoomRange.value);
  state.transforms[state.mode].zoom = z;
  el.zoomVal.textContent = `${z.toFixed(2)}×`;
  renderAndCompress();
});

el.rotateRange.addEventListener("input", () => {
  const r = Number(el.rotateRange.value);
  state.transforms[state.mode].rotate = r;
  el.rotateVal.textContent = `${r}°`;
  renderAndCompress();
});

el.toggleFaceGuide.addEventListener("change", updateGuides);
el.toggleWhiteBg.addEventListener("change", renderAndCompress);

el.resetCropBtn.addEventListener("click", () => {
  state.transforms[state.mode] = { x: 0, y: 0, zoom: 1, rotate: 0 };
  el.zoomRange.value = 1;
  el.zoomVal.textContent = "1.00×";
  el.rotateRange.value = 0;
  el.rotateVal.textContent = "0°";
  renderAndCompress();
});

el.loadSampleBtn.addEventListener("click", () => generateSampleImage(state.mode));

el.downloadBtn.addEventListener("click", () => {
  const blob = state.outputBlobs[state.mode];
  if (!blob) return;
  const preset = getActivePreset();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${preset.id}-${state.mode}.jpg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// Drag to pan inside crop stage
el.cropStage.addEventListener("pointerdown", (e) => {
  if (!state.images[state.mode]) return;
  state.dragging = true;
  state.dragStart = { x: e.clientX, y: e.clientY };
  el.cropStage.setPointerCapture(e.pointerId);
});

el.cropStage.addEventListener("pointermove", (e) => {
  if (!state.dragging) return;
  const dx = e.clientX - state.dragStart.x;
  const dy = e.clientY - state.dragStart.y;
  state.dragStart = { x: e.clientX, y: e.clientY };
  state.transforms[state.mode].x += dx;
  state.transforms[state.mode].y += dy;
  renderAndCompress();
});

el.cropStage.addEventListener("pointerup", () => {
  state.dragging = false;
});

// Custom preset modal
el.openCustomPresetBtn.addEventListener("click", () => el.customPresetModal.showModal());
el.cancelCustomPreset.addEventListener("click", () => el.customPresetModal.close());

el.customPresetForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("cpName").value.trim();
  const target = document.getElementById("cpTarget").value;
  const widthCm = Number(document.getElementById("cpWidthCm").value);
  const heightCm = Number(document.getElementById("cpHeightCm").value);
  const dpi = Number(document.getElementById("cpDpi").value);
  const maxKb = Number(document.getElementById("cpMaxKb").value);

  const id = `custom-${Date.now()}`;
  const customPreset = { id, name, target, widthCm, heightCm, dpi, minKb: 0, maxKb };
  let existing = [];
  try {
    existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    existing = [];
  }
  existing.push(customPreset);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

  state.selectedPresetId = id;
  loadPresets();
  switchMode(target);
  el.customPresetModal.close();
  el.customPresetForm.reset();
});

// Boot
loadPresets();
updateGuides();
renderAndCompress();
