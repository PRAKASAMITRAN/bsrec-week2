# Prompts Log — Project 12: Chat Saver

1. **Plan & Clarify**
   > "Build Project 12 (Chat Saver) from Section C as a 100% offline Manifest V3 Chrome extension. Support at least 2 AI chat websites (ChatGPT, Claude, Gemini), saving either the full chat or selected messages, preserving headings, lists, tables, and runnable code blocks, exporting as Markdown and PDF, and naming the file from the chat's title."

2. **Build Multi-Site DOM-to-Markdown Parser**
   > "Create `parser.js` with selectors for ChatGPT, Claude, and Gemini (plus generic fallback), GFM pipe-table conversion, fenced code blocks stripping UI copy buttons, headings/lists/blockquotes, and `sanitizeFilename`."

3. **Build Popup & Printable PDF Exporter**
   > "Create `manifest.json`, `popup.html`, `popup.css`, `popup.js`, `print.html`, and `print.js` with Full Chat vs Select Messages checkboxes, `.md` download, and A4 Print-to-PDF export with selectable text and tables."

4. **Verify Parser, Tables, Code Blocks & DOM IDs**
   > "Verify `manifest.json`, JS syntax, `tableToMarkdown`, `extractCodeBlock`, `messagesToMarkdownDoc`, and popup DOM IDs."
