"use strict";

function updateTabBadge() {
  chrome.tabs.query({}, (tabs) => {
    const awake = tabs.filter((t) => !t.discarded).length;
    chrome.action.setBadgeText({ text: String(awake) });
    chrome.action.setBadgeBackgroundColor({
      color: awake >= 25 ? "#dc2626" : awake >= 12 ? "#ca8a04" : "#15803d"
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["keepList", "savedSessions"], (data) => {
    const init = {};
    if (!Array.isArray(data.keepList)) init.keepList = ["internship", "docs.google.com"];
    if (!Array.isArray(data.savedSessions)) init.savedSessions = [];
    if (Object.keys(init).length > 0) chrome.storage.local.set(init);
  });
  updateTabBadge();
});

chrome.tabs.onCreated.addListener(updateTabBadge);
chrome.tabs.onRemoved.addListener(updateTabBadge);
chrome.tabs.onUpdated.addListener(updateTabBadge);
chrome.tabs.onActivated.addListener(updateTabBadge);
