"use strict";

(() => {
  try {
    const raw = decodeURIComponent(location.hash.slice(1));
    const data = JSON.parse(raw);
    document.title = data.title || "AI Chat";
    document.getElementById("docTitle").textContent = data.title || "AI Chat";
    document.getElementById("docMeta").textContent = `${data.siteName || "AI Chat"} · Saved ${data.savedAt || ""}`;

    const root = document.getElementById("messagesRoot");
    root.innerHTML = (data.messages || [])
      .map(
        (m) => `
        <article class="msg ${m.role === "User" ? "user" : "assistant"}">
          <div class="role-tag">${m.role}</div>
          <div>${m.html}</div>
        </article>
      `
      )
      .join("");

    setTimeout(() => window.print(), 250);
  } catch (err) {
    document.getElementById("messagesRoot").textContent = "Could not render chat for PDF export.";
  }
})();
