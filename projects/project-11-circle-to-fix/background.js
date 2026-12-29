"use strict";

async function startDrawingOnTab(tabId) {
  if (!tabId) return;
  try {
    await chrome.scripting.insertCSS({ target: { tabId }, files: ["overlay.css"] });
    await chrome.scripting.executeScript({ target: { tabId }, files: ["overlay.js"] });
  } catch (err) {
    console.warn("Circle to Fix cannot run on this page:", err);
  }
}

chrome.commands.onCommand.addListener((command) => {
  if (command === "start-drawing") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) startDrawingOnTab(tabs[0].id);
    });
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "CTF_START_FROM_POPUP" && msg.tabId) {
    startDrawingOnTab(msg.tabId).then(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg?.type === "CTF_CAPTURE_VISIBLE") {
    const winId = sender.tab ? sender.tab.windowId : null;
    chrome.tabs.captureVisibleTab(winId, { format: "png" }, (dataUrl) => {
      if (chrome.runtime.lastError) {
        sendResponse({ ok: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ ok: true, dataUrl });
      }
    });
    return true;
  }
});
