"use strict";

const ALARM_NAME = "job_clipper_deadline_check";

function dateOffsetIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const SAMPLE_JOBS = [
  {
    id: "sample_1",
    role: "Data Analyst Intern",
    company: "Nova Labs",
    link: "https://example.com/jobs/nova-labs-data-analyst",
    deadline: dateOffsetIso(1),
    stage: "Saved",
    notes: "SQL + Python required",
    createdAt: Date.now() - 86400000 * 2
  },
  {
    id: "sample_2",
    role: "Frontend Developer Intern",
    company: "Acme Studio",
    link: "https://example.com/jobs/acme-frontend",
    deadline: dateOffsetIso(5),
    stage: "Saved",
    notes: "Portfolio link attached",
    createdAt: Date.now() - 86400000 * 3
  },
  {
    id: "sample_3",
    role: "Product Engineering Intern",
    company: "Zentra",
    link: "https://example.com/jobs/zentra-product",
    deadline: dateOffsetIso(3),
    stage: "Applied",
    notes: "Submitted via career portal",
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: "sample_4",
    role: "Junior ML Intern",
    company: "Bluebird AI",
    link: "https://example.com/jobs/bluebird-ml",
    deadline: dateOffsetIso(7),
    stage: "Interview",
    notes: "Technical round scheduled",
    createdAt: Date.now() - 86400000 * 5
  }
];

function checkDeadlinesAndNotify() {
  chrome.storage.local.get(["jobs", "notifiedDeadlines"], (data) => {
    const jobs = Array.isArray(data.jobs) ? data.jobs : [];
    const notified = data.notifiedDeadlines || {};
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    let changed = false;

    for (const job of jobs) {
      if (!job.deadline || job.stage === "Result") continue;
      const dueMs = new Date(`${job.deadline}T23:59:59`).getTime();
      if (Number.isNaN(dueMs)) continue;
      const diff = dueMs - now;
      if (diff >= -oneDayMs && diff <= oneDayMs * 2 && !notified[job.id]) {
        chrome.notifications.create(`due_${job.id}`, {
          type: "basic",
          iconUrl: "icons/icon128.png",
          title: `Deadline Soon: ${job.company || "Job"}`,
          message: `${job.role} — Deadline ${job.deadline} (${job.stage})`,
          priority: 2
        });
        notified[job.id] = Date.now();
        changed = true;
      }
    }
    if (changed) {
      chrome.storage.local.set({ notifiedDeadlines: notified });
    }
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["jobs"], (data) => {
    if (!Array.isArray(data.jobs)) {
      chrome.storage.local.set({ jobs: SAMPLE_JOBS });
    }
  });
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: 60 });
  checkDeadlinesAndNotify();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    checkDeadlinesAndNotify();
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "TEST_DEADLINE_REMINDER") {
    chrome.notifications.create(`test_${Date.now()}`, {
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: msg.title || "Deadline Reminder: Nova Labs",
      message: msg.message || "Data Analyst Intern deadline is tomorrow!",
      priority: 2
    });
    sendResponse({ ok: true });
  }
});
