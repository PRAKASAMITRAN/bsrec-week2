(() => {
  "use strict";

  const SAMPLE_TRANSCRIPT = {
    title: "Agents do the work",
    duration: 312,
    segments: [
      { start: 2.0, end: 12.5, text: "Today I built an offline AI toolkit in one week without paying for any cloud APIs." },
      { start: 13.0, end: 15.2, text: "umm, so basically", cutReason: '"umm, so basically"' },
      { start: 23.5, end: 36.0, text: "First, I made a PDF studio with twenty-nine tools that runs right inside the browser." },
      { start: 37.0, end: 42.0, text: "First, I made a PDF studio with twenty-nine tools that runs right inside the browser.", cutReason: "repeated sentence" },
      { start: 50.0, end: 62.0, text: "Every single file stays on your laptop, even when your Wi-Fi is completely turned off." },
      { start: 63.0, end: 65.0, text: "uhh you know", cutReason: '"uhh you know"' },
      { start: 74.0, end: 86.0, text: "Next, I built a computer-based mock test engine with a live timer and negative marking." },
      { start: 95.0, end: 105.0, text: "The secret was giving my coding agent clear limits, sample inputs, and a checklist." }
    ]
  };

  function fmtMinSec(sec) {
    const s = Math.max(0, Math.round(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  let transcript = JSON.parse(JSON.stringify(SAMPLE_TRANSCRIPT));
  const manualOverrides = new Map();

  const els = {
    transcriptInput: document.getElementById("transcriptInput"),
    exportPlanBtn: document.getElementById("exportPlanBtn"),
    copyFfmpegBtn: document.getElementById("copyFfmpegBtn"),
    previewTitleText: document.getElementById("previewTitleText"),
    previewCaptionText: document.getElementById("previewCaptionText"),
    reelDurationBadge: document.getElementById("reelDurationBadge"),
    sourceDurationText: document.getElementById("sourceDurationText"),
    timelineBar: document.getElementById("timelineBar"),
    keptSummaryText: document.getElementById("keptSummaryText"),
    cutsList: document.getElementById("cutsList")
  };

  function render() {
    const totalDur = Number(transcript.duration) || 300;
    els.previewTitleText.textContent = transcript.title || "One-Minute Reel";
    els.sourceDurationText.textContent = fmtMinSec(totalDur);

    let keptSec = 1.5; // title card
    const barBlocks = [];
    const cutItems = [];
    let prevEnd = 0;

    transcript.segments.forEach((seg, idx) => {
      if (seg.start - prevEnd >= 0.7) {
        const gap = seg.start - prevEnd;
        barBlocks.push({ type: "cut", dur: gap });
        cutItems.push({ idx: `gap_${idx}`, time: prevEnd, label: `${gap.toFixed(1)} s silence`, toggleable: false, keep: false });
      }
      prevEnd = seg.end;

      const dur = seg.end - seg.start;
      const defaultCut = Boolean(seg.cutReason) || /umm|uhh|so basically/i.test(seg.text);
      const isKept = manualOverrides.has(idx) ? manualOverrides.get(idx) : !defaultCut && keptSec + dur <= 60;

      barBlocks.push({ type: isKept ? "keep" : "cut", dur });
      if (isKept) keptSec += dur;

      if (defaultCut || manualOverrides.has(idx)) {
        cutItems.push({
          idx,
          time: seg.start,
          label: seg.cutReason || `"${seg.text.slice(0, 36)}"`,
          toggleable: true,
          keep: isKept
        });
      }
    });

    els.reelDurationBadge.textContent = fmtMinSec(keptSec);
    els.keptSummaryText.textContent = `${keptSec.toFixed(1)}s / 60s max`;

    els.timelineBar.innerHTML = barBlocks
      .map((b) => `<div class="tl-${b.type}" style="flex:${Math.max(1, b.dur)}"></div>`)
      .join("");

    els.cutsList.innerHTML = cutItems
      .map(
        (c) => `
        <div class="cut-row ${c.keep ? "is-kept" : ""}" data-cut-idx="${c.idx}" data-toggle="${c.toggleable}">
          <span><strong>${fmtMinSec(c.time)}</strong> · ${c.label}</span>
          <span>${c.toggleable ? (c.keep ? "Kept (click to cut)" : "Cut (click to keep)") : "Silence cut"}</span>
        </div>
      `
      )
      .join("");

    els.cutsList.querySelectorAll('.cut-row[data-toggle="true"]').forEach((row) => {
      row.addEventListener("click", () => {
        const idx = Number(row.dataset.cutIdx);
        const cur = row.classList.contains("is-kept");
        manualOverrides.set(idx, !cur);
        render();
      });
    });
  }

  els.transcriptInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        transcript = JSON.parse(reader.result);
        manualOverrides.clear();
        render();
      } catch (_) {}
    };
    reader.readAsText(file);
  });

  els.exportPlanBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(transcript, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "edit-plan.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  els.copyFfmpegBtn.addEventListener("click", async () => {
    const cmd = "python reel_cut.py --transcript samples/sample-transcript.json --input raw-video.mp4 --output reel-60s.mp4 --render";
    await navigator.clipboard.writeText(cmd);
    els.copyFfmpegBtn.textContent = "Copied command ✓";
    setTimeout(() => { els.copyFfmpegBtn.textContent = "Copy ffmpeg Command"; }, 1800);
  });

  render();
})();
