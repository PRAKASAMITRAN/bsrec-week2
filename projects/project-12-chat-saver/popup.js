"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const siteSubtitle = document.getElementById("siteSubtitle");
  const msgCountBadge = document.getElementById("msgCountBadge");
  const filenameInput = document.getElementById("filenameInput");
  const statMsgs = document.getElementById("statMsgs");
  const statCodes = document.getElementById("statCodes");
  const selectorBox = document.getElementById("selectorBox");
  const msgCheckboxList = document.getElementById("msgCheckboxList");
  const selAllBtn = document.getElementById("selAllBtn");
  const selNoneBtn = document.getElementById("selNoneBtn");
  const errorBox = document.getElementById("errorBox");
  const savePdfBtn = document.getElementById("savePdfBtn");
  const saveMdBtn = document.getElementById("saveMdBtn");

  let extracted = null;

  function getSelectedMessages() {
    if (!extracted) return [];
    const mode = document.querySelector('input[name="saveMode"]:checked').value;
    if (mode === "all") return extracted.messages;
    const checkedIds = new Set(
      Array.from(msgCheckboxList.querySelectorAll("input:checked")).map((cb) => cb.value)
    );
    return extracted.messages.filter((m) => checkedIds.has(m.id));
  }

  function renderMessageCheckboxes() {
    if (!extracted) return;
    msgCheckboxList.innerHTML = extracted.messages
      .map((m, idx) => {
        const snippet = m.markdown.replace(/\s+/g, " ").slice(0, 56);
        return `
          <label class="msg-check">
            <input type="checkbox" value="${m.id}" checked />
            <span><strong>#${idx + 1} ${m.role}:</strong> ${snippet}...</span>
          </label>
        `;
      })
      .join("");
  }

  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.id || !tab.url || tab.url.startsWith("chrome://")) {
      errorBox.textContent = "Open an AI chat tab (ChatGPT, Claude, or Gemini) to save messages.";
      errorBox.hidden = false;
      savePdfBtn.disabled = true;
      saveMdBtn.disabled = true;
      return;
    }

    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["parser.js"] });
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => (window.ChatSaverParser ? window.ChatSaverParser.extractChatFromDocument(document, location.href) : null)
      });
      extracted = res?.[0]?.result;
      if (!extracted || extracted.messages.length === 0) {
        errorBox.textContent = "No chat messages detected on this page yet.";
        errorBox.hidden = false;
        savePdfBtn.disabled = true;
        saveMdBtn.disabled = true;
        return;
      }

      siteSubtitle.textContent = `${extracted.siteName} · ${extracted.title}`;
      msgCountBadge.textContent = `${extracted.messages.length} msgs`;
      statMsgs.textContent = String(extracted.messages.length);
      statCodes.textContent = String(extracted.codeBlocks);
      filenameInput.value = extracted.filenameBase;
      renderMessageCheckboxes();
    } catch (err) {
      errorBox.textContent = `Could not read page: ${err.message}`;
      errorBox.hidden = false;
      savePdfBtn.disabled = true;
      saveMdBtn.disabled = true;
    }
  });

  document.querySelectorAll('input[name="saveMode"]').forEach((r) => {
    r.addEventListener("change", () => {
      selectorBox.hidden = r.value !== "selected";
    });
  });

  selAllBtn.addEventListener("click", () => {
    msgCheckboxList.querySelectorAll("input").forEach((cb) => { cb.checked = true; });
  });
  selNoneBtn.addEventListener("click", () => {
    msgCheckboxList.querySelectorAll("input").forEach((cb) => { cb.checked = false; });
  });

  saveMdBtn.addEventListener("click", () => {
    const msgs = getSelectedMessages();
    if (msgs.length === 0) return;
    const base = (filenameInput.value.trim() || "ai-chat").replace(/\.md$/i, "");
    const title = extracted.title || base;
    const body = msgs.map((m) => `## ${m.role}\n\n${m.markdown}`).join("\n\n---\n\n");
    const md = `# ${title}\n\n${body}\n`;

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}.md`;
    a.click();
    URL.revokeObjectURL(url);
  });

  savePdfBtn.addEventListener("click", () => {
    const msgs = getSelectedMessages();
    if (msgs.length === 0) return;
    const payload = {
      title: extracted.title || filenameInput.value.trim() || "AI Chat",
      siteName: extracted.siteName,
      savedAt: new Date().toLocaleString(),
      messages: msgs.map((m) => ({ role: m.role, html: m.html }))
    };
    const encoded = encodeURIComponent(JSON.stringify(payload));
    chrome.tabs.create({ url: `${chrome.runtime.getURL("print.html")}#${encoded}` });
  });
});
