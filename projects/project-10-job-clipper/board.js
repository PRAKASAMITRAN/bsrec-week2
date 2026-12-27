(() => {
  "use strict";

  const STAGES = ["Saved", "Applied", "Interview", "Result"];

  function csvEscape(val) {
    const str = String(val ?? "");
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function jobsToCsv(jobs) {
    const header = ["Role", "Company", "Stage", "Deadline", "Link", "Notes"].join(",");
    const rows = (jobs || []).map((j) =>
      [j.role, j.company, j.stage, j.deadline || "", j.link, j.notes || ""]
        .map(csvEscape)
        .join(",")
    );
    return "\uFEFF" + [header, ...rows].join("\r\n");
  }

  function filterJobs(jobs, query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return jobs || [];
    return (jobs || []).filter((j) =>
      [j.role, j.company, j.stage, j.notes].some((f) => String(f || "").toLowerCase().includes(q))
    );
  }

  if (typeof document !== "undefined" && typeof chrome !== "undefined" && chrome.storage) {
    const els = {
      searchInput: document.getElementById("searchInput"),
      testReminderBtn: document.getElementById("testReminderBtn"),
      exportCsvBtn: document.getElementById("exportCsvBtn"),
      addJobBtn: document.getElementById("addJobBtn"),
      reminderBanner: document.getElementById("reminderBanner"),
      colSaved: document.getElementById("colSaved"),
      colApplied: document.getElementById("colApplied"),
      colInterview: document.getElementById("colInterview"),
      colResult: document.getElementById("colResult"),
      cntSaved: document.getElementById("cntSaved"),
      cntApplied: document.getElementById("cntApplied"),
      cntInterview: document.getElementById("cntInterview"),
      cntResult: document.getElementById("cntResult"),
      editModal: document.getElementById("editModal"),
      modalTitle: document.getElementById("modalTitle"),
      editForm: document.getElementById("editForm"),
      mId: document.getElementById("mId"),
      mRole: document.getElementById("mRole"),
      mCompany: document.getElementById("mCompany"),
      mLink: document.getElementById("mLink"),
      mDeadline: document.getElementById("mDeadline"),
      mStage: document.getElementById("mStage"),
      mNotes: document.getElementById("mNotes"),
      deleteJobBtn: document.getElementById("deleteJobBtn"),
      cancelModalBtn: document.getElementById("cancelModalBtn")
    };

    const colMap = {
      Saved: { list: els.colSaved, count: els.cntSaved },
      Applied: { list: els.colApplied, count: els.cntApplied },
      Interview: { list: els.colInterview, count: els.cntInterview },
      Result: { list: els.colResult, count: els.cntResult }
    };

    let jobs = [];
    let draggedJobId = null;

    function escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function isDueSoon(deadline, stage) {
      if (!deadline || stage === "Result") return false;
      const dueMs = new Date(`${deadline}T23:59:59`).getTime();
      const now = Date.now();
      return !Number.isNaN(dueMs) && dueMs >= now - 86400000 && dueMs <= now + 2 * 86400000;
    }

    function loadJobs() {
      chrome.storage.local.get(["jobs"], (data) => {
        jobs = Array.isArray(data.jobs) ? data.jobs : [];
        renderBoard();
      });
    }

    function saveJobs(cb) {
      chrome.storage.local.set({ jobs }, () => {
        renderBoard();
        if (cb) cb();
      });
    }

    function renderBoard() {
      const visible = filterJobs(jobs, els.searchInput.value);
      const dueList = jobs.filter((j) => isDueSoon(j.deadline, j.stage));

      if (dueList.length > 0) {
        const names = dueList.map((d) => `${d.company} (${d.role} · ${d.deadline})`).join(" · ");
        els.reminderBanner.textContent = `⏰ Upcoming Deadlines: ${names}`;
        els.reminderBanner.hidden = false;
      } else {
        els.reminderBanner.hidden = true;
      }

      for (const stage of STAGES) {
        const stageJobs = visible.filter((j) => j.stage === stage);
        colMap[stage].count.textContent = String(stageJobs.length);
        colMap[stage].list.innerHTML = stageJobs
          .map((job) => {
            const soon = isDueSoon(job.deadline, job.stage);
            return `
              <article class="job-card" draggable="true" data-job-id="${escapeHtml(job.id)}">
                <div class="job-card-top">
                  <div>
                    <div class="job-role">${escapeHtml(job.role)}</div>
                    <div class="job-company">${escapeHtml(job.company)}</div>
                  </div>
                </div>
                ${job.notes ? `<p class="job-notes">${escapeHtml(job.notes)}</p>` : ""}
                <div class="job-meta">
                  <span class="deadline-tag ${soon ? "soon" : ""}">
                    ${job.deadline ? `Due: ${escapeHtml(job.deadline)}` : "No deadline"}
                  </span>
                  <div class="card-actions">
                    <a class="mini-btn" href="${escapeHtml(job.link)}" target="_blank" rel="noopener">Open</a>
                    <button class="mini-btn" type="button" data-edit-id="${escapeHtml(job.id)}">Edit</button>
                  </div>
                </div>
              </article>
            `;
          })
          .join("");
      }

      document.querySelectorAll(".job-card").forEach((card) => {
        card.addEventListener("dragstart", () => {
          draggedJobId = card.dataset.jobId;
        });
      });

      document.querySelectorAll("[data-edit-id]").forEach((btn) => {
        btn.addEventListener("click", () => openEditModal(btn.dataset.editId));
      });
    }

    function openEditModal(jobId = null) {
      const existing = jobId ? jobs.find((j) => j.id === jobId) : null;
      els.modalTitle.textContent = existing ? "Edit Job Application" : "Add Job Application";
      els.mId.value = existing ? existing.id : "";
      els.mRole.value = existing ? existing.role : "";
      els.mCompany.value = existing ? existing.company : "";
      els.mLink.value = existing ? existing.link : "https://";
      els.mDeadline.value = existing ? existing.deadline || "" : "";
      els.mStage.value = existing ? existing.stage : "Saved";
      els.mNotes.value = existing ? existing.notes || "" : "";
      els.deleteJobBtn.hidden = !existing;
      els.editModal.hidden = false;
    }

    document.querySelectorAll(".column").forEach((col) => {
      col.addEventListener("dragover", (e) => {
        e.preventDefault();
        col.classList.add("drag-over");
      });
      col.addEventListener("dragleave", () => {
        col.classList.remove("drag-over");
      });
      col.addEventListener("drop", (e) => {
        e.preventDefault();
        col.classList.remove("drag-over");
        if (!draggedJobId) return;
        const targetStage = col.dataset.stage;
        jobs = jobs.map((j) => (j.id === draggedJobId ? { ...j, stage: targetStage } : j));
        draggedJobId = null;
        saveJobs();
      });
    });

    els.searchInput.addEventListener("input", renderBoard);
    els.addJobBtn.addEventListener("click", () => openEditModal(null));
    els.cancelModalBtn.addEventListener("click", () => {
      els.editModal.hidden = true;
    });

    els.deleteJobBtn.addEventListener("click", () => {
      const id = els.mId.value;
      if (!id) return;
      jobs = jobs.filter((j) => j.id !== id);
      els.editModal.hidden = true;
      saveJobs();
    });

    els.editForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = els.mId.value;
      const payload = {
        id: id || `job_${Date.now()}`,
        role: els.mRole.value.trim(),
        company: els.mCompany.value.trim(),
        link: els.mLink.value.trim(),
        deadline: els.mDeadline.value,
        stage: els.mStage.value,
        notes: els.mNotes.value.trim(),
        createdAt: Date.now()
      };
      if (id) {
        jobs = jobs.map((j) => (j.id === id ? { ...j, ...payload } : j));
      } else {
        jobs.unshift(payload);
      }
      els.editModal.hidden = true;
      saveJobs();
    });

    els.exportCsvBtn.addEventListener("click", () => {
      const csv = jobsToCsv(jobs);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "job-clipper-applications.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    els.testReminderBtn.addEventListener("click", () => {
      const soon = jobs.find((j) => j.deadline && j.stage !== "Result") || jobs[0];
      chrome.runtime.sendMessage({
        type: "TEST_DEADLINE_REMINDER",
        title: soon ? `Deadline Reminder: ${soon.company}` : "Deadline Reminder",
        message: soon ? `${soon.role} — Due ${soon.deadline || "soon"}` : "Check your saved job deadlines!"
      });
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.jobs) loadJobs();
    });

    loadJobs();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { csvEscape, jobsToCsv, filterJobs };
  }
})();
