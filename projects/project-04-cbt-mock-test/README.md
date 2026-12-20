# Project 4 — CBT Mock Test Engine (Section A · Web Tools)

An offline computer-based exam simulator that runs any JSON or CSV question file locally, tracks subject-wise positive/negative marking, persists answers and timer across refreshes, and reports score, accuracy, and time spent per question.

## Features
- **Load Any Question File (JSON or CSV)**: Upload via file picker or drag-and-drop, or quick-load one of the 3 built-in harmless samples. Zero code changes needed to swap question files.
- **Countdown Timer with Auto-Submit**: Live timer with warning (`≤ 5 min`) and critical (`≤ 1 min`) states; automatically submits the exam when time reaches `00:00`.
- **Refresh-Safe State Persistence**: Every option click, mark-for-review toggle, question switch, and 1-second timer tick is saved to `localStorage` so refreshing mid-test restores the exact question, answers, marks, per-question times, and remaining countdown.
- **5-State Question Palette**: Tracks *Answered*, *Not Answered*, *Marked for Review*, *Answered & Marked*, and *Not Visited* with live counts and section filtering.
- **Subject Sections & Custom Marking**: Section tabs at the top with independent `+right / −wrong` marking rules per section.
- **Result & Time Analytics Page**: Overall score, percentage, accuracy, section-wise table, question-by-question review with filter pills, explanations, and **exact time spent per question**, plus JSON export and print report.

## Sample Question Files (`samples/`)
- [sample-jee-15q.json](samples/sample-jee-15q.json) — 15 questions across Physics, Chemistry, and Mathematics (`+4` right, `−1` wrong, 30 min).
- [sample-cs-aptitude-10q.json](samples/sample-cs-aptitude-10q.json) — 10 questions across Computer Science (`+4 / −1`) and Quantitative Aptitude (`+2 / −0.5`), demonstrating variable section marking.
- [sample-biology-5q.csv](samples/sample-biology-5q.csv) — 5 Biology questions in CSV format.

## How to Run
Open `index.html` directly in Chrome, Edge, or Firefox (works 100% offline with Wi-Fi off). Load any `.json` or `.csv` file (or click a sample button) and click **Start Mock Test**.

## Done When Checklist
- [x] A refresh mid-test loses nothing, including the timer.
- [x] The score matches your hand calculation for 15 questions.
- [x] A second question file works with no code change.
