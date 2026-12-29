"use strict";

document.getElementById("startDrawBtn").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]?.id) return;
    chrome.runtime.sendMessage({ type: "CTF_START_FROM_POPUP", tabId: tabs[0].id }, () => {
      window.close();
    });
  });
});
