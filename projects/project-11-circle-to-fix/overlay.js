(() => {
  "use strict";

  function buildElementSelector(el) {
    if (!el || !el.tagName) return "unknown";
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : "";
    const cls = typeof el.className === "string" && el.className.trim()
      ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
      : "";
    const parent = el.parentElement && el.parentElement.tagName
      ? `${el.parentElement.tagName.toLowerCase()}${el.parentElement.className && typeof el.parentElement.className === "string" ? "." + el.parentElement.className.trim().split(/\s+/)[0] : ""}`
      : "";
    const selfSel = `${tag}${id}${cls}`;
    return parent ? `${selfSel} in ${parent}` : selfSel;
  }

  function formatAgentPrompt({ selector, note, outerHtml, url, viewport }) {
    const cleanNote = String(note || "").trim() || "Fix layout/visual issue on this element.";
    return [
      `Fix ${selector}: ${cleanNote}`,
      "",
      `Page: ${url}`,
      `Viewport: ${viewport}`,
      "Element HTML:",
      outerHtml
    ].join("\n");
  }

  if (typeof document !== "undefined" && typeof chrome !== "undefined" && chrome.runtime) {
    // Toggle off if already open
    const existing = document.getElementById("ctf-overlay-root");
    if (existing) {
      existing.remove();
      return;
    }

    const root = document.createElement("div");
    root.id = "ctf-overlay-root";

    const canvas = document.createElement("canvas");
    canvas.id = "ctf-draw-canvas";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const toolbar = document.createElement("div");
    toolbar.id = "ctf-toolbar";
    toolbar.innerHTML = `
      <span style="padding:0 6px;font-weight:700;">Circle to Fix</span>
      <button class="ctf-tool-btn active" data-shape="circle" type="button">◯ Circle</button>
      <button class="ctf-tool-btn" data-shape="box" type="button">▭ Box</button>
      <button class="ctf-tool-btn" data-shape="arrow" type="button">↗ Arrow</button>
      <button class="ctf-tool-close" id="ctf-cancel-btn" type="button">Esc</button>
    `;

    root.appendChild(canvas);
    root.appendChild(toolbar);
    document.body.appendChild(root);

    const ctx = canvas.getContext("2d");
    let shape = "circle";
    let drawing = false;
    let startX = 0;
    let startY = 0;
    let curX = 0;
    let curY = 0;
    let points = [];

    toolbar.querySelectorAll(".ctf-tool-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        shape = btn.dataset.shape;
        toolbar.querySelectorAll(".ctf-tool-btn").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    const cleanup = () => root.remove();
    document.getElementById("ctf-cancel-btn").addEventListener("click", cleanup);
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        window.removeEventListener("keydown", onKeyDown);
        cleanup();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    function drawCurrentShape() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (shape === "circle") {
        const cx = (startX + curX) / 2;
        const cy = (startY + curY) / 2;
        const rx = Math.max(8, Math.abs(curX - startX) / 2);
        const ry = Math.max(8, Math.abs(curY - startY) / 2);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape === "box") {
        ctx.strokeRect(
          Math.min(startX, curX),
          Math.min(startY, curY),
          Math.abs(curX - startX),
          Math.abs(curY - startY)
        );
      } else if (shape === "arrow") {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        const angle = Math.atan2(curY - startY, curX - startX);
        const head = 16;
        ctx.beginPath();
        ctx.moveTo(curX, curY);
        ctx.lineTo(curX - head * Math.cos(angle - Math.PI / 6), curY - head * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(curX, curY);
        ctx.lineTo(curX - head * Math.cos(angle + Math.PI / 6), curY - head * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      const oldCard = document.getElementById("ctf-prompt-card");
      if (oldCard) oldCard.remove();
      drawing = true;
      startX = e.clientX;
      startY = e.clientY;
      curX = e.clientX;
      curY = e.clientY;
      points = [[startX, startY]];
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      curX = e.clientX;
      curY = e.clientY;
      points.push([curX, curY]);
      drawCurrentShape();
    });

    canvas.addEventListener("pointerup", () => {
      if (!drawing) return;
      drawing = false;
      drawCurrentShape();

      const targetX = shape === "arrow" ? curX : (startX + curX) / 2;
      const targetY = shape === "arrow" ? curY : (startY + curY) / 2;

      // Hide overlay briefly to inspect the real page element underneath
      root.style.display = "none";
      const targetEl = document.elementFromPoint(targetX, targetY) || document.body;
      const selector = buildElementSelector(targetEl);
      const outerHtml = (targetEl.outerHTML || "").slice(0, 420);
      root.style.display = "block";

      // Hide toolbar during screenshot so only the red annotation + page are captured
      toolbar.style.display = "none";
      requestAnimationFrame(() => {
        chrome.runtime.sendMessage({ type: "CTF_CAPTURE_VISIBLE" }, (resp) => {
          toolbar.style.display = "flex";
          showPromptCard({
            selector,
            outerHtml,
            screenshotUrl: resp?.ok ? resp.dataUrl : null
          });
        });
      });
    });

    function showPromptCard({ selector, outerHtml, screenshotUrl }) {
      const oldCard = document.getElementById("ctf-prompt-card");
      if (oldCard) oldCard.remove();

      const card = document.createElement("div");
      card.id = "ctf-prompt-card";
      const viewport = `${window.innerWidth}x${window.innerHeight}`;

      card.innerHTML = `
        <div class="ctf-card-head">
          <span>Prompt Ready</span>
          <button id="ctf-close-card" class="ctf-tool-close" type="button">✕</button>
        </div>
        <div class="ctf-el-badge" id="ctf-el-badge"></div>
        ${screenshotUrl ? `<img id="ctf-shot-thumb" alt="Annotated screenshot" />` : ""}
        <input id="ctf-note-input" type="text" placeholder="Describe what is wrong (e.g. text overflows on phone)" />
        <pre id="ctf-prompt-preview"></pre>
        <div class="ctf-card-actions">
          <button id="ctf-copy-btn" class="ctf-btn-copy" type="button">Copy Prompt</button>
          ${screenshotUrl ? `<button id="ctf-dl-shot-btn" class="ctf-btn-sec" type="button">Save PNG</button>` : ""}
        </div>
      `;

      root.appendChild(card);
      document.getElementById("ctf-el-badge").textContent = selector;
      if (screenshotUrl) {
        document.getElementById("ctf-shot-thumb").src = screenshotUrl;
      }

      const noteInput = document.getElementById("ctf-note-input");
      const previewEl = document.getElementById("ctf-prompt-preview");
      const updatePreview = () => {
        previewEl.textContent = formatAgentPrompt({
          selector,
          note: noteInput.value,
          outerHtml,
          url: location.href,
          viewport
        });
      };

      noteInput.addEventListener("input", updatePreview);
      updatePreview();
      noteInput.focus();

      document.getElementById("ctf-close-card").addEventListener("click", cleanup);
      document.getElementById("ctf-copy-btn").addEventListener("click", async () => {
        const text = previewEl.textContent;
        await navigator.clipboard.writeText(text);
        const btn = document.getElementById("ctf-copy-btn");
        btn.textContent = "Prompt copied ✓";
        setTimeout(() => { btn.textContent = "Copy Prompt"; }, 1800);
      });

      document.getElementById("ctf-dl-shot-btn")?.addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = screenshotUrl;
        a.download = `circle-to-fix-${Date.now()}.png`;
        a.click();
      });
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { buildElementSelector, formatAgentPrompt };
  }
})();
