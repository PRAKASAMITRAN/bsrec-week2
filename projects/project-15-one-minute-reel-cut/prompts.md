# Prompts Log — Project 15: One-Minute Reel Cut

1. **Plan & Clarify**
   > "Build Project 15 (One-Minute Reel Cut) from Section D. Use only self-filmed video. Build an offline Python + ffmpeg pipeline (`reel_cut.py`) that reads a timestamped transcript, generates an edit plan removing silences, filler words, and repeated sentences without cutting any sentence in half, caps the reel at 60 seconds, crops 9:16 centered on the speaker's face, adds a title card + audio fades, and burns in word-highlighted `.ass` captions."

2. **Build `reel_cut.py` & Word-Highlighted ASS Captions**
   > "Implement `build_edit_plan`, `generate_ass_captions` (with `\\k` karaoke word highlighting), and `build_ffmpeg_command` (with `crop=ih*9/16:ih`, `scale=1080:1920`, `afade`, `drawtext` title card, and `libx264` + `yuv420p` + `+faststart` for phone playback)."

3. **Build Visual Edit Plan Preview Studio**
   > "Create `index.html`, `styles.css`, and `app.js` showing the red/hatched edit plan timeline, clickable cut list, and 9:16 phone preview."

4. **Verify Edit Plan, 60s Cap, Captions & Syntax**
   > "Run `reel_cut.py` on `samples/sample-transcript.json` and verify output duration <= 60s, zero filler words/retakes in kept segments, valid `.ass` caption lines, and `ffmpeg` command generation."
