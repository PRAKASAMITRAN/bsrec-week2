const STORAGE_KEY = "resume_builder_state_v1";

const SAMPLE_DATA = {
  template: "classic",
  profile: {
    name: "Riya Sharma",
    role: "Final-Year B.Tech Computer Science Student",
    email: "riya.sharma@example.com",
    phone: "+91 98765 43210",
    location: "Pune, Maharashtra",
    links: "github.com/riya-sample · linkedin.com/in/riya-sample"
  },
  sections: [
    {
      id: "summary",
      title: "Summary",
      type: "text",
      text: "Detail-oriented Computer Science undergraduate building offline-first web tools, Python data pipelines, and accessible user interfaces. Seeking software engineering or data analyst internship roles."
    },
    {
      id: "projects",
      title: "Projects",
      type: "entries",
      items: [
        {
          title: "PDF Studio (Offline Web App)",
          subtitle: "JavaScript, HTML5 Canvas, Local Storage",
          meta: "2026",
          bullets: "Built a browser-only PDF organiser and annotator that keeps all documents on-device.\nImplemented page reordering, merging, redaction, and compression with zero server uploads."
        },
        {
          title: "Form Photo Fixer",
          subtitle: "HTML5 Canvas, Binary-Search JPEG Compression",
          meta: "2026",
          bullets: "Created an interactive passport photo and signature cropper with real exam presets.\nAutomated iterative compression to meet strict 20–50 KB upload limits offline."
        },
        {
          title: "Campus Bus Tracker Prototype",
          subtitle: "Python, SQLite, Leaflet",
          meta: "2025",
          bullets: "Parsed synthetic GTFS schedules to estimate stop arrival times for 14 campus routes.\nReduced schedule lookup latency by caching route graphs locally."
        }
      ]
    },
    {
      id: "experience",
      title: "Experience",
      type: "entries",
      items: [
        {
          title: "GenAI Engineering Intern",
          subtitle: "Bharat Space Education Research Centre",
          meta: "Nov 2026 – Present",
          bullets: "Shipped browser utilities, Chrome extensions, and Android tools following strict offline-first specs.\nDocumented prompt workflows and test checklists for reproducible builds."
        },
        {
          title: "Web Development Volunteer",
          subtitle: "College Technical Fest (Technova)",
          meta: "Jan 2026 – Mar 2026",
          bullets: "Redesigned event registration pages for mobile responsiveness across 1,200+ student visits.\nImproved Lighthouse accessibility score from 74 to 96."
        }
      ]
    },
    {
      id: "skills",
      title: "Skills",
      type: "skills",
      text: "Python, SQL, JavaScript, HTML5, CSS3, Git, Linux, Data Visualization, Technical Writing"
    },
    {
      id: "education",
      title: "Education",
      type: "entries",
      items: [
        {
          title: "B.Tech in Computer Science & Engineering",
          subtitle: "Sample Institute of Technology, Pune",
          meta: "2023 – 2027 · CGPA 8.7/10",
          bullets: "Relevant coursework: Data Structures, DBMS, Operating Systems, Computer Networks."
        },
        {
          title: "Higher Secondary Certificate (Class XII)",
          subtitle: "National Public Junior College",
          meta: "2023 · 93.4%",
          bullets: "Physics, Chemistry, Mathematics, Computer Science."
        }
      ]
    }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return structuredClone(SAMPLE_DATA);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

const el = {
  templateSelect: document.getElementById("templateSelect"),
  loadSampleBtn: document.getElementById("loadSampleBtn"),
  saveJsonBtn: document.getElementById("saveJsonBtn"),
  loadJsonInput: document.getElementById("loadJsonInput"),
  exportPdfBtn: document.getElementById("exportPdfBtn"),
  fName: document.getElementById("fName"),
  fRole: document.getElementById("fRole"),
  fEmail: document.getElementById("fEmail"),
  fPhone: document.getElementById("fPhone"),
  fLocation: document.getElementById("fLocation"),
  fLinks: document.getElementById("fLinks"),
  sectionsEditor: document.getElementById("sectionsEditor"),
  resumeSheet: document.getElementById("resumeSheet")
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bindProfileInputs() {
  el.templateSelect.value = state.template;
  el.fName.value = state.profile.name;
  el.fRole.value = state.profile.role;
  el.fEmail.value = state.profile.email;
  el.fPhone.value = state.profile.phone;
  el.fLocation.value = state.profile.location;
  el.fLinks.value = state.profile.links;
}

let dragIdx = null;

function renderEditor() {
  el.sectionsEditor.innerHTML = "";
  state.sections.forEach((sec, idx) => {
    const card = document.createElement("div");
    card.className = "section-card";
    card.draggable = true;
    card.dataset.index = idx;

    card.addEventListener("dragstart", (e) => {
      dragIdx = idx;
      card.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
    });
    card.addEventListener("dragend", () => {
      dragIdx = null;
      card.classList.remove("dragging");
    });
    card.addEventListener("dragover", (e) => e.preventDefault());
    card.addEventListener("drop", (e) => {
      e.preventDefault();
      if (dragIdx === null || dragIdx === idx) return;
      const [moved] = state.sections.splice(dragIdx, 1);
      state.sections.splice(idx, 0, moved);
      saveState();
      renderEditor();
      renderPreview();
    });

    const header = document.createElement("div");
    header.className = "section-card-header";
    header.innerHTML = `
      <div class="section-title-group">
        <span class="drag-handle" title="Drag to reorder">⠿</span>
        <span>${escapeHtml(sec.title)}</span>
      </div>
      <div class="section-controls">
        <button type="button" class="btn btn-secondary btn-sm" data-move="up" ${idx === 0 ? "disabled" : ""}>↑</button>
        <button type="button" class="btn btn-secondary btn-sm" data-move="down" ${idx === state.sections.length - 1 ? "disabled" : ""}>↓</button>
      </div>
    `;
    header.querySelectorAll("button[data-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = btn.dataset.move === "up" ? -1 : 1;
        const target = idx + dir;
        if (target < 0 || target >= state.sections.length) return;
        [state.sections[idx], state.sections[target]] = [state.sections[target], state.sections[idx]];
        saveState();
        renderEditor();
        renderPreview();
      });
    });
    card.appendChild(header);

    if (sec.type === "text" || sec.type === "skills") {
      const ta = document.createElement("textarea");
      ta.value = sec.text || "";
      ta.placeholder = sec.type === "skills" ? "Comma-separated skills..." : "Write section text...";
      ta.addEventListener("input", () => {
        sec.text = ta.value;
        saveState();
        renderPreview();
      });
      card.appendChild(ta);
    } else if (sec.type === "entries") {
      sec.items.forEach((item, itemIdx) => {
        const box = document.createElement("div");
        box.className = "item-box";
        box.innerHTML = `
          <div class="item-row-2">
            <input type="text" data-field="title" placeholder="Title / Role / Degree" value="${escapeHtml(item.title)}" />
            <input type="text" data-field="meta" placeholder="Dates / Grade" value="${escapeHtml(item.meta)}" />
          </div>
          <input type="text" data-field="subtitle" placeholder="Organization / Tech Stack" value="${escapeHtml(item.subtitle)}" />
          <textarea data-field="bullets" placeholder="One bullet per line...">${escapeHtml(item.bullets)}</textarea>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-secondary btn-sm remove-item">Remove</button>
          </div>
        `;
        box.querySelectorAll("[data-field]").forEach((inp) => {
          inp.addEventListener("input", () => {
            item[inp.dataset.field] = inp.value;
            saveState();
            renderPreview();
          });
        });
        box.querySelector(".remove-item").addEventListener("click", () => {
          sec.items.splice(itemIdx, 1);
          saveState();
          renderEditor();
          renderPreview();
        });
        card.appendChild(box);
      });

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-secondary btn-sm";
      addBtn.style.marginTop = "8px";
      addBtn.textContent = `+ Add ${sec.title} item`;
      addBtn.addEventListener("click", () => {
        sec.items.push({ title: "", subtitle: "", meta: "", bullets: "" });
        saveState();
        renderEditor();
        renderPreview();
      });
      card.appendChild(addBtn);
    }

    el.sectionsEditor.appendChild(card);
  });
}

