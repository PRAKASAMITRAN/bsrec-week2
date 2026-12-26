(() => {
  "use strict";

  const UNLOCK_MS = 60 * 60 * 1000; // 60 minutes

  function formatTimestamp(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(rem)}` : `${mins}:${pad(rem)}`;
  }

  function todayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function extractVideoId(urlStr) {
    try {
      const u = new URL(urlStr);
      if (u.pathname === "/watch") return u.searchParams.get("v");
      if (u.pathname.startsWith("/shorts/")) return u.pathname.split("/")[2] || null;
      return null;
    } catch (_) {
      return null;
    }
  }

  if (typeof document !== "undefined" && typeof chrome !== "undefined" && chrome.storage) {
    let state = {
      settings: { hideShorts: true, hideRecommendations: true, hideComments: true, gateEnabled: true },
      unlockUntilEpoch: 0,
      lastReason: "",
      studyList: [],
      notesByVideo: {},
      dailySeconds: {}
    };
    let lastUrl = location.href;
    let collapsed = false;

    function loadAndApply() {
      chrome.storage.local.get(
        ["settings", "unlockUntilEpoch", "lastReason", "studyList", "notesByVideo", "dailySeconds"],
        (data) => {
          state = {
            settings: data.settings || state.settings,
            unlockUntilEpoch: Number(data.unlockUntilEpoch) || 0,
            lastReason: data.lastReason || "",
            studyList: Array.isArray(data.studyList) ? data.studyList : [],
            notesByVideo: data.notesByVideo || {},
            dailySeconds: data.dailySeconds || {}
          };
          applyDistractionAttributes();
          syncGateOverlay();
          renderBoardPanel();
        }
      );
    }

    function applyDistractionAttributes() {
      const root = document.documentElement;
      root.setAttribute("data-ytfb-hide-shorts", String(Boolean(state.settings.hideShorts)));
      root.setAttribute("data-ytfb-hide-recs", String(Boolean(state.settings.hideRecommendations)));
      root.setAttribute("data-ytfb-hide-comments", String(Boolean(state.settings.hideComments)));
    }

    function syncGateOverlay() {
      const existing = document.getElementById("ytfb-gate-overlay");
      const isLocked = Boolean(state.settings.gateEnabled) && Date.now() > state.unlockUntilEpoch;

      if (!isLocked) {
        if (existing) existing.remove();
        return;
      }
      if (existing) return;

      const overlay = document.createElement("div");
      overlay.id = "ytfb-gate-overlay";
      overlay.innerHTML = `
        <div id="ytfb-gate-card">
          <h2>Why are you here?</h2>
          <p>Type your study goal or reason to unlock YouTube for 60 minutes.</p>
          <input id="ytfb-gate-input" type="text" placeholder="e.g. Revising thermodynamics" />
          <button id="ytfb-gate-submit" type="button">Unlock for 60 Minutes</button>
        </div>
      `;
      document.body.appendChild(overlay);

      const input = document.getElementById("ytfb-gate-input");
      const submitBtn = document.getElementById("ytfb-gate-submit");
      const unlock = () => {
        const reason = input.value.trim();
        if (reason.length < 3) {
          input.focus();
          input.style.borderColor = "#dc2626";
          return;
        }
        const unlockUntilEpoch = Date.now() + UNLOCK_MS;
        state.unlockUntilEpoch = unlockUntilEpoch;
        state.lastReason = reason;
        chrome.storage.local.set({ unlockUntilEpoch, lastReason: reason }, () => {
          overlay.remove();
        });
      };

      submitBtn.addEventListener("click", unlock);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") unlock();
      });
    }

    function getCurrentVideoTitle() {
      const h1 = document.querySelector("h1.ytd-watch-metadata yt-formatted-string, h1.title yt-formatted-string");
      const raw = h1 ? h1.textContent.trim() : document.title.replace(/\s*-\s*YouTube$/, "").trim();
      return raw || "YouTube Video";
    }

    function jumpToTimestamp(seconds) {
      const video = document.querySelector("video");
      if (!video) return;
      video.currentTime = Math.max(0, Number(seconds) || 0);
      video.play().catch(() => {});
    }

    function renderBoardPanel() {
      let panel = document.getElementById("ytfb-board-panel");
      if (!panel) {
        panel = document.createElement("aside");
        panel.id = "ytfb-board-panel";
        document.body.appendChild(panel);
      }
      panel.classList.toggle("collapsed", collapsed);

      const videoId = extractVideoId(location.href);
      const notes = videoId ? (state.notesByVideo[videoId] || []) : [];
      const todayKey = todayDateKey();
      const minsToday = Math.floor((Number(state.dailySeconds[todayKey]) || 0) / 60);
      const inStudyList = videoId ? state.studyList.some((v) => v.videoId === videoId) : false;

      panel.innerHTML = `
        <div class="ytfb-panel-head">
          <span>Focus Board · Today: ${minsToday} min</span>
          <button id="ytfb-toggle-collapse" type="button">${collapsed ? "Open" : "Hide"}</button>
        </div>
        <div class="ytfb-panel-body">
          ${videoId ? `
            <button id="ytfb-add-study" class="ytfb-btn ytfb-btn-primary" type="button">
              ${inStudyList ? "✓ In Study List" : "+ Add Current Video to Study List"}
            </button>
            <div>
              <p class="ytfb-sec-title">Timestamp Notes (This Video)</p>
              <div class="ytfb-note-form">
                <input id="ytfb-note-text" type="text" placeholder="Note at current time..." />
                <button id="ytfb-note-save" class="ytfb-btn ytfb-btn-primary" type="button">+ Note</button>
              </div>
              <div class="ytfb-list" style="margin-top:6px;">
                ${notes.length === 0
                  ? `<span style="font-size:12px;color:#64748b;">No notes for this video yet.</span>`
                  : notes.map((n) => `
                    <div class="ytfb-row">
                      <button class="ytfb-row-link" data-jump-sec="${n.seconds}" type="button">
                        <strong>${formatTimestamp(n.seconds)}</strong> · ${escapeHtml(n.text)}
                      </button>
                      <button class="ytfb-del-btn" data-del-note="${n.id}" type="button" aria-label="Delete note">✕</button>
                    </div>
                  `).join("")}
              </div>
            </div>
          ` : `<span style="font-size:12px;color:#64748b;">Open any video to add timestamped notes.</span>`}

          <div>
            <p class="ytfb-sec-title">Study List (${state.studyList.length})</p>
            <div class="ytfb-list">
              ${state.studyList.length === 0
                ? `<span style="font-size:12px;color:#64748b;">Your study list is empty.</span>`
                : state.studyList.map((item) => `
                  <div class="ytfb-row">
                    <button class="ytfb-del-btn" data-toggle-done="${item.videoId}" type="button" title="Toggle done">
                      ${item.done ? "✓" : "○"}
                    </button>
                    <button class="ytfb-row-link" data-open-video="${escapeHtml(item.url)}" type="button">
                      ${escapeHtml(item.title)}
                    </button>
                    <button class="ytfb-del-btn" data-del-study="${item.videoId}" type="button" aria-label="Remove">✕</button>
                  </div>
                `).join("")}
            </div>
          </div>
        </div>
      `;

      document.getElementById("ytfb-toggle-collapse")?.addEventListener("click", () => {
        collapsed = !collapsed;
        panel.classList.toggle("collapsed", collapsed);
        document.getElementById("ytfb-toggle-collapse").textContent = collapsed ? "Open" : "Hide";
      });

      document.getElementById("ytfb-add-study")?.addEventListener("click", () => {
        if (!videoId || inStudyList) return;
        const nextList = [
          { videoId, title: getCurrentVideoTitle(), url: `https://www.youtube.com/watch?v=${videoId}`, done: false },
          ...state.studyList
        ];
        state.studyList = nextList;
        chrome.storage.local.set({ studyList: nextList }, renderBoardPanel);
      });

      document.getElementById("ytfb-note-save")?.addEventListener("click", () => {
        if (!videoId) return;
        const input = document.getElementById("ytfb-note-text");
        const text = input.value.trim();
        if (!text) return;
        const video = document.querySelector("video");
        const seconds = video ? Math.floor(video.currentTime) : 0;
        const existing = state.notesByVideo[videoId] || [];
        const updated = [...existing, { id: `n_${Date.now()}`, seconds, text }]
          .sort((a, b) => a.seconds - b.seconds);
        state.notesByVideo[videoId] = updated;
        chrome.storage.local.set({ notesByVideo: state.notesByVideo }, renderBoardPanel);
      });

      panel.querySelectorAll("[data-jump-sec]").forEach((btn) => {
        btn.addEventListener("click", () => jumpToTimestamp(Number(btn.dataset.jumpSec)));
      });

      panel.querySelectorAll("[data-del-note]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!videoId) return;
          state.notesByVideo[videoId] = (state.notesByVideo[videoId] || []).filter((n) => n.id !== btn.dataset.delNote);
          chrome.storage.local.set({ notesByVideo: state.notesByVideo }, renderBoardPanel);
        });
      });

      panel.querySelectorAll("[data-toggle-done]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.studyList = state.studyList.map((v) =>
            v.videoId === btn.dataset.toggleDone ? { ...v, done: !v.done } : v
          );
          chrome.storage.local.set({ studyList: state.studyList }, renderBoardPanel);
        });
      });

      panel.querySelectorAll("[data-open-video]").forEach((btn) => {
        btn.addEventListener("click", () => {
          location.href = btn.dataset.openVideo;
        });
      });

      panel.querySelectorAll("[data-del-study]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.studyList = state.studyList.filter((v) => v.videoId !== btn.dataset.delStudy);
          chrome.storage.local.set({ studyList: state.studyList }, renderBoardPanel);
        });
      });
    }

    function escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    // Track YouTube SPA navigation without page reloads
    function onUrlMaybeChanged() {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        applyDistractionAttributes();
        syncGateOverlay();
        renderBoardPanel();
      }
    }

    window.addEventListener("yt-navigate-finish", () => {
      applyDistractionAttributes();
      syncGateOverlay();
      renderBoardPanel();
    });
    window.addEventListener("popstate", onUrlMaybeChanged);
    setInterval(onUrlMaybeChanged, 1000);

    // Count time spent today on YouTube (every 5s while tab is visible)
    setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const key = todayDateKey();
      const next = (Number(state.dailySeconds[key]) || 0) + 5;
      state.dailySeconds[key] = next;
      chrome.storage.local.set({ dailySeconds: state.dailySeconds });
      syncGateOverlay();
    }, 5000);

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      loadAndApply();
    });

    chrome.runtime.onMessage.addListener((msg) => {
      if (msg && msg.type === "YTFB_JUMP_TO") {
        jumpToTimestamp(msg.seconds);
      }
    });

    loadAndApply();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { formatTimestamp, extractVideoId, todayDateKey, UNLOCK_MS };
  }
})();
