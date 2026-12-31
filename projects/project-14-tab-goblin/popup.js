"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const { getGoblinMood, formatIdleAge, isOnKeepList, sortTabsByIgnored } = window.TabGoblinLogic;

  const openCountText = document.getElementById("openCountText");
  const moodSubText = document.getElementById("moodSubText");
  const goblinAvatar = document.getElementById("goblinAvatar");
  const saveSessionBtn = document.getElementById("saveSessionBtn");
  const feedGoblinBtn = document.getElementById("feedGoblinBtn");
  const statusToast = document.getElementById("statusToast");
  const tabsList = document.getElementById("tabsList");
  const keepForm = document.getElementById("keepForm");
  const keepInput = document.getElementById("keepInput");
  const keepChips = document.getElementById("keepChips");
  const sessionCount = document.getElementById("sessionCount");
  const sessionsList = document.getElementById("sessionsList");

  let keepList = [];
  let savedSessions = [];

  function showToast(msg) {
    statusToast.textContent = msg;
    statusToast.hidden = false;
    setTimeout(() => { statusToast.hidden = true; }, 2200);
  }

  async function hasDirtyForm(tab) {
    if (!tab?.id || tab.discarded || !tab.url || !tab.url.startsWith("http")) return false;
    try {
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const inputs = document.querySelectorAll("input:not([type='hidden']):not([type='submit']):not([type='button']), textarea");
          for (const el of inputs) {
            if (el.value && el.value.trim().length > 0 && el.value !== el.defaultValue) {
              return true;
            }
          }
          return false;
        }
      });
      return Boolean(res?.[0]?.result);
    } catch (_) {
      return false;
    }
  }

  function renderKeepList() {
    keepChips.innerHTML = "";
    if (keepList.length === 0) {
      keepChips.innerHTML = `<span class="hint">No protected patterns yet.</span>`;
      return;
    }
    keepList.forEach((pat) => {
      const chip = document.createElement("span");
      chip.className = "keep-chip";
      chip.textContent = pat;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.textContent = "×";
      rm.addEventListener("click", () => {
        keepList = keepList.filter((p) => p !== pat);
        chrome.storage.local.set({ keepList }, renderAll);
      });
      chip.appendChild(rm);
      keepChips.appendChild(chip);
    });
  }

  function renderSessions() {
    sessionCount.textContent = String(savedSessions.length);
    sessionsList.innerHTML = "";
    if (savedSessions.length === 0) {
      sessionsList.innerHTML = `<span class="hint">No saved sessions yet.</span>`;
      return;
    }
    savedSessions.forEach((sess) => {
      const row = document.createElement("div");
      row.className = "session-row";
      row.innerHTML = `<span><strong>${sess.name}</strong> (${sess.tabs.length} tabs)</span>`;
      const acts = document.createElement("div");
      acts.style.display = "flex";
      acts.style.gap = "5px";

      const restoreBtn = document.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.className = "mini-btn";
      restoreBtn.textContent = "Restore";
      restoreBtn.addEventListener("click", () => {
        sess.tabs.forEach((t) => {
          if (t.url && t.url.startsWith("http")) {
            chrome.tabs.create({ url: t.url, active: false });
          }
        });
        showToast(`Restored ${sess.tabs.length} tabs!`);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "mini-btn";
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        savedSessions = savedSessions.filter((s) => s.id !== sess.id);
        chrome.storage.local.set({ savedSessions }, renderSessions);
      });

      acts.appendChild(restoreBtn);
      acts.appendChild(delBtn);
      row.appendChild(acts);
      sessionsList.appendChild(row);
    });
  }

  function renderTabs() {
    chrome.tabs.query({}, (rawTabs) => {
      const sorted = sortTabsByIgnored(rawTabs);
      const openCount = sorted.length;
      const asleepCount = sorted.filter((t) => t.discarded).length;
      const mood = getGoblinMood(openCount, asleepCount);

      openCountText.textContent = `${openCount} tab${openCount === 1 ? "" : "s"} open`;
      moodSubText.textContent = `${asleepCount} asleep · ${mood.label}`;
      goblinAvatar.textContent = mood.face;
      goblinAvatar.style.background = mood.color;

      tabsList.innerHTML = "";
      const frag = document.createDocumentFragment();
      const now = Date.now();

      for (const tab of sorted) {
        const protectedKeep = tab.pinned || isOnKeepList(tab.url, keepList);
        const row = document.createElement("div");
        row.className = `tab-row ${tab.discarded ? "asleep" : ""}`;

        const titleBtn = document.createElement("button");
        titleBtn.type = "button";
        titleBtn.className = "tab-title-btn";
        titleBtn.innerHTML = `
          <span class="tab-title-text">${tab.title || tab.url || "Tab"}</span>
          <span class="tab-age">${tab.discarded ? "Asleep · " : ""}${formatIdleAge(tab.lastAccessed, now)}</span>
        `;
        titleBtn.addEventListener("click", () => {
          chrome.tabs.update(tab.id, { active: true });
          chrome.windows.update(tab.windowId, { focused: true });
        });

        row.appendChild(titleBtn);

        if (protectedKeep) {
          const keepTag = document.createElement("span");
          keepTag.className = "tag-keep";
          keepTag.textContent = "Keep";
          row.appendChild(keepTag);
        } else if (!tab.active && !tab.discarded && tab.url?.startsWith("http")) {
          const keepQuick = document.createElement("button");
          keepQuick.type = "button";
          keepQuick.className = "mini-btn";
          keepQuick.textContent = "Keep";
          keepQuick.addEventListener("click", () => {
            try {
              const host = new URL(tab.url).hostname;
              if (!keepList.includes(host)) {
                keepList.push(host);
                chrome.storage.local.set({ keepList }, renderAll);
              }
            } catch (_) {}
          });

          const sleepBtn = document.createElement("button");
          sleepBtn.type = "button";
          sleepBtn.className = "mini-btn";
          sleepBtn.textContent = "Sleep";
          sleepBtn.addEventListener("click", async () => {
            if (await hasDirtyForm(tab)) {
              showToast("Skipped: half-filled form detected!");
              return;
            }
            chrome.tabs.discard(tab.id, () => renderTabs());
          });

          row.appendChild(keepQuick);
          row.appendChild(sleepBtn);
        }

        frag.appendChild(row);
      }

      tabsList.appendChild(frag);
    });
  }

  function renderAll() {
    renderKeepList();
    renderSessions();
    renderTabs();
  }

  keepForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = keepInput.value.trim();
    if (!val) return;
    if (!keepList.includes(val)) {
      keepList.push(val);
      chrome.storage.local.set({ keepList }, renderAll);
    }
    keepInput.value = "";
  });

  saveSessionBtn.addEventListener("click", () => {
    chrome.tabs.query({}, (tabs) => {
      const httpTabs = tabs
        .filter((t) => t.url && t.url.startsWith("http"))
        .map((t) => ({ title: t.title || t.url, url: t.url }));
      if (httpTabs.length === 0) return;
      const newSess = {
        id: `sess_${Date.now()}`,
        name: new Date().toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
        tabs: httpTabs
      };
      savedSessions.unshift(newSess);
      chrome.storage.local.set({ savedSessions }, () => {
        showToast(`Saved ${httpTabs.length} tabs!`);
        renderSessions();
      });
    });
  });

  feedGoblinBtn.addEventListener("click", () => {
    chrome.tabs.query({}, async (tabs) => {
      let slept = 0;
      let skippedForms = 0;
      for (const tab of tabs) {
        if (tab.active || tab.pinned || tab.audible || tab.discarded) continue;
        if (!tab.url || !tab.url.startsWith("http")) continue;
        if (isOnKeepList(tab.url, keepList)) continue;
        if (await hasDirtyForm(tab)) {
          skippedForms += 1;
          continue;
        }
        await new Promise((resolve) => chrome.tabs.discard(tab.id, resolve));
        slept += 1;
      }
      showToast(
        skippedForms > 0
          ? `Goblin ate ${slept} tabs (kept ${skippedForms} form safe)!`
          : `Goblin put ${slept} ignored tabs to sleep!`
      );
      renderTabs();
    });
  });

  chrome.storage.local.get(["keepList", "savedSessions"], (data) => {
    keepList = Array.isArray(data.keepList) ? data.keepList : [];
    savedSessions = Array.isArray(data.savedSessions) ? data.savedSessions : [];
    renderAll();
  });
});