function renderSectionHtml(sec, tpl) {
  let body = "";
  if (sec.type === "text") {
    body = `<p style="margin:0;">${escapeHtml(sec.text)}</p>`;
  } else if (sec.type === "skills") {
    const skills = (sec.text || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tpl === "sidebar" || tpl === "minimal") {
      body = `<div>${skills.map((s) => `<span class="skill-pill">${escapeHtml(s)}</span>`).join("")}</div>`;
    } else {
      body = `<p style="margin:0;">${escapeHtml(skills.join(" · "))}</p>`;
    }
  } else if (sec.type === "entries") {
    body = sec.items
      .map((item) => {
        const bullets = (item.bullets || "")
          .split("\n")
          .map((b) => b.trim())
          .filter(Boolean);
        return `
          <div class="r-entry">
            <div class="r-entry-top">
              <span class="r-entry-title">${escapeHtml(item.title)}</span>
              <span class="r-entry-meta">${escapeHtml(item.meta)}</span>
            </div>
            ${item.subtitle ? `<div class="r-entry-sub">${escapeHtml(item.subtitle)}</div>` : ""}
            ${bullets.length ? `<ul class="r-bullets">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
          </div>
        `;
      })
      .join("");
  }

  return `
    <section class="r-section">
      <div class="r-section-header">
        <h2 class="r-section-title">${escapeHtml(sec.title)}</h2>
      </div>
      ${body}
    </section>
  `;
}

function renderPreview() {
  const tpl = state.template;
  el.resumeSheet.className = `a4-sheet tpl-${tpl}`;
  const p = state.profile;
  const contactParts = [p.email, p.phone, p.location, p.links].filter(Boolean).map(escapeHtml);

  if (tpl === "sidebar") {
    const asideSections = state.sections.filter((s) => s.id === "skills" || s.id === "summary");
    const mainSections = state.sections.filter((s) => s.id !== "skills" && s.id !== "summary");

    el.resumeSheet.innerHTML = `
      <aside class="r-aside">
        <h1 class="r-name">${escapeHtml(p.name || "Your Name")}</h1>
        <div class="r-role">${escapeHtml(p.role)}</div>
        <div class="r-contact-list">${contactParts.map((c) => `<div>${c}</div>`).join("")}</div>
        ${asideSections.map((s) => renderSectionHtml(s, tpl)).join("")}
      </aside>
      <div class="r-main">
        ${mainSections.map((s) => renderSectionHtml(s, tpl)).join("")}
      </div>
    `;
  } else {
    el.resumeSheet.innerHTML = `
      <header class="r-header">
        <h1 class="r-name">${escapeHtml(p.name || "Your Name")}</h1>
        <div class="r-role">${escapeHtml(p.role)}</div>
        <div class="r-contact">${contactParts.join(" · ")}</div>
      </header>
      ${state.sections.map((s) => renderSectionHtml(s, tpl)).join("")}
    `;
  }
}

// Profile bindings
[
  [el.fName, "name"],
  [el.fRole, "role"],
  [el.fEmail, "email"],
  [el.fPhone, "phone"],
  [el.fLocation, "location"],
  [el.fLinks, "links"]
].forEach(([input, key]) => {
  input.addEventListener("input", () => {
    state.profile[key] = input.value;
    saveState();
    renderPreview();
  });
});

el.templateSelect.addEventListener("change", () => {
  state.template = el.templateSelect.value;
  saveState();
  renderPreview();
});

el.loadSampleBtn.addEventListener("click", () => {
  state = structuredClone(SAMPLE_DATA);
  saveState();
  bindProfileInputs();
  renderEditor();
  renderPreview();
});

el.saveJsonBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const slug = (state.profile.name || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  a.download = `${slug}-resume.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

el.loadJsonInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      if (parsed && parsed.profile && Array.isArray(parsed.sections)) {
        state = parsed;
        saveState();
        bindProfileInputs();
        renderEditor();
        renderPreview();
      }
    } catch {
      alert("Invalid resume JSON file.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

el.exportPdfBtn.addEventListener("click", () => {
  window.print();
});

bindProfileInputs();
renderEditor();
renderPreview();
