"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const detectStatus = document.getElementById("detectStatus");
  const openBoardBtn = document.getElementById("openBoardBtn");
  const clipForm = document.getElementById("clipForm");
  const fRole = document.getElementById("fRole");
  const fCompany = document.getElementById("fCompany");
  const fLink = document.getElementById("fLink");
  const fDeadline = document.getElementById("fDeadline");
  const fStage = document.getElementById("fStage");
  const savedToast = document.getElementById("savedToast");
  const boardCountText = document.getElementById("boardCountText");
  const dueSoonText = document.getElementById("dueSoonText");

  function refreshCounts() {
    chrome.storage.local.get(["jobs"], (data) => {
      const jobs = Array.isArray(data.jobs) ? data.jobs : [];
      boardCountText.textContent = `${jobs.length} application${jobs.length === 1 ? "" : "s"} tracked`;
      const now = Date.now();
      const twoDays = 2 * 24 * 60 * 60 * 1000;
      const dueSoon = jobs.filter((j) => {
        if (!j.deadline || j.stage === "Result") return false;
        const dueMs = new Date(`${j.deadline}T23:59:59`).getTime();
        return !Number.isNaN(dueMs) && dueMs >= now - 86400000 && dueMs <= now + twoDays;
      });
      if (dueSoon.length > 0) {
        dueSoonText.textContent = `${dueSoon.length} due soon`;
        dueSoonText.hidden = false;
      } else {
        dueSoonText.hidden = true;
      }
    });
  }

  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.url || tab.url.startsWith("chrome://")) {
      detectStatus.textContent = "Type job details manually below";
      return;
    }
    fLink.value = tab.url;
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["extractor.js"]
      });
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => (window.extractJobFromDocument ? window.extractJobFromDocument(document, location.href) : null)
      });
      const info = results?.[0]?.result;
      if (info) {
        if (info.role) fRole.value = info.role;
        if (info.company) fCompany.value = info.company;
        if (info.link) fLink.value = info.link;
        if (info.deadline) fDeadline.value = info.deadline;
        detectStatus.textContent = info.role ? "Pre-filled from page (all fields editable)" : "Enter or edit details below";
      }
    } catch (_) {
      detectStatus.textContent = "Type or edit job details manually";
    }
  });

  clipForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newJob = {
      id: `job_${Date.now()}`,
      role: fRole.value.trim(),
      company: fCompany.value.trim(),
      link: fLink.value.trim(),
      deadline: fDeadline.value,
      stage: fStage.value,
      notes: "",
      createdAt: Date.now()
    };
    chrome.storage.local.get(["jobs"], (data) => {
      const jobs = Array.isArray(data.jobs) ? data.jobs : [];
      jobs.unshift(newJob);
      chrome.storage.local.set({ jobs }, () => {
        savedToast.hidden = false;
        refreshCounts();
        setTimeout(() => { savedToast.hidden = true; }, 2200);
      });
    });
  });

  openBoardBtn.addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("board.html") });
  });

  refreshCounts();
});
