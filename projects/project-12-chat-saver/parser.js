(() => {
  "use strict";

  function sanitizeFilename(title) {
    const clean = String(title || "ai-chat")
      .replace(/\s*[|\-–]\s*(ChatGPT|Claude|Gemini).*$/i, "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return clean || "ai-chat";
  }

  function tableToMarkdown(tableEl) {
    const rows = Array.from(tableEl.querySelectorAll("tr"));
    if (rows.length === 0) return "";
    const matrix = rows.map((tr) =>
      Array.from(tr.querySelectorAll("th, td")).map((cell) =>
        (cell.textContent || "").replace(/\s+/g, " ").trim().replace(/\|/g, "\\|")
      )
    );
    const colCount = Math.max(...matrix.map((r) => r.length), 1);
    const padRow = (r) => {
      const copy = [...r];
      while (copy.length < colCount) copy.push("");
      return `| ${copy.join(" | ")} |`;
    };
    const header = padRow(matrix[0]);
    const sep = `| ${Array(colCount).fill("---").join(" | ")} |`;
    const body = matrix.slice(1).map(padRow);
    return `\n\n${[header, sep, ...body].join("\n")}\n\n`;
  }

  function extractCodeBlock(preEl) {
    const codeEl = preEl.querySelector("code") || preEl;
    const cls = codeEl.className || "";
    const langMatch = cls.match(/language-([a-zA-Z0-9_+-]+)/);
    const lang = langMatch ? langMatch[1] : "";
    // Clone and strip UI buttons like "Copy code"
    const clone = codeEl.cloneNode(true);
    clone.querySelectorAll?.("button").forEach((b) => b.remove());
    const text = (clone.textContent || "").replace(/\n+$/, "");
    return `\n\n\`\`\`${lang}\n${text}\n\`\`\`\n\n`;
  }

  function nodeToMarkdown(node, listDepth = 0) {
    if (!node) return "";
    if (node.nodeType === 3) {
      return node.textContent || "";
    }
    if (node.nodeType !== 1) return "";

    const tag = node.tagName.toLowerCase();
    if (["script", "style", "button", "svg"].includes(tag)) return "";

    if (tag === "pre") return extractCodeBlock(node);
    if (tag === "table") return tableToMarkdown(node);
    if (tag === "br") return "  \n";
    if (tag === "hr") return "\n\n---\n\n";

    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag[1]);
      const inner = childrenToMd(node, listDepth).trim();
      return `\n\n${"#".repeat(level)} ${inner}\n\n`;
    }

    if (tag === "code") {
      const txt = (node.textContent || "").trim();
      return `\`${txt}\``;
    }

    if (tag === "strong" || tag === "b") {
      return `**${childrenToMd(node, listDepth).trim()}**`;
    }
    if (tag === "em" || tag === "i") {
      return `*${childrenToMd(node, listDepth).trim()}*`;
    }
    if (tag === "a") {
      const href = node.getAttribute("href") || "";
      const txt = childrenToMd(node, listDepth).trim();
      return href ? `[${txt}](${href})` : txt;
    }
    if (tag === "blockquote") {
      const lines = childrenToMd(node, listDepth).trim().split("\n");
      return `\n\n${lines.map((l) => `> ${l}`).join("\n")}\n\n`;
    }
    if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.children).filter((c) => c.tagName?.toLowerCase() === "li");
      const out = items
        .map((li, idx) => {
          const prefix = tag === "ol" ? `${idx + 1}. ` : "- ";
          const indent = "  ".repeat(listDepth);
          const content = childrenToMd(li, listDepth + 1).trim();
          return `${indent}${prefix}${content}`;
        })
        .join("\n");
      return `\n${out}\n`;
    }
    if (tag === "p") {
      const txt = childrenToMd(node, listDepth).trim();
      return txt ? `\n\n${txt}\n\n` : "";
    }

    return childrenToMd(node, listDepth);
  }

  function childrenToMd(el, listDepth) {
    return Array.from(el.childNodes || [])
      .map((c) => nodeToMarkdown(c, listDepth))
      .join("");
  }

  function cleanMarkdown(md) {
    return String(md || "").replace(/\n{3,}/g, "\n\n").trim();
  }

  function extractChatFromDocument(doc = document, pageUrl = location.href) {
    const host = (() => {
      try { return new URL(pageUrl).hostname.toLowerCase(); } catch (_) { return ""; }
    })();

    let siteName = "AI Chat";
    const messages = [];

    if (host.includes("chatgpt.com") || host.includes("openai.com")) {
      siteName = "ChatGPT";
      doc.querySelectorAll("[data-message-author-role]").forEach((el, idx) => {
        const role = el.getAttribute("data-message-author-role") === "user" ? "User" : "Assistant";
        const contentEl = el.querySelector(".markdown, .whitespace-pre-wrap") || el;
        messages.push({
          id: `m_${idx}`,
          role,
          markdown: cleanMarkdown(nodeToMarkdown(contentEl)),
          html: contentEl.innerHTML
        });
      });
    } else if (host.includes("claude.ai")) {
      siteName = "Claude";
      doc.querySelectorAll('[data-testid="user-message"], .font-claude-message').forEach((el, idx) => {
        const isUser = el.matches('[data-testid="user-message"]');
        messages.push({
          id: `m_${idx}`,
          role: isUser ? "User" : "Assistant",
          markdown: cleanMarkdown(nodeToMarkdown(el)),
          html: el.innerHTML
        });
      });
    } else if (host.includes("gemini.google.com")) {
      siteName = "Gemini";
      doc.querySelectorAll("user-query, model-response").forEach((el, idx) => {
        const isUser = el.tagName.toLowerCase() === "user-query";
        messages.push({
          id: `m_${idx}`,
          role: isUser ? "User" : "Assistant",
          markdown: cleanMarkdown(nodeToMarkdown(el)),
          html: el.innerHTML
        });
      });
    }

    // Generic fallback for any other AI chat page
    if (messages.length === 0) {
      doc.querySelectorAll("[data-role], .chat-message, article").forEach((el, idx) => {
        const roleAttr = (el.getAttribute("data-role") || "").toLowerCase();
        const role = roleAttr.includes("user") ? "User" : roleAttr.includes("assistant") ? "Assistant" : (idx % 2 === 0 ? "User" : "Assistant");
        const md = cleanMarkdown(nodeToMarkdown(el));
        if (md) {
          messages.push({ id: `m_${idx}`, role, markdown: md, html: el.innerHTML });
        }
      });
    }

    const title = (doc.title || "AI Chat").replace(/\s*[|\-–]\s*(ChatGPT|Claude|Gemini).*$/i, "").trim() || "AI Chat";
    const codeBlocks = messages.reduce((acc, m) => acc + (m.markdown.match(/```/g)?.length || 0) / 2, 0);

    return {
      siteName,
      title,
      filenameBase: sanitizeFilename(title),
      codeBlocks: Math.floor(codeBlocks),
      messages
    };
  }

  function messagesToMarkdownDoc(title, messages) {
    const body = (messages || [])
      .map((m) => `## ${m.role}\n\n${m.markdown}`)
      .join("\n\n---\n\n");
    return `# ${title}\n\n${body}\n`;
  }

  if (typeof window !== "undefined") {
    window.ChatSaverParser = { extractChatFromDocument, messagesToMarkdownDoc, sanitizeFilename };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      sanitizeFilename,
      tableToMarkdown,
      extractCodeBlock,
      nodeToMarkdown,
      extractChatFromDocument,
      messagesToMarkdownDoc
    };
  }
})();
