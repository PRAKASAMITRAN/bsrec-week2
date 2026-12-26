"use strict";

function todayDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatTimestamp(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function extractVideoId(urlStr) {
  try {
    const u = new URL(urlStr);
    return u.pathname === "/watch" ? u.searchParams.get("v") : null;
  } catch (_) {
    return null;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const swShorts = document.getElementById("swShorts");
  const swRecs = document.getElementById("swRecs");
  const swComments = document.getElementById("swComments");
  const swGate = document.getElementById("swGate");
  const relockBtn = document.getElementById("relockBtn");
  const todayTimeText = document.getElementById("todayTimeText");
  const gateStatusBadge = document.getElementById("gateStatusBadge");
  const studyCount = document.getElementById("studyCount");
  const popupStudyList = document.getElementById("popupStudyList");
  const activeNotesSection = document.getElementById("activeNotesSection");
  const popupNotesList = document.getElementById("popupNotesList");

  function render() {
    chrome.storage.local.get(
      ["settings", "unlockUntilEpoch", "studyList", "notesByVideo", "dailySeconds"],
      (data) => {
        const settings = data.settings || {
          hideShorts: true,
          hideRecommendations: true,
          hideComments: true,
          gateEnabled: true
        };
        swShorts.checked = Boolean(settings.hideShorts);
        swRecs.checked = Boolean(settings.hideRecommendations);
        swComments.checked = Boolean(settings.hideComments);
        swGate.checked = Boolean(settings.gateEnabled);

        const secs = Number((data.dailySeconds || {})[todayDateKey()]) || 0;
        todayTimeText.textContent = `Today: ${Math.floor(secs / 60)} min`;

        const remMs = (Number(data.unlockUntilEpoch) || 0) - Date.now();
        if (!settings.gateEnabled) {
          gateStatusBadge.textContent = "Gate Off";
          gateStatusBadge.classList.add("unlocked");
        } else if (remMs > 0) {
          gateStatusBadge.textContent = `Unlocked · ${Math.ceil(remMs / 60000)}m left`;
          gateStatusBadge.classList.add("unlocked");
        } else {
          gateStatusBadge.textContent = "Locked";
          gateStatusBadge.classList.remove("unlocked");
        }

        const list = Array.isArray(data.studyList) ? data.studyList : [];
        studyCount.textContent = String(list.length);
        popupStudyList.innerHTML = "";
        if (list.length === 0) {
          popupStudyList.innerHTML = `<span class="muted">No study videos saved.</span>`;
        } else {
          for (const item of list) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "list-item";
            btn.textContent = `${item.done ? "✓ " : "▶ "}${item.title}`;
            btn.addEventListener("click", () => {
              chrome.tabs.create({ url: item.url });
            });
            popupStudyList.appendChild(btn);
          }
        }

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const activeTab = tabs[0];
          const vid = activeTab ? extractVideoId(activeTab.url || "") : null;
          const notes = vid ? ((data.notesByVideo || {})[vid] || []) : [];
          if (!vid || notes.length === 0) {
            activeNotesSection.hidden = true;
            return;
          }
          activeNotesSection.hidden = false;
          popupNotesList.innerHTML = "";
          for (const n of notes) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "list-item";
            btn.textContent = `${formatTimestamp(n.seconds)} · ${n.text}`;
            btn.addEventListener("click", () => {
              chrome.tabs.sendMessage(activeTab.id, { type: "YTFB_JUMP_TO", seconds: n.seconds });
            });
            popupNotesList.appendChild(btn);
          }
        });
      }
    );
  }

  function saveSettings() {
    chrome.storage.local.set({
      settings: {
        hideShorts: swShorts.checked,
        hideRecommendations: swRecs.checked,
        hideComments: swComments.checked,
        gateEnabled: swGate.checked
      }
    }, render);
  }

  swShorts.addEventListener("change", saveSettings);
  swRecs.addEventListener("change", saveSettings);
  swComments.addEventListener("change", saveSettings);
  swGate.addEventListener("change", saveSettings);

  relockBtn.addEventListener("click", () => {
    chrome.storage.local.set({ unlockUntilEpoch: 0 }, render);
  });

  render();
});
