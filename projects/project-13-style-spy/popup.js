"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const siteNameText = document.getElementById("siteNameText");
  const copyToast = document.getElementById("copyToast");
  const errorBox = document.getElementById("errorBox");
  const colorsGrid = document.getElementById("colorsGrid");
  const fontsList = document.getElementById("fontsList");
  const kitNameInput = document.getElementById("kitNameInput");
  const saveKitBtn = document.getElementById("saveKitBtn");
  const copyCssBtn = document.getElementById("copyCssBtn");
  const savedCount = document.getElementById("savedCount");
  const savedKitsList = document.getElementById("savedKitsList");

  let activeKit = {
    name: "Sample Kit",
    colors: [
      { hex: "#6d28d9", percent: 35 },
      { hex: "#0f172a", percent: 30 },
      { hex: "#f59e0b", percent: 20 },
      { hex: "#f1f5f9", percent: 15 }
    ],
    fonts: [
      { family: "Inter", weight: "700", size: "28px", role: "heading" },
      { family: "Lora", weight: "400", size: "16px", role: "body" }
    ]
  };

  function showCopied(label) {
    copyToast.textContent = label || "Copied!";
    copyToast.hidden = false;
    setTimeout(() => { copyToast.hidden = true; }, 1600);
  }

  async function copyText(text, label) {
    await navigator.clipboard.writeText(text);
    showCopied(label);
  }

  function renderActiveKit(kit) {
    activeKit = kit;
    siteNameText.textContent = kit.siteTitle || kit.name || "Style Kit";
    if (!kitNameInput.value) {
      kitNameInput.value = kit.name || (kit.siteTitle || "").slice(0, 28);
    }

    colorsGrid.innerHTML = "";
    for (const c of kit.colors || []) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch-btn";
      btn.innerHTML = `
        <span class="swatch-color" style="background:${c.hex}"></span>
        <span class="swatch-hex">${c.hex}</span>
        <span class="swatch-pct">${c.percent}%</span>
      `;
      btn.addEventListener("click", () => copyText(c.hex, `Copied ${c.hex}`));
      colorsGrid.appendChild(btn);
    }

    fontsList.innerHTML = "";
    for (const f of kit.fonts || []) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "font-row";
      btn.innerHTML = `
        <span><strong>${f.family}</strong> · ${f.weight} · ${f.size}</span>
        <span class="font-role">${f.role}</span>
      `;
      btn.addEventListener("click", () => {
        copyText(`font-family: "${f.family}", sans-serif; font-weight: ${f.weight}; font-size: ${f.size};`, `Copied ${f.family}`);
      });
      fontsList.appendChild(btn);
    }
  }

  function renderSavedKits() {
    chrome.storage.local.get(["styleKits"], (data) => {
      const kits = Array.isArray(data.styleKits) ? data.styleKits : [];
      savedCount.textContent = String(kits.length);
      savedKitsList.innerHTML = "";
      if (kits.length === 0) {
        savedKitsList.innerHTML = `<span class="muted">No saved kits yet.</span>`;
        return;
      }
      for (const kit of kits) {
        const row = document.createElement("div");
        row.className = "saved-row";

        const loadBtn = document.createElement("button");
        loadBtn.type = "button";
        loadBtn.className = "saved-name-btn";
        loadBtn.textContent = kit.name;
        loadBtn.addEventListener("click", () => {
          kitNameInput.value = kit.name;
          renderActiveKit(kit);
        });

        const cssBtn = document.createElement("button");
        cssBtn.type = "button";
        cssBtn.className = "mini-act";
        cssBtn.textContent = "CSS";
        cssBtn.addEventListener("click", () => {
          copyText(window.StyleSpyScanner.kitToCssVariables(kit), "Copied CSS!");
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "mini-act";
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", () => {
          const next = kits.filter((k) => k.id !== kit.id);
          chrome.storage.local.set({ styleKits: next }, renderSavedKits);
        });

        row.appendChild(loadBtn);
        row.appendChild(cssBtn);
        row.appendChild(delBtn);
        savedKitsList.appendChild(row);
      }
    });
  }

  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.id || !tab.url || tab.url.startsWith("chrome://")) {
      errorBox.textContent = "Open any normal webpage to scan its colours and fonts (showing sample kit).";
      errorBox.hidden = false;
      renderActiveKit(activeKit);
      return;
    }

    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["scanner.js"] });
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => (window.StyleSpyScanner ? window.StyleSpyScanner.scanPageStyles(document, window) : null)
      });
      const scanned = res?.[0]?.result;
      if (scanned && (scanned.colors.length > 0 || scanned.fonts.length > 0)) {
        kitNameInput.value = new URL(tab.url).hostname.replace(/^www\./, "");
        renderActiveKit({ name: kitNameInput.value, ...scanned });
      } else {
        renderActiveKit(activeKit);
      }
    } catch (_) {
      renderActiveKit(activeKit);
    }
  });

  saveKitBtn.addEventListener("click", () => {
    const name = kitNameInput.value.trim() || "Untitled Kit";
    chrome.storage.local.get(["styleKits"], (data) => {
      const kits = Array.isArray(data.styleKits) ? data.styleKits : [];
      const saved = {
        id: `kit_${Date.now()}`,
        name,
        colors: activeKit.colors,
        fonts: activeKit.fonts
      };
      kits.unshift(saved);
      chrome.storage.local.set({ styleKits: kits }, () => {
        showCopied("Kit saved!");
        renderSavedKits();
      });
    });
  });

  copyCssBtn.addEventListener("click", () => {
    const css = window.StyleSpyScanner.kitToCssVariables({
      ...activeKit,
      name: kitNameInput.value.trim() || activeKit.name
    });
    copyText(css, "Copied CSS!");
  });

  renderSavedKits();
});
