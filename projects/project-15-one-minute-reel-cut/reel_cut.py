#!/usr/bin/env python3
"""
Project 15 — One-Minute Reel Cut (Offline CLI)
Builds an edit plan from a timestamped transcript, removes silences/filler words/retakes
without cutting sentences in half, generates word-highlighted .ass captions, and renders
a <=60s 9:16 phone-ready MP4 via ffmpeg.

Rule: Use only video you filmed yourself.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

FILLER_PATTERNS = [
    re.compile(r"\b(umm+|uhh+|err+|hmm+)\b", re.IGNORECASE),
    re.compile(r"\bso basically\b", re.IGNORECASE),
    re.compile(r"\byou know\b", re.IGNORECASE),
]

MAX_REEL_SECONDS = 60.0


def is_filler_segment(text: str) -> bool:
    cleaned = text.strip()
    if not cleaned:
        return True
    for pat in FILLER_PATTERNS:
        if pat.search(cleaned) and len(cleaned.split()) <= 5:
            return True
    return False


def normalize_sentence_key(text: str) -> str:
    return re.sub(r"[^a-z0-9 ]+", "", text.lower()).strip()


def build_edit_plan(
    transcript: dict[str, Any],
    max_duration: float = MAX_REEL_SECONDS,
    title_card_sec: float = 1.5,
    min_silence_gap: float = 0.7,
) -> dict[str, Any]:
    """Create a sentence-safe edit plan <= max_duration seconds."""
    raw_segments = transcript.get("segments", [])
    kept: list[dict[str, Any]] = []
    cuts: list[dict[str, Any]] = []

    seen_sentences: set[str] = set()
    budget = max(5.0, float(max_duration) - float(title_card_sec))
    used_speech = 0.0
    prev_end = 0.0

    for seg in raw_segments:
        start = float(seg["start"])
        end = float(seg["end"])
        dur = max(0.0, end - start)
        text = str(seg.get("text", "")).strip()

        # Record notable silences between segments
        if start - prev_end >= min_silence_gap:
            cuts.append({
                "start": round(prev_end, 2),
                "end": round(start, 2),
                "duration": round(start - prev_end, 2),
                "reason": f"{round(start - prev_end, 1)} s silence",
            })
        prev_end = max(prev_end, end)

        if dur <= 0.05:
            continue

        if is_filler_segment(text):
            cuts.append({
                "start": round(start, 2),
                "end": round(end, 2),
                "duration": round(dur, 2),
                "reason": f'filler: "{text}"',
            })
            continue

        key = normalize_sentence_key(text)
        if key and key in seen_sentences:
            cuts.append({
                "start": round(start, 2),
                "end": round(end, 2),
                "duration": round(dur, 2),
                "reason": "repeated sentence",
            })
            continue

        # Never cut a sentence mid-way: only include if the full sentence fits in remaining budget
        if used_speech + dur > budget:
            cuts.append({
                "start": round(start, 2),
                "end": round(end, 2),
                "duration": round(dur, 2),
                "reason": "trimmed to stay <= 60s without cutting sentence",
            })
            continue

        if key:
            seen_sentences.add(key)

        out_start = round(title_card_sec + used_speech, 3)
        out_end = round(out_start + dur, 3)
        kept.append({
            "in_start": round(start, 3),
            "in_end": round(end, 3),
            "out_start": out_start,
            "out_end": out_end,
            "duration": round(dur, 3),
            "text": text,
            "words": seg.get("words", []),
        })
        used_speech += dur

    total_out = round(title_card_sec + used_speech, 2)
    return {
        "title": transcript.get("title", "Agents do the work"),
        "source_duration": float(transcript.get("duration", prev_end)),
        "title_card_seconds": title_card_sec,
        "output_duration": total_out,
        "kept_segments": kept,
        "cuts": cuts,
    }


def _ass_time(sec: float) -> str:
    sec = max(0.0, sec)
    hrs = int(sec // 3600)
    mins = int((sec % 3600) // 60)
    rem = sec % 60
    return f"{hrs}:{mins:02d}:{rem:05.2f}"


def generate_ass_captions(plan: dict[str, Any]) -> str:
    """Generate 9:16 ASS captions with karaoke word highlighting."""
    header = "\n".join([
        "[Script Info]",
        "ScriptType: v4.00+",
        "PlayResX: 1080",
        "PlayResY: 1920",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: ReelCap,Arial,62,&H0000D7FF,&H00FFFFFF,&H000F172A,&H80000000,-1,0,0,0,100,100,0,0,1,4,0,2,60,60,260,1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ])

    events: list[str] = []
    for seg in plan["kept_segments"]:
        start_s = _ass_time(seg["out_start"])
        end_s = _ass_time(seg["out_end"])
        words = seg.get("words") or []
        if words:
            k_parts = []
            for w in words:
                dur_cs = max(10, int(round((float(w["end"]) - float(w["start"])) * 100)))
                k_parts.append(f"{{\\k{dur_cs}}}{w['word']}")
            text_line = " ".join(k_parts)
        else:
            # Uniform word timing fallback
            tokens = seg["text"].split()
            per_cs = max(12, int(round((seg["duration"] * 100) / max(1, len(tokens)))))
            text_line = " ".join(f"{{\\k{per_cs}}}{t}" for t in tokens)

        events.append(f"Dialogue: 0,{start_s},{end_s},ReelCap,,0,0,0,,{text_line}")

    return header + "\n" + "\n".join(events) + "\n"


def build_ffmpeg_command(
    input_video: str,
    output_video: str,
    plan: dict[str, Any],
    ass_path: str,
    face_x: float = 0.5,
) -> list[str]:
    """Build a phone-compatible 9:16 ffmpeg command with fades, title card, and burned-in captions."""
    kept = plan["kept_segments"]
    if not kept:
        raise ValueError("Edit plan has 0 kept segments.")

    face_x = max(0.0, min(1.0, float(face_x)))
    title_sec = float(plan.get("title_card_seconds", 1.5))
    total_sec = float(plan["output_duration"])
    fade_out_start = max(0.0, round(total_sec - 0.45, 2))
    safe_title = str(plan.get("title", "One-Minute Reel")).replace("'", "\\'").replace(":", "\\:")

    filter_parts: list[str] = []
    concat_inputs: list[str] = []

    # 1. Title card segment (silent audio + dark slate card)
    filter_parts.append(
        f"color=c=#0f172a:s=1080x1920:d={title_sec}:r=30,"
        f"drawtext=text='{safe_title}':fontcolor=white:fontsize=72:x=(w-text_w)/2:y=(h-text_h)/2[vtitle]"
    )
    filter_parts.append(f"anullsrc=r=44100:cl=stereo:d={title_sec}[atitle]")
    concat_inputs.append("[vtitle][atitle]")

    # 2. Kept speech clips cropped to 9:16 centered on face_x
    for idx, seg in enumerate(kept):
        v_lbl = f"v{idx}"
        a_lbl = f"a{idx}"
        filter_parts.append(
            f"[0:v]trim=start={seg['in_start']}:end={seg['in_end']},setpts=PTS-STARTPTS,"
            f"crop=ih*9/16:ih:(iw-ih*9/16)*{face_x}:0,scale=1080:1920,fps=30,setsar=1[{v_lbl}]"
        )
        filter_parts.append(
            f"[0:a]atrim=start={seg['in_start']}:end={seg['in_end']},asetpts=PTS-STARTPTS,"
            f"aresample=44100,aformat=channel_layouts=stereo[{a_lbl}]"
        )
        concat_inputs.append(f"[{v_lbl}][{a_lbl}]")

    n_clips = len(kept) + 1
    ass_escaped = ass_path.replace("\\", "/").replace(":", "\\:")
    filter_parts.append(
        f"{''.join(concat_inputs)}concat=n={n_clips}:v=1:a=1[vcat][acat]"
    )
    filter_parts.append(f"[vcat]ass='{ass_escaped}'[vout]")
    filter_parts.append(
        f"[acat]afade=t=in:st={title_sec}:d=0.35,afade=t=out:st={fade_out_start}:d=0.45[aout]"
    )

    return [
        "ffmpeg", "-y",
        "-i", input_video,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[vout]",
        "-map", "[aout]",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        output_video,
    ]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Cut a 5-min raw video into a <=60s vertical reel.")
    parser.add_argument("--transcript", required=True, help="Path to timestamped transcript JSON")
    parser.add_argument("--input", default="raw-video.mp4", help="Path to your own raw video file")
    parser.add_argument("--output", default="reel-60s.mp4", help="Output MP4 path")
    parser.add_argument("--face-x", type=float, default=0.5, help="Horizontal face center ratio (0.0..1.0)")
    parser.add_argument("--plan-out", default="edit-plan.json", help="Where to save edit-plan.json")
    parser.add_argument("--ass-out", default="captions.ass", help="Where to save highlighted .ass captions")
    parser.add_argument("--render", action="store_true", help="Execute ffmpeg to render the MP4")
    args = parser.parse_args(argv)

    transcript = json.loads(Path(args.transcript).read_text(encoding="utf-8"))
    plan = build_edit_plan(transcript)
    ass_text = generate_ass_captions(plan)

    Path(args.plan_out).write_text(json.dumps(plan, indent=2), encoding="utf-8")
    Path(args.ass_out).write_text(ass_text, encoding="utf-8")

    print(f"Edit plan saved to {args.plan_out} ({plan['output_duration']}s total, {len(plan['kept_segments'])} kept, {len(plan['cuts'])} cuts)")
    print(f"Captions saved to {args.ass_out}")

    if args.render:
        if not shutil.which("ffmpeg"):
            print("Error: ffmpeg not found on PATH. Install ffmpeg to render the MP4.", file=sys.stderr)
            return 1
        if not Path(args.input).exists():
            print(f"Error: Input video not found: {args.input}", file=sys.stderr)
            return 1
        cmd = build_ffmpeg_command(args.input, args.output, plan, args.ass_out, args.face_x)
        subprocess.run(cmd, check=True)
        print(f"Rendered vertical reel: {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
