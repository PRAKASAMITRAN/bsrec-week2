(() => {
  "use strict";

  function rgbToHex(rgbStr) {
    const match = String(rgbStr || "").match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
    if (!match) return null;
    const alpha = match[4] !== undefined ? Number(match[4]) : 1;
    if (alpha === 0) return null;
    const toHex = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, "0");
    return `#${toHex(match[1])}${toHex(match[2])}${toHex(match[3])}`;
  }

  function primaryFontName(fontFamilyStr) {
    const first = String(fontFamilyStr || "sans-serif").split(",")[0].trim();
    return first.replace(/^["']|["']$/g, "");
  }

  function scanPageStyles(doc = document, win = window) {
    const colorWeights = new Map();
    const fontBuckets = new Map();
    let totalWeight = 0;

    const addColor = (hex, weight) => {
      if (!hex) return;
      colorWeights.set(hex, (colorWeights.get(hex) || 0) + weight);
      totalWeight += weight;
    };

    const allEls = Array.from(doc.querySelectorAll("body, body *")).slice(0, 1200);
    for (const el of allEls) {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      const cs = win.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;

      const area = Math.min(250000, Math.max(100, Math.round(rect.width * rect.height)));
      addColor(rgbToHex(cs.backgroundColor), area);
      addColor(rgbToHex(cs.color), Math.max(120, Math.round(area * 0.25)));
      if (parseFloat(cs.borderTopWidth) > 0) {
        addColor(rgbToHex(cs.borderTopColor), Math.round(area * 0.1));
      }

      const tag = el.tagName.toLowerCase();
      const role = /^h[1-3]$/.test(tag) ? "heading" : "body";
      const family = primaryFontName(cs.fontFamily);
      const weight = cs.fontWeight || "400";
      const size = cs.fontSize || "16px";
      const fontKey = `${family}|${weight}|${size}|${role}`;
      const existing = fontBuckets.get(fontKey) || { family, weight, size, role, score: 0 };
      existing.score += area;
      fontBuckets.set(fontKey, existing);
    }

    const colors = Array.from(colorWeights.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([hex, weight]) => ({
        hex,
        percent: totalWeight > 0 ? Math.max(1, Math.round((weight / totalWeight) * 100)) : 0
      }));

    const fonts = Array.from(fontBuckets.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(({ family, weight, size, role }) => ({ family, weight, size, role }));

    return {
      siteTitle: doc.title || location.hostname || "Website",
      url: location.href,
      colors,
      fonts
    };
  }

  function kitToCssVariables(kit) {
    const colors = kit?.colors || [];
    const fonts = kit?.fonts || [];
    const headingFont = fonts.find((f) => f.role === "heading") || fonts[0] || { family: "system-ui", weight: "700", size: "28px" };
    const bodyFont = fonts.find((f) => f.role === "body") || fonts[0] || { family: "system-ui", weight: "400", size: "16px" };

    const bgCol = colors[0]?.hex || "#ffffff";
    const textCol = colors.find((c) => c.hex !== bgCol)?.hex || "#0f172a";
    const accentCol = colors.find((c) => c.hex !== bgCol && c.hex !== textCol)?.hex || "#6d28d9";

    const lines = [
      `/* Style Spy Kit: ${kit?.name || "Untitled"} */`,
      ":root {",
      ...colors.map((c, idx) => `  --color-${idx + 1}: ${c.hex};`),
      `  --bg-surface: ${bgCol};`,
      `  --text-primary: ${textCol};`,
      `  --accent: ${accentCol};`,
      `  --font-heading: "${headingFont.family}", sans-serif;`,
      `  --font-body: "${bodyFont.family}", sans-serif;`,
      `  --body-size: ${bodyFont.size};`,
      "}",
      "",
      "body {",
      "  background: var(--bg-surface);",
      "  color: var(--text-primary);",
      "  font-family: var(--font-body);",
      "  font-size: var(--body-size);",
      "}",
      "",
      "h1, h2, h3 {",
      "  font-family: var(--font-heading);",
      `  font-weight: ${headingFont.weight};`,
      "}",
      "",
      "a, button {",
      "  accent-color: var(--accent);",
      "}"
    ];
    return lines.join("\n");
  }

  if (typeof window !== "undefined") {
    window.StyleSpyScanner = { scanPageStyles, kitToCssVariables, rgbToHex };
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { rgbToHex, primaryFontName, scanPageStyles, kitToCssVariables };
  }
})();
