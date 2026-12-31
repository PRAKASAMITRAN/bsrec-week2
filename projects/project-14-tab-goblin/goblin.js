(() => {
  "use strict";

  function getGoblinMood(openCount, asleepCount) {
    const awake = Math.max(0, (openCount || 0) - (asleepCount || 0));
    if (openCount > 0 && asleepCount >= Math.ceil(openCount * 0.55)) {
      return { label: "goblin is full", face: "🟢", color: "#15803d" };
    }
    if (awake <= 6) {
      return { label: "goblin is chill", face: "😌", color: "#0f766e" };
    }
    if (awake <= 15) {
      return { label: "goblin is snacking", face: "😋", color: "#ca8a04" };
    }
    if (awake <= 28) {
      return { label: "goblin is hungry!", face: "😈", color: "#ea580c" };
    }
    return { label: "goblin is starving!", face: "🤯", color: "#dc2626" };
  }

  function formatIdleAge(lastAccessedMs, nowMs = Date.now()) {
    if (!lastAccessedMs) return "Idle";
    const diffSec = Math.max(0, Math.floor((nowMs - lastAccessedMs) / 1000));
    if (diffSec < 60) return "Just now";
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m old`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h old`;
    const days = Math.floor(hrs / 24);
    return `${days} day${days === 1 ? "" : "s"} old`;
  }

  function isOnKeepList(url, keepPatterns) {
    const u = String(url || "").toLowerCase();
    return (keepPatterns || []).some((pat) => {
      const p = String(pat || "").trim().toLowerCase();
      return p.length > 0 && u.includes(p);
    });
  }

  function sortTabsByIgnored(tabs) {
    return [...(tabs || [])].sort((a, b) => (a.lastAccessed || 0) - (b.lastAccessed || 0));
  }

  if (typeof window !== "undefined") {
    window.TabGoblinLogic = { getGoblinMood, formatIdleAge, isOnKeepList, sortTabsByIgnored };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { getGoblinMood, formatIdleAge, isOnKeepList, sortTabsByIgnored };
  }
})();
