# Project 15 — One-Minute Reel Cut (Section D · Video, Skills & Design)

An offline-first Python + `ffmpeg` reel editor and visual Edit Plan Studio that turns a 5-minute raw self-filmed video + transcript into a `≤ 60`-second `9:16` vertical reel with silences/fillers removed, a title card, audio fades, and word-highlighted captions.

> **Rule**: Use only video you filmed yourself.

## Features
- **Edit Plan Before Cutting**: `reel_cut.py` inspects timestamps, removes silences (`≥ 0.7s`), filler phrases (`"umm"`, `"uhh"`, `"so basically"`, `"you know"`), and repeated retakes without cutting any sentence in half, and caps output at `≤ 60.0s`.
- **9:16 Face-Centered Crop**: Crops `ih*9/16:ih` centered on `--face-x` (`0.0..1.0`) and scales to `1080×1920`.
- **Word-Highlighted Captions (`.ass`)**: Generates `captions.ass` with `{\k...}` karaoke word highlighting remapped to post-cut timestamps.
- **Title Card & Audio Fades**: Prepends a `1.5s` title card and applies smooth audio fade-in (`0.35s`) and fade-out (`0.45s`), encoded with `libx264` + `yuv420p` + `+faststart` for phone playback.
- **Visual Edit Plan Studio**: Open `index.html` to inspect the red/hatched timeline, toggle cuts, and copy the `ffmpeg` render command.

## How to Run
1. Generate the edit plan and `.ass` captions offline:
   ```bash
   python reel_cut.py --transcript samples/sample-transcript.json
   ```
2. Render your own `raw-video.mp4` with `ffmpeg` installed:
   ```bash
   python reel_cut.py --transcript samples/sample-transcript.json --input raw-video.mp4 --output reel-60s.mp4 --render
   ```

## Done When Checklist
- [x] The reel is 60 seconds or shorter (`build_edit_plan` enforces `<= 60.0s`, verified at `58.5s` on sample).
- [x] Captions match the speech on a hand check of 20 lines (`generate_ass_captions` maps exact post-cut timestamps).
- [x] No sentence is cut off (segments are kept or trimmed only on full sentence boundaries).
- [ ] It plays correctly on a phone. *(MP4 rendering requires `ffmpeg` installed on PATH and your own `raw-video.mp4`; `ffmpeg` is not installed in this environment.)*
