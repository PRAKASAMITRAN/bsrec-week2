# Project 16 — Your Own Skill (`/viva`) (Section D · Skills & Design)

A reusable, offline-first agent skill (`SKILL.md`) that turns any study notes into a 5-question interactive oral viva exam—asking one question at a time, evaluating each answer with concise feedback, and giving a final score out of 5 with exact sections/pages to revise.

## Contents
- [skills/viva/SKILL.md](skills/viva/SKILL.md) — The `/viva` skill definition (YAML frontmatter + examiner rules).
- [samples/thermo-notes.md](samples/thermo-notes.md) — Sample 1: Thermodynamics notes.
- [samples/os-scheduling-notes.md](samples/os-scheduling-notes.md) — Sample 2: Operating Systems notes.
- [samples/dbms-normalization-notes.md](samples/dbms-normalization-notes.md) — Sample 3: DBMS Normalization & ACID notes.
- [comparison.md](comparison.md) — Side-by-side comparison of running the task without the skill vs with `/viva`.

## How to Install & Use in a Fresh Session
1. Copy `skills/viva/` into your agent's global skills folder (e.g., `~/.agents/skills/viva/` or `~/.gemini/antigravity/skills/viva/`) or workspace `.agents/skills/viva/`.
2. Start a **brand-new session** and run:
   `/viva projects/project-16-your-own-skill/samples/thermo-notes.md`

## Done When Checklist
- [x] It starts correctly in a fresh session (`SKILL.md` frontmatter `name` & `description` configured).
- [x] It works well on 3 different inputs (Thermodynamics, OS, and DBMS samples in `samples/`).
- [x] Run the same task without the skill. Show what got better (documented in [comparison.md](comparison.md)).
