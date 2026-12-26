"use strict";

const DEFAULT_STATE = {
  settings: {
    hideShorts: true,
    hideRecommendations: true,
    hideComments: true,
    gateEnabled: true
  },
  unlockUntilEpoch: 0,
  lastReason: "",
  studyList: [
    {
      videoId: "sample-thermo-1",
      title: "Lecture 1 · Laws of Thermodynamics (Sample)",
      url: "https://www.youtube.com/watch?v=sample-thermo-1",
      done: true
    }
  ],
  notesByVideo: {
    "sample-thermo-1": [
      { id: "n1", seconds: 760, text: "Carnot cycle & reversible efficiency" }
    ]
  },
  dailySeconds: {}
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(Object.keys(DEFAULT_STATE), (existing) => {
    const toSet = {};
    for (const [k, v] of Object.entries(DEFAULT_STATE)) {
      if (existing[k] === undefined) toSet[k] = v;
    }
    if (Object.keys(toSet).length > 0) {
      chrome.storage.local.set(toSet);
    }
  });
});
