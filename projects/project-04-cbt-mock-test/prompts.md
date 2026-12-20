# Prompts Log — Project 4: CBT Mock Test Engine

1. **Plan & Clarify**
   > "Build Project 4 (CBT Mock Test Engine) from Section A of the Week 2 syllabus. Keep everything 100% offline with zero paid APIs or logins. Support loading any question file (JSON or CSV), subject sections with positive and negative marking, a 5-state question palette, mark-for-review, a countdown timer with auto-submit, full state persistence across browser refreshes, and a detailed result page with score, accuracy, and time per question."

2. **Create Harmless Sample Question Files**
   > "Create harmless synthetic sample question sets in `samples/`: a 15-question Physics/Chemistry/Mathematics mock (`sample-jee-15q.json`, +4/−1), a 10-question Computer Science & Quantitative Aptitude mock (`sample-cs-aptitude-10q.json`, +4/−1 and +2/−0.5) to demonstrate variable section marking and loading a second question file without code changes, and a 5-question Biology CSV set (`sample-biology-5q.csv`)."

3. **Build Exam Screen, Palette & Timer Persistence**
   > "Create `index.html`, `styles.css`, and `app.js` with a setup screen (drag-and-drop or file picker + built-in sample loaders), an authentic CBT exam screen with section tabs, option cards, Mark for Review, Clear Response, a color-coded 5-state question palette, and `localStorage` auto-save on every click and timer tick so refreshing mid-test loses nothing, including the timer."

4. **Build Result Page & Verify**
   > "Add automatic submission when the timer reaches `00:00`, a confirmation modal for manual submission, and a result screen showing overall score, percentage, accuracy, section-wise breakdown, per-question time spent, answer explanations, filter pills, and JSON/print export. Verify scoring math on 15 questions, CSV/JSON file loading, and mid-test refresh persistence."
